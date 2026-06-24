import React, { useMemo, useState } from 'react';
import ModuleShell from '../components/Common/ModuleShell';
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
} from '@mui/material';
import { Add } from '@mui/icons-material';
import { studentSeed, roomSeed } from '../data/adminMockData';
import { MaintenanceRequest, WorkOrder } from '../types';
import { armsStore } from '../data/armsStore';
import RequirePermission from '../components/auth/RequirePermission';
import { usePermission } from '../hooks/usePermission';
import { Tabs, Tab } from '@mui/material';

const statusColor = (status: MaintenanceRequest['status']) => (status === 'completed' ? 'success' : status === 'in_progress' ? 'info' : status === 'pending' ? 'warning' : 'error');

const Maintenance: React.FC = () => {
  const { has } = usePermission();
  const canManage = has('maintenance:manage');
  const [tab, setTab] = useState(0);
  const [requests, setRequests] = useState<MaintenanceRequest[]>(armsStore.getMaintenance());
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>(armsStore.getWorkOrders());
  const [statusFilter, setStatusFilter] = useState<'all' | MaintenanceRequest['status']>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | MaintenanceRequest['priority']>('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<MaintenanceRequest | null>(null);
  const [form, setForm] = useState({
    studentId: studentSeed[0].id,
    roomId: roomSeed[0].id,
    category: 'plumbing' as MaintenanceRequest['category'],
    priority: 'medium' as MaintenanceRequest['priority'],
    description: '',
  });

  const filtered = useMemo(
    () =>
      requests.filter((request) => {
        const matchesStatus = statusFilter === 'all' || request.status === statusFilter;
        const matchesPriority = priorityFilter === 'all' || request.priority === priorityFilter;
        return matchesStatus && matchesPriority;
      }),
    [requests, statusFilter, priorityFilter]
  );

  const saveRequest = () => {
    const payload: MaintenanceRequest = {
      id: `m-${Date.now()}`,
      studentId: form.studentId,
      roomId: form.roomId,
      category: form.category,
      priority: form.priority,
      description: form.description,
      status: 'pending',
      submittedDate: new Date().toISOString(),
    };
    const next = [payload, ...requests];
    setRequests(next);
    armsStore.setMaintenance(next);
    setDialogOpen(false);
  };

  const updateStatus = (id: string, status: MaintenanceRequest['status']) => {
    const next = requests.map((item) => (item.id === id ? { ...item, status, assignedTo: item.assignedTo || 'Maintenance Team A', resolvedDate: status === 'completed' ? new Date().toISOString().slice(0, 10) : item.resolvedDate } : item));
    setRequests(next);
    armsStore.setMaintenance(next);
    if (status === 'in_progress' && canManage) {
      const req = next.find((r) => r.id === id);
      if (req && !workOrders.some((w) => w.requestId === id)) {
        const wo: WorkOrder = { id: `wo-${Date.now()}`, requestId: id, title: req.description.slice(0, 40), assignedTo: 'Maintenance Staff', status: 'open', createdAt: new Date().toISOString() };
        const wos = [wo, ...workOrders];
        setWorkOrders(wos);
        armsStore.setWorkOrders(wos);
      }
    }
  };

  const completeWorkOrder = (woId: string) => {
    const wos = workOrders.map((w) => (w.id === woId ? { ...w, status: 'completed' as const, completedAt: new Date().toISOString() } : w));
    setWorkOrders(wos);
    armsStore.setWorkOrders(wos);
  };

  const stats = {
    total: requests.length,
    pending: requests.filter((item) => item.status === 'pending').length,
    progress: requests.filter((item) => item.status === 'in_progress').length,
    completed: requests.filter((item) => item.status === 'completed').length,
    urgent: requests.filter((item) => item.priority === 'urgent').length,
  };

  return (
    <RequirePermission anyOf={['maintenance:manage', 'maintenance:submit']}>
<ModuleShell title="Maintenance" subtitle="Submit and manage repair requests and work orders." breadcrumbs={[{ label: 'Dashboard', path: '/dashboard' }, { label: 'Maintenance' }]}>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 2.4 }}><Card><CardContent><Typography variant="h5">{stats.total}</Typography><Typography variant="body2" color="text.secondary">Total</Typography></CardContent></Card></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 2.4 }}><Card><CardContent><Typography variant="h5" color="warning.main">{stats.pending}</Typography><Typography variant="body2" color="text.secondary">Pending</Typography></CardContent></Card></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 2.4 }}><Card><CardContent><Typography variant="h5" color="info.main">{stats.progress}</Typography><Typography variant="body2" color="text.secondary">In Progress</Typography></CardContent></Card></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 2.4 }}><Card><CardContent><Typography variant="h5" color="success.main">{stats.completed}</Typography><Typography variant="body2" color="text.secondary">Completed</Typography></CardContent></Card></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 2.4 }}><Card><CardContent><Typography variant="h5" color="error.main">{stats.urgent}</Typography><Typography variant="body2" color="text.secondary">Urgent</Typography></CardContent></Card></Grid>
      </Grid>

      {canManage && <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}><Tab label="Requests" /><Tab label="Work orders" /><Tab label="History" /></Tabs>}
      {canManage && tab === 1 && (
        <Card sx={{ mb: 3 }}><CardContent><Table size="small"><TableHead><TableRow><TableCell>Work order</TableCell><TableCell>Assigned</TableCell><TableCell>Status</TableCell><TableCell /></TableRow></TableHead>
          <TableBody>{workOrders.map((w) => <TableRow key={w.id}><TableCell>{w.title}</TableCell><TableCell>{w.assignedTo}</TableCell><TableCell><Chip label={w.status} size="small" /></TableCell><TableCell>{w.status !== 'completed' && <Button size="small" onClick={() => completeWorkOrder(w.id)}>Complete</Button>}</TableCell></TableRow>)}{workOrders.length === 0 && <TableRow><TableCell colSpan={4}>No work orders yet — move a request to In Progress</TableCell></TableRow>}</TableBody></Table></CardContent></Card>
      )}

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
            <FormControl sx={{ minWidth: 180 }}>
              <InputLabel>Status</InputLabel>
              <Select value={statusFilter} label="Status" onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}>
                <MenuItem value="all">All statuses</MenuItem>
                <MenuItem value="pending">Pending</MenuItem>
                <MenuItem value="in_progress">In Progress</MenuItem>
                <MenuItem value="completed">Completed</MenuItem>
                <MenuItem value="rejected">Rejected</MenuItem>
              </Select>
            </FormControl>
            <FormControl sx={{ minWidth: 180 }}>
              <InputLabel>Priority</InputLabel>
              <Select value={priorityFilter} label="Priority" onChange={(e) => setPriorityFilter(e.target.value as typeof priorityFilter)}>
                <MenuItem value="all">All priorities</MenuItem>
                <MenuItem value="low">Low</MenuItem>
                <MenuItem value="medium">Medium</MenuItem>
                <MenuItem value="high">High</MenuItem>
                <MenuItem value="urgent">Urgent</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </CardContent>
      </Card>

      <TableContainer component={Paper} variant="outlined">
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Student</TableCell>
              <TableCell>Room</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Priority</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.map((request) => {
              const student = studentSeed.find((item) => item.id === request.studentId);
              const room = roomSeed.find((item) => item.id === request.roomId);
              return (
                <TableRow key={request.id} hover>
                  <TableCell>#{request.id}</TableCell>
                  <TableCell>{student ? `${student.firstName} ${student.lastName}` : request.studentId}</TableCell>
                  <TableCell>{room?.roomNumber || request.roomId}</TableCell>
                  <TableCell>{request.category}</TableCell>
                  <TableCell><Chip size="small" label={request.priority} color={request.priority === 'urgent' ? 'error' : request.priority === 'high' ? 'warning' : 'default'} /></TableCell>
                  <TableCell><Chip size="small" label={request.status.replace('_', ' ')} color={statusColor(request.status) as any} /></TableCell>
                  <TableCell align="right">
                    <Stack direction="row" spacing={1} justifyContent="flex-end">
                      <Button size="small" onClick={() => setSelectedRequest(request)}>View</Button>
                      <Button size="small" onClick={() => updateStatus(request.id, 'in_progress')}>Assign</Button>
                      <Button size="small" color="success" onClick={() => updateStatus(request.id, 'completed')}>Resolve</Button>
                    </Stack>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>New Maintenance Request</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <Stack spacing={2}>
            <FormControl fullWidth>
              <InputLabel>Student</InputLabel>
              <Select value={form.studentId} label="Student" onChange={(e) => setForm((current) => ({ ...current, studentId: e.target.value }))}>
                {studentSeed.map((student) => (
                  <MenuItem key={student.id} value={student.id}>{student.firstName} {student.lastName}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>Room</InputLabel>
              <Select value={form.roomId} label="Room" onChange={(e) => setForm((current) => ({ ...current, roomId: e.target.value }))}>
                {roomSeed.map((room) => (
                  <MenuItem key={room.id} value={room.id}>{room.roomNumber}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>Category</InputLabel>
              <Select value={form.category} label="Category" onChange={(e) => setForm((current) => ({ ...current, category: e.target.value as MaintenanceRequest['category'] }))}>
                <MenuItem value="plumbing">Plumbing</MenuItem>
                <MenuItem value="electrical">Electrical</MenuItem>
                <MenuItem value="furniture">Furniture</MenuItem>
                <MenuItem value="cleaning">Cleaning</MenuItem>
                <MenuItem value="other">Other</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>Priority</InputLabel>
              <Select value={form.priority} label="Priority" onChange={(e) => setForm((current) => ({ ...current, priority: e.target.value as MaintenanceRequest['priority'] }))}>
                <MenuItem value="low">Low</MenuItem>
                <MenuItem value="medium">Medium</MenuItem>
                <MenuItem value="high">High</MenuItem>
                <MenuItem value="urgent">Urgent</MenuItem>
              </Select>
            </FormControl>
            <TextField label="Description" multiline minRows={4} fullWidth value={form.description} onChange={(e) => setForm((current) => ({ ...current, description: e.target.value }))} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={saveRequest}>Save Request</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(selectedRequest)} onClose={() => setSelectedRequest(null)} fullWidth maxWidth="sm">
        <DialogTitle>Maintenance Details</DialogTitle>
        <DialogContent dividers>
          {selectedRequest && (
            <Stack spacing={1.5}>
              <Typography><strong>Description:</strong> {selectedRequest.description}</Typography>
              <Typography><strong>Assigned to:</strong> {selectedRequest.assignedTo || '-'}</Typography>
              <Typography><strong>Submitted:</strong> {selectedRequest.submittedDate}</Typography>
              <Typography><strong>Resolved:</strong> {selectedRequest.resolvedDate || '-'}</Typography>
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelectedRequest(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </ModuleShell>
    </RequirePermission>
  );
};

export default Maintenance;
