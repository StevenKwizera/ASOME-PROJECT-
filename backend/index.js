const express = require('express');
const cors = require('cors');
const { loadDb, saveDb } = require('./db');
const { sendEmail, sendSms } = require('./notify');

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

const getDb = () => loadDb();
const writeDb = (db) => {
  saveDb(db);
  return db;
};

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'ARMS API', time: new Date().toISOString() });
});

app.get('/api/db', (_req, res) => {
  res.json(getDb());
});

app.put('/api/db', (req, res) => {
  const db = { ...getDb(), ...req.body, version: 2 };
  writeDb(db);
  res.json({ ok: true });
});

app.get('/api/db/:collection', (req, res) => {
  const db = getDb();
  const data = db[req.params.collection];
  if (data === undefined) return res.status(404).json({ error: 'Collection not found' });
  res.json(data);
});

app.put('/api/db/:collection', (req, res) => {
  const db = getDb();
  if (!(req.params.collection in db)) return res.status(404).json({ error: 'Collection not found' });
  db[req.params.collection] = req.body;
  writeDb(db);
  res.json({ ok: true });
});

/** Student submits a room request → pending → Monitor/Admin approves or assigns */
app.post('/api/room-applications', async (req, res) => {
  const { studentId, studentName, preferredResidenceId, preferredRoomId, reason } = req.body;
  if (!studentId || !preferredResidenceId || !reason) {
    return res.status(400).json({ error: 'studentId, preferredResidenceId, and reason are required' });
  }

  const db = getDb();
  const application = {
    id: `app-${Date.now()}`,
    studentId,
    studentName: studentName || studentId,
    preferredResidenceId,
    preferredRoomId: preferredRoomId || undefined,
    reason,
    status: 'pending',
    requestedAt: new Date().toISOString(),
  };

  db.roomApplications = [application, ...(db.roomApplications || [])];
  db.waitingList = [
    {
      id: `wl-${Date.now()}`,
      studentId,
      studentName: application.studentName,
      preferredResidenceId,
      priority: (db.waitingList?.length || 0) + 1,
      addedAt: new Date().toISOString().slice(0, 10),
      status: 'waiting',
    },
    ...(db.waitingList || []),
  ];

  const monitorAlert = {
    id: `n-${Date.now()}`,
    userId: 'all',
    title: 'New room request',
    message: `${application.studentName} requested a room. Review in Rooms or Allocation.`,
    type: 'info',
    read: false,
    createdAt: new Date().toISOString(),
    actionUrl: '/rooms',
  };
  db.notifications = [monitorAlert, ...(db.notifications || [])];

  writeDb(db);

  await sendEmail({
    to: 'monitor@asome.health',
    subject: `Room request: ${application.studentName}`,
    body: `Student ${application.studentName} (${studentId}) submitted a room request.\nReason: ${reason}`,
    meta: { applicationId: application.id },
  });

  res.status(201).json(application);
});

const patchApplication = (id, updater) => {
  const db = getDb();
  const apps = db.roomApplications || [];
  const idx = apps.findIndex((a) => a.id === id);
  if (idx < 0) return null;
  apps[idx] = updater(apps[idx]);
  db.roomApplications = apps;
  writeDb(db);
  return apps[idx];
};

app.patch('/api/room-applications/:id/approve', async (req, res) => {
  const { reviewedBy, notes } = req.body;
  const updated = patchApplication(req.params.id, (app) => ({
    ...app,
    status: 'approved',
    reviewedBy: reviewedBy || 'Residence Monitor',
    reviewedAt: new Date().toISOString(),
    notes: notes || app.notes,
  }));
  if (!updated) return res.status(404).json({ error: 'Application not found' });
  await sendEmail({
    to: `${updated.studentId}@asome.edu`,
    subject: 'Room request approved',
    body: `Your room request has been approved. A room will be assigned shortly.`,
    meta: { applicationId: updated.id },
  });
  res.json(updated);
});

