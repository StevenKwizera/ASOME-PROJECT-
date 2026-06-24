import React, { useState } from 'react';
import {
  Box, Card, CardContent, Tabs, Tab, Table, TableBody, TableCell, TableHead, TableRow, Button, Chip,
  FormControl, InputLabel, Select, MenuItem, TextField, Dialog, DialogTitle, DialogContent, DialogActions, Alert,
} from '@mui/material';
import PageHeader from '../components/Common/PageHeader';
import RequirePermission from '../components/auth/RequirePermission';
import { armsStore } from '../data/armsStore';
import { Student, WaitingListEntry, AllocationHistory } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { logAudit } from '../utils/audit';

const RoomAllocation: React.FC = () => {
  const { user } = useAuth();
  const [tab, setTab] = useState(0);
  const [students, setStudents] = useState<Student[]>(armsStore.getStudents());
  const [waiting, setWaiting] = useState<WaitingListEntry[]>(armsStore.getWaitingList());
  const [history, setHistory] = useState<AllocationHistory[]>(armsStore.getAllocationHistory());
  const [rooms] = useState(armsStore.getRooms().filter((r) => r.status === 'available').slice(0, 20));
  const [transferOpen, setTransferOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [targetRoom, setTargetRoom] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  const assignRoom = (student: Student, roomId: string) => {
    const assignment = { id: `assign-${Date.now()}`, studentId: student.id, roomId, assignedDate: new Date().toISOString().slice(0, 10), status: 'active' as const, checkInDate: new Date().toISOString().slice(0, 10) };
    const next = students.map((s) => (s.id === student.id ? { ...s, roomAssignment: assignment, status: 'active' as const } : s));
    setStudents(next);
    armsStore.setStudents(next);
    const entry: AllocationHistory = { id: `hist-${Date.now()}`, studentId: student.id, fromRoomId: student.roomAssignment?.roomId, toRoomId: roomId, action: student.roomAssignment ? 'transfer' : 'assign', performedBy: `${user?.firstName} ${user?.lastName}`, performedAt: new Date().toISOString() };
    const hist = [entry, ...history];
    setHistory(hist);
    armsStore.setAllocationHistory(hist);
    logAudit({ userId: user!.id, userName: `${user!.firstName} ${user!.lastName}`, action: 'ROOM_ASSIGN', module: 'Allocation', details: `${student.id} -> ${roomId}`, severity: 'info' });
    setMsg('Room assigned successfully');
  };

  const checkOut = (student: Student) => {
    const next = students.map((s) => (s.id === student.id ? { ...s, status: 'checked_out' as const, roomAssignment: undefined } : s));
    setStudents(next);
    armsStore.setStudents(next);
    setMsg(`${student.firstName} checked out`);
  };

  const promoteWaiting = (entry: WaitingListEntry) => {
    const next = waiting.map((w) => (w.id === entry.id ? { ...w, status: 'assigned' as const } : w));
    setWaiting(next);
    armsStore.setWaitingList(next);
  };

  return (
    <RequirePermission permission="allocation:manage">
      <Box>
        <PageHeader title="Room allocation" subtitle="Assign, transfer, waiting list, check-in and check-out" breadcrumbs={[{ label: 'Home', path: '/dashboard' }, { label: 'Allocation' }]} />
        {msg && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setMsg(null)}>{msg}</Alert>}
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}><Tab label="Assignments" /><Tab label="Waiting list" /><Tab label="History" /><Tab label="Check-in/out" /></Tabs>
        {tab === 0 && (
          <Card><CardContent><Table size="small"><TableHead><TableRow><TableCell>Student</TableCell><TableCell>Room</TableCell><TableCell>Status</TableCell><TableCell>Actions</TableCell></TableRow></TableHead>
            <TableBody>{students.slice(0, 15).map((s) => <TableRow key={s.id}><TableCell>{s.firstName} {s.lastName}</TableCell><TableCell>{s.roomAssignment?.roomId ?? '—'}</TableCell><TableCell><Chip label={s.status} size="small" /></TableCell><TableCell><Button size="small" onClick={() => { setSelectedStudent(s); setTransferOpen(true); }}>Transfer</Button></TableCell></TableRow>)}</TableBody></Table></CardContent></Card>
        )}
        {tab === 1 && (
          <Card><CardContent><Table size="small"><TableHead><TableRow><TableCell>Student</TableCell><TableCell>Priority</TableCell><TableCell>Status</TableCell><TableCell /></TableRow></TableHead>
            <TableBody>{waiting.map((w) => <TableRow key={w.id}><TableCell>{w.studentName}</TableCell><TableCell>{w.priority}</TableCell><TableCell><Chip label={w.status} size="small" /></TableCell><TableCell><Button size="small" onClick={() => promoteWaiting(w)}>Mark assigned</Button></TableCell></TableRow>)}</TableBody></Table></CardContent></Card>
        )}
        {tab === 2 && (
          <Card><CardContent><Table size="small"><TableHead><TableRow><TableCell>Student</TableCell><TableCell>Action</TableCell><TableCell>Room</TableCell><TableCell>By</TableCell><TableCell>Date</TableCell></TableRow></TableHead>
            <TableBody>{history.map((h) => <TableRow key={h.id}><TableCell>{h.studentId}</TableCell><TableCell>{h.action}</TableCell><TableCell>{h.toRoomId}</TableCell><TableCell>{h.performedBy}</TableCell><TableCell>{new Date(h.performedAt).toLocaleString()}</TableCell></TableRow>)}{history.length === 0 && <TableRow><TableCell colSpan={5}>No history yet</TableCell></TableRow>}</TableBody></Table></CardContent></Card>
        )}
        {tab === 3 && (
          <Card><CardContent><Table size="small"><TableHead><TableRow><TableCell>Student</TableCell><TableCell>Room</TableCell><TableCell /></TableRow></TableHead>
            <TableBody>{students.filter((s) => s.roomAssignment).slice(0, 10).map((s) => <TableRow key={s.id}><TableCell>{s.firstName} {s.lastName}</TableCell><TableCell>{s.roomAssignment?.roomId}</TableCell><TableCell><Button size="small" color="error" onClick={() => checkOut(s)}>Check out</Button></TableCell></TableRow>)}</TableBody></Table></CardContent></Card>
        )}
        <Dialog open={transferOpen} onClose={() => setTransferOpen(false)}><DialogTitle>Room transfer</DialogTitle><DialogContent>
          <FormControl fullWidth sx={{ mt: 1 }}><InputLabel>Target room</InputLabel><Select label="Target room" value={targetRoom} onChange={(e) => setTargetRoom(e.target.value)}>{rooms.map((r) => <MenuItem key={r.id} value={r.id}>{r.roomNumber}</MenuItem>)}</Select></FormControl>
        </DialogContent><DialogActions><Button onClick={() => setTransferOpen(false)}>Cancel</Button><Button variant="contained" disabled={!selectedStudent || !targetRoom} onClick={() => { if (selectedStudent) assignRoom(selectedStudent, targetRoom); setTransferOpen(false); }}>Assign</Button></DialogActions></Dialog>
      </Box>
    </RequirePermission>
  );
};

export default RoomAllocation;
