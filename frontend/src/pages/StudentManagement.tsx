import React, { useMemo, useState } from 'react';
import ModuleShell from '../components/Common/ModuleShell';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Avatar,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Paper,
  Stack,
} from '@mui/material';
import { Add, Edit, Delete, Search, Save, AssignmentInd } from '@mui/icons-material';
import { Student } from '../types';
import { residenceSeed, roomSeed, studentSeed } from '../data/adminMockData';
import { armsStore } from '../data/armsStore';
import RequirePermission from '../components/auth/RequirePermission';

const statusColor = (status: string) => (status === 'active' ? 'success' : status === 'inactive' ? 'error' : 'warning');

const emptyStudent = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  studentId: '',
  program: '',
  year: '',
  emergencyContact: '',
  emergencyPhone: '',
  status: 'active' as Student['status'],
  residenceId: 'all',
  roomId: '',
};

const StudentManagement: React.FC = () => {
  const [students, setStudents] = useState<Student[]>(armsStore.getStudents());
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | Student['status']>('all');
  const [residenceFilter, setResidenceFilter] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [form, setForm] = useState({ ...emptyStudent });

  const filteredStudents = useMemo(
    () =>
      students.filter((student) => {
        const matchesSearch =
          student.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          student.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          student.studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
          student.email.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'all' || student.status === statusFilter;
        const matchesResidence =
          residenceFilter === 'all' ||
          roomSeed.find((room) => room.id === student.roomAssignment?.roomId)?.residenceId === residenceFilter;
        return matchesSearch && matchesStatus && matchesResidence;
      }),
    [students, searchTerm, statusFilter, residenceFilter]
  );

  const openCreate = () => {
    setSelectedStudent(null);
    setForm({ ...emptyStudent });
    setDialogOpen(true);
  };

  const openEdit = (student: Student) => {
    setSelectedStudent(student);
    setForm({
      firstName: student.firstName,
      lastName: student.lastName,
      email: student.email,
      phone: student.phone,
      studentId: student.studentId,
      program: student.program,
      year: student.year,
      emergencyContact: student.emergencyContact || '',
      emergencyPhone: student.emergencyPhone || '',
      status: student.status,
      residenceId: roomSeed.find((room) => room.id === student.roomAssignment?.roomId)?.residenceId || 'all',
      roomId: student.roomAssignment?.roomId || '',
    });
    setDialogOpen(true);
  };

  const saveStudent = () => {
    const nextRoomAssignment = form.roomId
      ? {
          id: selectedStudent?.roomAssignment?.id || `assign-${Date.now()}`,
          studentId: form.studentId || `AS${Date.now()}`,
          roomId: form.roomId,
          assignedDate: new Date().toISOString().slice(0, 10),
        }
      : undefined;

    const payload: Student = {
      id: selectedStudent?.id || `stu-${Date.now()}`,
      userId: selectedStudent?.userId || `user-${Date.now()}`,
      studentId: form.studentId,
      firstName: form.firstName,
      lastName: form.lastName,
      email: form.email,
      phone: form.phone,
      program: form.program,
      year: form.year,
      emergencyContact: form.emergencyContact,
      emergencyPhone: form.emergencyPhone,
      status: form.status,
      admissionDate: selectedStudent?.admissionDate || new Date().toISOString().slice(0, 10),
      roomAssignment: nextRoomAssignment,
    };

    const next = selectedStudent ? students.map((item) => (item.id === selectedStudent.id ? payload : item)) : [payload, ...students];
    setStudents(next);
    armsStore.setStudents(next);
    setDialogOpen(false);
  };

  const openAssign = (student: Student) => {
    setSelectedStudent(student);
    setForm((current) => ({
      ...current,
      residenceId: roomSeed.find((room) => room.id === student.roomAssignment?.roomId)?.residenceId || 'all',
      roomId: student.roomAssignment?.roomId || '',
    }));
    setAssignDialogOpen(true);
  };

  const saveAssignment = () => {
    if (!selectedStudent) return;
    const next = students.map((item) =>
      item.id === selectedStudent.id
        ? {
            ...item,
            roomAssignment: {
              id: item.roomAssignment?.id || `assign-${Date.now()}`,
              studentId: item.studentId,
              roomId: form.roomId,
              assignedDate: new Date().toISOString().slice(0, 10),
            },
          }
        : item
    );
    setStudents(next);
    armsStore.setStudents(next);
    setAssignDialogOpen(false);
  };

  const deleteStudent = () => {
    if (!selectedStudent) return;
    const next = students.filter((item) => item.id !== selectedStudent.id);
    setStudents(next);
    armsStore.setStudents(next);
    setDeleteDialogOpen(false);
  };

  const stats = {
    total: students.length,
    active: students.filter((student) => student.status === 'active').length,
    inactive: students.filter((student) => student.status === 'inactive').length,
    assigned: students.filter((student) => Boolean(student.roomAssignment)).length,
  };

  const roomsForResidence = form.residenceId === 'all' ? roomSeed : roomSeed.filter((room) => room.residenceId === form.residenceId);

  return (
    <RequirePermission permission="students:manage">
<ModuleShell title="Student Management" subtitle="Directory, records, and residence linkage." breadcrumbs={[{ label: 'Dashboard', path: '/dashboard' }, { label: 'Student Management' }]}>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}><Card><CardContent><Typography variant="h5">{stats.total}</Typography><Typography variant="body2" color="text.secondary">Total Students</Typography></CardContent></Card></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}><Card><CardContent><Typography variant="h5" color="success.main">{stats.active}</Typography><Typography variant="body2" color="text.secondary">Active</Typography></CardContent></Card></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}><Card><CardContent><Typography variant="h5" color="error.main">{stats.inactive}</Typography><Typography variant="body2" color="text.secondary">Inactive</Typography></CardContent></Card></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}><Card><CardContent><Typography variant="h5" color="info.main">{stats.assigned}</Typography><Typography variant="body2" color="text.secondary">Assigned to Rooms</Typography></CardContent></Card></Grid>
      </Grid>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
            <TextField
              fullWidth
              placeholder="Search students"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{ startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} /> }}
            />
            <FormControl sx={{ minWidth: 180 }}>
              <InputLabel>Status</InputLabel>
              <Select value={statusFilter} label="Status" onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}>
                <MenuItem value="all">All status</MenuItem>
                <MenuItem value="active">Active</MenuItem>
                <MenuItem value="inactive">Inactive</MenuItem>
              </Select>
            </FormControl>
            <FormControl sx={{ minWidth: 220 }}>
              <InputLabel>Residence</InputLabel>
              <Select value={residenceFilter} label="Residence" onChange={(e) => setResidenceFilter(e.target.value)}>
                <MenuItem value="all">All residences</MenuItem>
                {residenceSeed.map((residence) => (
                  <MenuItem key={residence.id} value={residence.id}>
                    {residence.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>
        </CardContent>
      </Card>

      <TableContainer component={Paper} variant="outlined">
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Student</TableCell>
              <TableCell>Program</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Room</TableCell>
              <TableCell>Contact</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredStudents.map((student) => {
              const room = roomSeed.find((item) => item.id === student.roomAssignment?.roomId);
              const residence = residenceSeed.find((item) => item.id === room?.residenceId);
              return (
                <TableRow key={student.id} hover>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Avatar>{student.firstName.charAt(0)}{student.lastName.charAt(0)}</Avatar>
                      <Box>
                        <Typography fontWeight={600}>{student.firstName} {student.lastName}</Typography>
                        <Typography variant="body2" color="text.secondary">{student.studentId}</Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography fontWeight={500}>{student.program}</Typography>
                    <Typography variant="body2" color="text.secondary">Year {student.year}</Typography>
                  </TableCell>
                  <TableCell>
                    <Chip size="small" label={student.status} color={statusColor(student.status) as any} />
                  </TableCell>
                  <TableCell>
                    <Typography fontWeight={500}>{room ? room.roomNumber : 'Not assigned'}</Typography>
                    <Typography variant="body2" color="text.secondary">{residence ? residence.name : 'No residence'}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{student.email}</Typography>
                    <Typography variant="body2" color="text.secondary">{student.phone}</Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Stack direction="row" spacing={1} justifyContent="flex-end">
                      <IconButton size="small" onClick={() => openAssign(student)}><AssignmentInd fontSize="small" /></IconButton>
                      <IconButton size="small" onClick={() => openEdit(student)}><Edit fontSize="small" /></IconButton>
                      <IconButton size="small" color="error" onClick={() => { setSelectedStudent(student); setDeleteDialogOpen(true); }}><Delete fontSize="small" /></IconButton>
                    </Stack>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{selectedStudent ? 'Edit Student' : 'Add Student'}</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="First Name" value={form.firstName} onChange={(e) => setForm((c) => ({ ...c, firstName: e.target.value }))} /></Grid>
            <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Last Name" value={form.lastName} onChange={(e) => setForm((c) => ({ ...c, lastName: e.target.value }))} /></Grid>
            <Grid size={{ xs: 12 }}><TextField fullWidth label="Email" value={form.email} onChange={(e) => setForm((c) => ({ ...c, email: e.target.value }))} /></Grid>
            <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Phone" value={form.phone} onChange={(e) => setForm((c) => ({ ...c, phone: e.target.value }))} /></Grid>
            <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Student ID" value={form.studentId} onChange={(e) => setForm((c) => ({ ...c, studentId: e.target.value }))} /></Grid>
            <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Program" value={form.program} onChange={(e) => setForm((c) => ({ ...c, program: e.target.value }))} /></Grid>
            <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Year" value={form.year} onChange={(e) => setForm((c) => ({ ...c, year: e.target.value }))} /></Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select value={form.status} label="Status" onChange={(e) => setForm((c) => ({ ...c, status: e.target.value as Student['status'] }))}>
                  <MenuItem value="active">Active</MenuItem>
                  <MenuItem value="inactive">Inactive</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Emergency Contact" value={form.emergencyContact} onChange={(e) => setForm((c) => ({ ...c, emergencyContact: e.target.value }))} /></Grid>
            <Grid size={{ xs: 12 }}><TextField fullWidth label="Emergency Phone" value={form.emergencyPhone} onChange={(e) => setForm((c) => ({ ...c, emergencyPhone: e.target.value }))} /></Grid>
            <Grid size={{ xs: 12 }}>
              <FormControl fullWidth>
                <InputLabel>Residence</InputLabel>
                <Select value={form.residenceId} label="Residence" onChange={(e) => setForm((c) => ({ ...c, residenceId: e.target.value }))}>
                  <MenuItem value="all">No residence</MenuItem>
                  {residenceSeed.map((residence) => (
                    <MenuItem key={residence.id} value={residence.id}>{residence.name}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <FormControl fullWidth>
                <InputLabel>Room</InputLabel>
                <Select value={form.roomId} label="Room" onChange={(e) => setForm((c) => ({ ...c, roomId: e.target.value }))}>
                  <MenuItem value="">Unassigned</MenuItem>
                  {roomsForResidence.map((room) => (
                    <MenuItem key={room.id} value={room.id}>{room.roomNumber} - {room.currentOccupancy}/{room.capacity}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" startIcon={<Save />} onClick={saveStudent}>{selectedStudent ? 'Update' : 'Save'}</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={assignDialogOpen} onClose={() => setAssignDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Assign Room</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <Stack spacing={2}>
            <FormControl fullWidth>
              <InputLabel>Residence</InputLabel>
              <Select value={form.residenceId} label="Residence" onChange={(e) => setForm((c) => ({ ...c, residenceId: e.target.value, roomId: '' }))}>
                {residenceSeed.map((residence) => (
                  <MenuItem key={residence.id} value={residence.id}>{residence.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>Room</InputLabel>
              <Select value={form.roomId} label="Room" onChange={(e) => setForm((c) => ({ ...c, roomId: e.target.value }))}>
                {roomSeed.filter((room) => room.residenceId === form.residenceId).map((room) => (
                  <MenuItem key={room.id} value={room.id}>{room.roomNumber} - {room.status}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAssignDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={saveAssignment}>Assign</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Delete Student</DialogTitle>
        <DialogContent>
          <Typography>
            Delete {selectedStudent?.firstName} {selectedStudent?.lastName}? This will remove their profile from the admin panel mock data.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button color="error" variant="contained" onClick={deleteStudent}>Delete</Button>
        </DialogActions>
      </Dialog>
    </ModuleShell>
    </RequirePermission>
  );
};

export default StudentManagement;
