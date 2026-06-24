import React, { useMemo, useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Stack,
  Avatar,
  Alert,
} from '@mui/material';
import { Add, MeetingRoom, Edit, Save, Apartment, RoomService, Send, CheckCircle, Close } from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { Residence, Room } from '../types';
import ModuleShell from '../components/Common/ModuleShell';
import { residenceSeed, roomSeed, studentSeed } from '../data/adminMockData';
import { RoomApplication } from '../types';
import { armsStore } from '../data/armsStore';
import { approveRequest, assignRequest, canApproveRoomRequests, rejectRequest, submitStudentRoomRequest } from '../services/roomRequestService';

const roomStatusColor = (status: Room['status']) => (status === 'occupied' ? 'success' : status === 'available' ? 'info' : status === 'maintenance' ? 'warning' : 'default');
const appStatusColor = (status: RoomApplication['status']) => (status === 'approved' || status === 'assigned' ? 'success' : status === 'pending' ? 'warning' : 'error');

const RoomManagement: React.FC = () => {
  const { user } = useAuth();
  const [residences, setResidences] = useState<Residence[]>(armsStore.getResidences());
  const [rooms, setRooms] = useState<Room[]>(armsStore.getRooms());
  const [applications, setApplications] = useState<RoomApplication[]>(armsStore.getRoomApplications());
  const [roomFilter, setRoomFilter] = useState('all');
  const [residenceFilter, setResidenceFilter] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [residenceDialogOpen, setResidenceDialogOpen] = useState(false);
  const [applicationDialogOpen, setApplicationDialogOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [selectedApplication, setSelectedApplication] = useState<RoomApplication | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [form, setForm] = useState({
    residenceId: residenceSeed[0].id,
    roomNumber: '',
    floor: 1,
    type: 'double' as Room['type'],
    capacity: 2,
    status: 'available' as Room['status'],
  });
  const [residenceForm, setResidenceForm] = useState({
    name: '',
    code: '',
    totalFloors: 1,
    totalRooms: 1,
    capacity: 1,
  });
  const [applicationForm, setApplicationForm] = useState({
    studentId: studentSeed[0].studentId,
    preferredResidenceId: residenceSeed[0].id,
    preferredRoomId: '',
    reason: '',
  });

  const filteredRooms = useMemo(
    () =>
      rooms.filter((room) => {
        const matchesStatus = roomFilter === 'all' || room.status === roomFilter;
        const matchesResidence = residenceFilter === 'all' || room.residenceId === residenceFilter;
        return matchesStatus && matchesResidence;
      }),
    [rooms, roomFilter, residenceFilter]
  );

  const availableRooms = rooms.filter((room) => room.status === 'available');
  const pendingApplications = applications.filter((item) => item.status === 'pending');

  const saveRoom = () => {
    const payload: Room = {
      id: selectedRoom?.id || `room-${Date.now()}`,
      residenceId: form.residenceId,
      roomNumber: form.roomNumber,
      floor: form.floor,
      type: form.type,
      capacity: form.capacity,
      currentOccupancy: selectedRoom?.currentOccupancy || 0,
      status: form.status,
      amenities: selectedRoom?.amenities || ['wifi', 'bathroom', 'power'],
    };

    setRooms((current) => (selectedRoom ? current.map((item) => (item.id === selectedRoom.id ? payload : item)) : [payload, ...current]));
    setDialogOpen(false);
  };

  const saveResidence = () => {
    const payload: Residence = {
      id: `res-${Date.now()}`,
      name: residenceForm.name,
      code: residenceForm.code,
      totalFloors: residenceForm.totalFloors,
      totalRooms: residenceForm.totalRooms,
      capacity: residenceForm.capacity,
      currentOccupancy: 0,
    };
    setResidences((current) => [payload, ...current]);
    setResidenceDialogOpen(false);
  };

  const refreshApplications = () => setApplications(armsStore.getRoomApplications());

  const submitApplication = async () => {
    const student = studentSeed.find((item) => item.studentId === applicationForm.studentId);
    if (!student || !user) return;
    await submitStudentRoomRequest(student, applicationForm.preferredResidenceId, applicationForm.reason, applicationForm.preferredRoomId || undefined);
    refreshApplications();
    setApplicationDialogOpen(false);
    setMessage('Room application submitted. Residence Monitor or Administrator will review it.');
  };

  const approveApplication = async (application: RoomApplication) => {
    if (!user) return;
    await approveRequest(application, user);
    refreshApplications();
    setMessage('Room application approved.');
  };

  const rejectApplication = async (application: RoomApplication) => {
    if (!user) return;
    await rejectRequest(application, user, 'Does not meet allocation policy.');
    refreshApplications();
    setMessage('Room application rejected.');
  };

  const assignApplication = async (application: RoomApplication) => {
    if (!user) return;
    const room = rooms.find((item) => item.id === application.preferredRoomId) || availableRooms.find((item) => item.residenceId === application.preferredResidenceId);
    if (!room) {
      setMessage('No available room found for this application.');
      return;
    }
    await assignRequest(application, user, room.id);
    setRooms(armsStore.getRooms());
    refreshApplications();
    setMessage(`Room ${room.roomNumber} assigned to ${application.studentName}.`);
  };

  const stats = {
    totalRooms: rooms.length,
    availableRooms: rooms.filter((room) => room.status === 'available').length,
    occupiedRooms: rooms.filter((room) => room.status === 'occupied').length,
    applications: applications.length,
  };

  const canApply = user?.role === 'student' || user?.role === 'admin';
  const canReview = user ? canApproveRoomRequests(user.role) : false;

  return (
    <ModuleShell
      title="Residence & Rooms"
      subtitle="Students request rooms. Residence Monitors and Administrators approve, reject, or assign rooms."
      breadcrumbs={[{ label: 'Dashboard', path: '/dashboard' }, { label: 'Rooms' }]}
      actions={
        <Stack direction="row" spacing={1} flexWrap="wrap">
          {canApply && (
            <Button variant="contained" startIcon={<Send />} onClick={() => { setSelectedApplication(null); setApplicationDialogOpen(true); }}>
              Apply for Room
            </Button>
          )}
          {user?.role === 'admin' && (
            <>
              <Button variant="outlined" startIcon={<Apartment />} onClick={() => setResidenceDialogOpen(true)}>
                Add Residence
              </Button>
              <Button variant="outlined" startIcon={<Add />} onClick={() => { setSelectedRoom(null); setForm({ residenceId: residenceSeed[0].id, roomNumber: '', floor: 1, type: 'double', capacity: 2, status: 'available' }); setDialogOpen(true); }}>
                Add Room
              </Button>
            </>
          )}
        </Stack>
      }
    >

      {message && (
        <Alert severity="info" sx={{ mb: 3 }} onClose={() => setMessage(null)}>
          {message}
        </Alert>
      )}

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 3 }}><Card><CardContent><Typography variant="h5">{stats.totalRooms}</Typography><Typography variant="body2" color="text.secondary">Rooms</Typography></CardContent></Card></Grid>
        <Grid size={{ xs: 12, sm: 3 }}><Card><CardContent><Typography variant="h5" color="info.main">{stats.availableRooms}</Typography><Typography variant="body2" color="text.secondary">Available</Typography></CardContent></Card></Grid>
        <Grid size={{ xs: 12, sm: 3 }}><Card><CardContent><Typography variant="h5" color="success.main">{stats.occupiedRooms}</Typography><Typography variant="body2" color="text.secondary">Occupied</Typography></CardContent></Card></Grid>
        <Grid size={{ xs: 12, sm: 3 }}><Card><CardContent><Typography variant="h5" color="warning.main">{stats.applications}</Typography><Typography variant="body2" color="text.secondary">Applications</Typography></CardContent></Card></Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        {residences.map((residence) => (
          <Grid key={residence.id} size={{ xs: 12, sm: 6, md: 4 }}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Avatar sx={{ bgcolor: 'primary.main' }}><MeetingRoom /></Avatar>
                  <Box>
                    <Typography variant="h6">{residence.name}</Typography>
                    <Typography variant="body2" color="text.secondary">{residence.code}</Typography>
                  </Box>
                </Box>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 6 }}><Typography variant="body2" color="text.secondary">Floors</Typography><Typography variant="h6">{residence.totalFloors}</Typography></Grid>
                  <Grid size={{ xs: 6 }}><Typography variant="body2" color="text.secondary">Rooms</Typography><Typography variant="h6">{residence.totalRooms}</Typography></Grid>
                  <Grid size={{ xs: 6 }}><Typography variant="body2" color="text.secondary">Capacity</Typography><Typography variant="h6">{residence.capacity}</Typography></Grid>
                  <Grid size={{ xs: 6 }}><Typography variant="body2" color="text.secondary">Occupancy</Typography><Typography variant="h6" color="success.main">{residence.currentOccupancy}</Typography></Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
            <FormControl sx={{ minWidth: 180 }}>
              <InputLabel>Status</InputLabel>
              <Select value={roomFilter} label="Status" onChange={(e) => setRoomFilter(e.target.value)}>
                <MenuItem value="all">All status</MenuItem>
                <MenuItem value="available">Available</MenuItem>
                <MenuItem value="occupied">Occupied</MenuItem>
                <MenuItem value="maintenance">Maintenance</MenuItem>
                <MenuItem value="reserved">Reserved</MenuItem>
              </Select>
            </FormControl>
            <FormControl sx={{ minWidth: 240 }}>
              <InputLabel>Residence</InputLabel>
              <Select value={residenceFilter} label="Residence" onChange={(e) => setResidenceFilter(e.target.value)}>
                <MenuItem value="all">All residences</MenuItem>
                {residences.map((residence) => <MenuItem key={residence.id} value={residence.id}>{residence.name}</MenuItem>)}
              </Select>
            </FormControl>
          </Stack>
        </CardContent>
      </Card>

      <TableContainer component={Paper} variant="outlined" sx={{ mb: 3 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Room</TableCell>
              <TableCell>Residence</TableCell>
              <TableCell>Floor</TableCell>
              <TableCell>Capacity</TableCell>
              <TableCell>Occupancy</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredRooms.map((room) => {
              const residence = residences.find((item) => item.id === room.residenceId);
              const occupant = studentSeed.find((student) => student.roomAssignment?.roomId === room.id);
              return (
                <TableRow key={room.id} hover>
                  <TableCell>
                    <Typography fontWeight={600}>{room.roomNumber}</Typography>
                    <Typography variant="body2" color="text.secondary">{room.type}</Typography>
                  </TableCell>
                  <TableCell>{residence?.name}</TableCell>
                  <TableCell>{room.floor}</TableCell>
                  <TableCell>{room.capacity}</TableCell>
                  <TableCell>{room.currentOccupancy}/{room.capacity}</TableCell>
                  <TableCell><Chip size="small" label={room.status} color={roomStatusColor(room.status) as any} /></TableCell>
                  <TableCell align="right">
                    <Stack direction="row" spacing={1} justifyContent="flex-end">
                      <Button size="small" startIcon={<RoomService />} onClick={() => console.log('Assign room', room.id)}>
                        {occupant ? 'Reassign' : 'Assign'}
                      </Button>
                      {user?.role === 'admin' && (
                        <Button size="small" startIcon={<Edit />} onClick={() => { setSelectedRoom(room); setForm({ residenceId: room.residenceId, roomNumber: room.roomNumber, floor: room.floor, type: room.type, capacity: room.capacity, status: room.status }); setDialogOpen(true); }}>
                          Edit
                        </Button>
                      )}
                    </Stack>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 2 }}>
            <Box>
              <Typography variant="h6">Room Applications</Typography>
              <Typography variant="body2" color="text.secondary">Pending applications require floor leader approval before assignment.</Typography>
            </Box>
            <Chip label={`${pendingApplications.length} pending`} color="warning" />
          </Box>
          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Student</TableCell>
                  <TableCell>Preferred Residence</TableCell>
                  <TableCell>Preferred Room</TableCell>
                  <TableCell>Reason</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {applications.map((application) => {
                  const residence = residences.find((item) => item.id === application.preferredResidenceId);
                  const room = rooms.find((item) => item.id === application.preferredRoomId);
                  return (
                    <TableRow key={application.id} hover>
                      <TableCell>
                        <Typography fontWeight={600}>{application.studentName}</Typography>
                        <Typography variant="body2" color="text.secondary">{application.studentId}</Typography>
                      </TableCell>
                      <TableCell>{residence?.name || 'Any available residence'}</TableCell>
                      <TableCell>{room?.roomNumber || 'Auto assign if approved'}</TableCell>
                      <TableCell sx={{ maxWidth: 260 }}>{application.reason}</TableCell>
                      <TableCell><Chip size="small" label={application.status} color={appStatusColor(application.status) as any} /></TableCell>
                      <TableCell align="right">
                        <Stack direction="row" spacing={1} justifyContent="flex-end">
                          <Button size="small" onClick={() => { setSelectedApplication(application); setApplicationDialogOpen(true); }}>
                            Review
                          </Button>
                          {canReview && application.status === 'pending' && (
                            <>
                              <Button size="small" color="success" startIcon={<CheckCircle />} onClick={() => approveApplication(application)}>
                                Approve
                              </Button>
                              <Button size="small" color="error" startIcon={<Close />} onClick={() => rejectApplication(application)}>
                                Reject
                              </Button>
                              <Button size="small" variant="outlined" onClick={() => assignApplication(application)}>
                                Give Room
                              </Button>
                            </>
                          )}
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{selectedRoom ? 'Edit Room' : 'Add Room'}</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12 }}>
              <FormControl fullWidth>
                <InputLabel>Residence</InputLabel>
                <Select value={form.residenceId} label="Residence" onChange={(e) => setForm((c) => ({ ...c, residenceId: e.target.value }))}>
                  {residences.map((residence) => <MenuItem key={residence.id} value={residence.id}>{residence.name}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Room Number" value={form.roomNumber} onChange={(e) => setForm((c) => ({ ...c, roomNumber: e.target.value }))} /></Grid>
            <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth type="number" label="Floor" value={form.floor} onChange={(e) => setForm((c) => ({ ...c, floor: Number(e.target.value) }))} /></Grid>
            <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth type="number" label="Capacity" value={form.capacity} onChange={(e) => setForm((c) => ({ ...c, capacity: Number(e.target.value) }))} /></Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth>
                <InputLabel>Type</InputLabel>
                <Select value={form.type} label="Type" onChange={(e) => setForm((c) => ({ ...c, type: e.target.value as Room['type'] }))}>
                  <MenuItem value="single">Single</MenuItem>
                  <MenuItem value="double">Double</MenuItem>
                  <MenuItem value="triple">Triple</MenuItem>
                  <MenuItem value="quad">Quad</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select value={form.status} label="Status" onChange={(e) => setForm((c) => ({ ...c, status: e.target.value as Room['status'] }))}>
                  <MenuItem value="available">Available</MenuItem>
                  <MenuItem value="occupied">Occupied</MenuItem>
                  <MenuItem value="maintenance">Maintenance</MenuItem>
                  <MenuItem value="reserved">Reserved</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" startIcon={<Save />} onClick={saveRoom}>{selectedRoom ? 'Update' : 'Save'}</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={residenceDialogOpen} onClose={() => setResidenceDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Add Residence</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12 }}><TextField fullWidth label="Residence Name" value={residenceForm.name} onChange={(e) => setResidenceForm((c) => ({ ...c, name: e.target.value }))} /></Grid>
            <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Code" value={residenceForm.code} onChange={(e) => setResidenceForm((c) => ({ ...c, code: e.target.value }))} /></Grid>
            <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth type="number" label="Floors" value={residenceForm.totalFloors} onChange={(e) => setResidenceForm((c) => ({ ...c, totalFloors: Number(e.target.value) }))} /></Grid>
            <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth type="number" label="Total Rooms" value={residenceForm.totalRooms} onChange={(e) => setResidenceForm((c) => ({ ...c, totalRooms: Number(e.target.value) }))} /></Grid>
            <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth type="number" label="Capacity" value={residenceForm.capacity} onChange={(e) => setResidenceForm((c) => ({ ...c, capacity: Number(e.target.value) }))} /></Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setResidenceDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={saveResidence}>Save</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={applicationDialogOpen} onClose={() => setApplicationDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{selectedApplication ? 'Room Application Details' : 'Apply for Room'}</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          {selectedApplication ? (
            <Stack spacing={1.5}>
              <Typography><strong>Student:</strong> {selectedApplication.studentName}</Typography>
              <Typography><strong>Residence:</strong> {residences.find((item) => item.id === selectedApplication.preferredResidenceId)?.name}</Typography>
              <Typography><strong>Room:</strong> {rooms.find((item) => item.id === selectedApplication.preferredRoomId)?.roomNumber || 'Auto assign if approved'}</Typography>
              <Typography><strong>Status:</strong> {selectedApplication.status}</Typography>
              <Typography><strong>Reviewed by:</strong> {selectedApplication.reviewedBy || '-'}</Typography>
              <Typography><strong>Notes:</strong> {selectedApplication.notes || selectedApplication.reason}</Typography>
            </Stack>
          ) : (
            <Stack spacing={2}>
              <FormControl fullWidth>
                <InputLabel>Student</InputLabel>
                <Select value={applicationForm.studentId} label="Student" onChange={(e) => setApplicationForm((c) => ({ ...c, studentId: e.target.value }))}>
                  {studentSeed.map((student) => (
                    <MenuItem key={student.studentId} value={student.studentId}>
                      {student.firstName} {student.lastName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl fullWidth>
                <InputLabel>Preferred Residence</InputLabel>
                <Select value={applicationForm.preferredResidenceId} label="Preferred Residence" onChange={(e) => setApplicationForm((c) => ({ ...c, preferredResidenceId: e.target.value }))}>
                  {residences.map((residence) => (
                    <MenuItem key={residence.id} value={residence.id}>
                      {residence.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl fullWidth>
                <InputLabel>Preferred Room</InputLabel>
                <Select value={applicationForm.preferredRoomId} label="Preferred Room" onChange={(e) => setApplicationForm((c) => ({ ...c, preferredRoomId: e.target.value }))}>
                  <MenuItem value="">Any available room</MenuItem>
                  {rooms.filter((room) => room.residenceId === applicationForm.preferredResidenceId && room.status !== 'maintenance').map((room) => (
                    <MenuItem key={room.id} value={room.id}>
                      {room.roomNumber} ({room.currentOccupancy}/{room.capacity})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <TextField
                label="Reason"
                multiline
                minRows={4}
                fullWidth
                value={applicationForm.reason}
                onChange={(e) => setApplicationForm((c) => ({ ...c, reason: e.target.value }))}
                placeholder="Explain why you need this room or any room condition you prefer."
              />
              {canReview && pendingApplications.length > 0 && (
                <Alert severity="info">
                  Residence Monitors and Administrators can approve, reject, or assign rooms below.
                </Alert>
              )}
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setApplicationDialogOpen(false); setSelectedApplication(null); }}>Close</Button>
          {!selectedApplication && <Button variant="contained" startIcon={<Send />} onClick={submitApplication}>Submit</Button>}
        </DialogActions>
      </Dialog>
    </ModuleShell>
  );
};

export default RoomManagement;