app.patch('/api/room-applications/:id/reject', async (req, res) => {
  const { reviewedBy, notes } = req.body;
  const updated = patchApplication(req.params.id, (app) => ({
    ...app,
    status: 'rejected',
    reviewedBy: reviewedBy || 'Residence Monitor',
    reviewedAt: new Date().toISOString(),
    notes: notes || 'Request declined',
  }));
  if (!updated) return res.status(404).json({ error: 'Application not found' });
  await sendEmail({
    to: `${updated.studentId}@asome.edu`,
    subject: 'Room request update',
    body: `Your room request was not approved. ${updated.notes || ''}`,
    meta: { applicationId: updated.id },
  });
  res.json(updated);
});

app.patch('/api/room-applications/:id/assign', async (req, res) => {
  const { reviewedBy, roomId } = req.body;
  const db = getDb();
  const apps = db.roomApplications || [];
  const idx = apps.findIndex((a) => a.id === req.params.id);
  if (idx < 0) return res.status(404).json({ error: 'Application not found' });

  const app = apps[idx];
  const room = (db.rooms || []).find((r) => r.id === roomId) || (db.rooms || []).find((r) => r.residenceId === app.preferredResidenceId && r.status === 'available');
  if (!room) return res.status(400).json({ error: 'No room available to assign' });

  db.rooms = (db.rooms || []).map((r) =>
    r.id === room.id
      ? {
          ...r,
          currentOccupancy: Math.min(r.capacity, r.currentOccupancy + 1),
          status: r.currentOccupancy + 1 >= r.capacity ? 'occupied' : r.status,
        }
      : r
  );

  const student = (db.students || []).find((s) => s.studentId === app.studentId || s.id === app.studentId);
  if (student) {
    db.students = (db.students || []).map((s) =>
      s.studentId === app.studentId || s.id === app.studentId
        ? {
            ...s,
            roomAssignment: {
              id: `assign-${Date.now()}`,
              studentId: app.studentId,
              roomId: room.id,
              assignedDate: new Date().toISOString().slice(0, 10),
              status: 'active',
            },
          }
        : s
    );
  }

  apps[idx] = {
    ...app,
    status: 'assigned',
    assignedRoomId: room.id,
    reviewedBy: reviewedBy || 'Residence Monitor',
    reviewedAt: new Date().toISOString(),
  };
  db.roomApplications = apps;

  db.allocationHistory = [
    {
      id: `ah-${Date.now()}`,
      studentId: app.studentId,
      toRoomId: room.id,
      action: 'assign',
      performedBy: reviewedBy || 'Residence Monitor',
      performedAt: new Date().toISOString(),
      notes: `Assigned via room application ${app.id}`,
    },
    ...(db.allocationHistory || []),
  ];

  writeDb(db);

  await Promise.all([
    sendEmail({
      to: student?.email || `${app.studentId}@asome.edu`,
      subject: 'Room assigned',
      body: `You have been assigned to room ${room.roomNumber}. Welcome to ASOME Residence.`,
      meta: { applicationId: app.id, roomId: room.id },
    }),
    sendSms({
      to: student?.phone || '+250700000000',
      message: `ARMS: Room ${room.roomNumber} assigned to you.`,
      meta: { applicationId: app.id },
    }),
  ]);

  res.json(apps[idx]);
});

app.post('/api/notify/email', async (req, res) => {
  const { to, subject, body, meta } = req.body;
  if (!to || !subject || !body) return res.status(400).json({ error: 'to, subject, body required' });
  const result = await sendEmail({ to, subject, body, meta });
  res.json(result);
});

app.post('/api/notify/sms', async (req, res) => {
  const { to, message, meta } = req.body;
  if (!to || !message) return res.status(400).json({ error: 'to, message required' });
  const result = await sendSms({ to, message, meta });
  res.json(result);
});

app.listen(PORT, () => {
  console.log(`ARMS API running on http://localhost:${PORT}`);
});
