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
import { Add, CheckCircle, Close, OpenInNew } from '@mui/icons-material';
import { studentSeed } from '../data/adminMockData';
import { PermissionRequest, PolicyViolation } from '../types';
import { armsStore } from '../data/armsStore';
import RequirePermission from '../components/auth/RequirePermission';
import { usePermission } from '../hooks/usePermission';
import { Tabs, Tab } from '@mui/material';

const statusColor = (status: PermissionRequest['status']) => (status === 'approved' ? 'success' : status === 'pending' ? 'warning' : 'error');

const Permissions: React.FC = () => {
  const { has } = usePermission();
  const canApprove = has('permissions:approve');
  const canSubmit = has('permissions:submit');
  const [tab, setTab] = useState(0);
  const [requests, setRequests] = useState<PermissionRequest[]>(armsStore.getPermissions());
  const [violations, setViolations] = useState<PolicyViolation[]>(armsStore.getViolations());
  const [statusFilter, setStatusFilter] = useState<'all' | PermissionRequest['status']>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | PermissionRequest['type']>('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<PermissionRequest | null>(null);
  const [form, setForm] = useState({
    studentId: studentSeed[0].id,
    type: 'leave' as PermissionRequest['type'],
    startDate: '',
    endDate: '',
    reason: '',
  });

  const filtered = useMemo(
    () =>
      requests.filter((request) => {
        const matchesStatus = statusFilter === 'all' || request.status === statusFilter;
        const matchesType = typeFilter === 'all' || request.type === typeFilter;
        return matchesStatus && matchesType;
      }),
    [requests, statusFilter, typeFilter]
  );

  const saveRequest = () => {
    const payload: PermissionRequest = {
      id: `p-${Date.now()}`,
      studentId: form.studentId,
      type: form.type,
      startDate: form.startDate,
      endDate: form.endDate,
      reason: form.reason,
      status: 'pending',
    };
    const next = [payload, ...requests];
    setRequests(next);
    armsStore.setPermissions(next);
    setDialogOpen(false);
  };

  const changeStatus = (id: string, status: PermissionRequest['status']) => {
    const next = requests.map((item) => (item.id === id ? { ...item, status, approvedBy: status === 'approved' ? 'Student Life Department' : item.approvedBy, approvedDate: new Date().toISOString(), rejectionReason: status === 'rejected' ? 'Declined by approver' : item.rejectionReason } : item));
    setRequests(next);
    armsStore.setPermissions(next);
  };

  const stats = {
    total: requests.length,
    pending: requests.filter((item) => item.status === 'pending').length,
    approved: requests.filter((item) => item.status === 'approved').length,
    rejected: requests.filter((item) => item.status === 'rejected').length,
  };

  return (
    <RequirePermission anyOf={['permissions:approve', 'permissions:submit']}>
<ModuleShell title="Permissions & Leave" subtitle="Submit and approve leave, movement, and overnight requests." breadcrumbs={[{ label: 'Dashboard', path: '/dashboard' }, { label: 'Permissions & Leave' }]}>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}><Card><CardContent><Typography variant="h5">{stats.total}</Typography><Typography variant="body2" color="text.secondary">Total Requests</Typography></CardContent></Card></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}><Card><CardContent><Typography variant="h5" color="warning.main">{stats.pending}</Typography><Typography variant="body2" color="text.secondary">Pending</Typography></CardContent></Card></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}><Card><CardContent><Typography variant="h5" color="success.main">{stats.approved}</Typography><Typography variant="body2" color="text.secondary">Approved</Typography></CardContent></Card></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}><Card><CardContent><Typography variant="h5" color="error.main">{stats.rejected}</Typography><Typography variant="body2" color="text.secondary">Rejected</Typography></CardContent></Card></Grid>
      </Grid>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
            <FormControl sx={{ minWidth: 180 }}>
              <InputLabel>Status</InputLabel>
              <Select value={statusFilter} label="Status" onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}>
                <MenuItem value="all">All statuses</MenuItem>
                <MenuItem value="pending">Pending</MenuItem>
                <MenuItem value="approved">Approved</MenuItem>
                <MenuItem value="rejected">Rejected</MenuItem>
              </Select>
            </FormControl>
            <FormControl sx={{ minWidth: 180 }}>
              <InputLabel>Type</InputLabel>
              <Select value={typeFilter} label="Type" onChange={(e) => setTypeFilter(e.target.value as typeof typeFilter)}>
                <MenuItem value="all">All types</MenuItem>
                <MenuItem value="leave">Leave</MenuItem>
                <MenuItem value="movement">Movement</MenuItem>
                <MenuItem value="late_entry">Late Entry</MenuItem>
                <MenuItem value="overnight">Overnight</MenuItem>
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
              <TableCell>Type</TableCell>
              <TableCell>Period</TableCell>
              <TableCell>Reason</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.map((request) => {
              const student = studentSeed.find((item) => item.id === request.studentId);
              return (
                <TableRow key={request.id} hover>
                  <TableCell>{student ? `${student.firstName} ${student.lastName}` : request.studentId}</TableCell>
                  <TableCell>{request.type.replace('_', ' ')}</TableCell>
                  <TableCell>{request.startDate} - {request.endDate}</TableCell>
                  <TableCell>{request.reason}</TableCell>
                  <TableCell><Chip size="small" label={request.status} color={statusColor(request.status) as any} /></TableCell>
                  <TableCell align="right">
                    <Stack direction="row" spacing={1} justifyContent="flex-end">
                      <Button size="small" startIcon={<OpenInNew />} onClick={() => setSelectedRequest(request)}>View</Button>
                      {request.status === 'pending' && canApprove && (
                        <>
                          <Button size="small" startIcon={<CheckCircle />} color="success" onClick={() => changeStatus(request.id, 'approved')}>Approve</Button>
                          <Button size="small" startIcon={<Close />} color="error" onClick={() => changeStatus(request.id, 'rejected')}>Reject</Button>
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

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>New Permission Request</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <Stack spacing={2}>
            <FormControl fullWidth>
              <InputLabel>Student</InputLabel>
              <Select value={form.studentId} label="Student" onChange={(e) => setForm((current) => ({ ...current, studentId: e.target.value }))}>
                {studentSeed.map((student) => <MenuItem key={student.id} value={student.id}>{student.firstName} {student.lastName}</MenuItem>)}
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>Type</InputLabel>
              <Select value={form.type} label="Type" onChange={(e) => setForm((current) => ({ ...current, type: e.target.value as PermissionRequest['type'] }))}>
                <MenuItem value="leave">Leave</MenuItem>
                <MenuItem value="movement">Movement</MenuItem>
                <MenuItem value="late_entry">Late Entry</MenuItem>
                <MenuItem value="overnight">Overnight</MenuItem>
              </Select>
            </FormControl>
            <TextField type="date" label="Start Date" InputLabelProps={{ shrink: true }} fullWidth value={form.startDate} onChange={(e) => setForm((current) => ({ ...current, startDate: e.target.value }))} />
            <TextField type="date" label="End Date" InputLabelProps={{ shrink: true }} fullWidth value={form.endDate} onChange={(e) => setForm((current) => ({ ...current, endDate: e.target.value }))} />
            <TextField label="Reason" multiline minRows={4} fullWidth value={form.reason} onChange={(e) => setForm((current) => ({ ...current, reason: e.target.value }))} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={saveRequest}>Save</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(selectedRequest)} onClose={() => setSelectedRequest(null)} fullWidth maxWidth="sm">
        <DialogTitle>Permission Details</DialogTitle>
        <DialogContent dividers>
          {selectedRequest && (
            <Stack spacing={1.5}>
              <Typography><strong>Reason:</strong> {selectedRequest.reason}</Typography>
              <Typography><strong>Status:</strong> {selectedRequest.status}</Typography>
              <Typography><strong>Approved by:</strong> {selectedRequest.approvedBy || '-'}</Typography>
              <Typography><strong>Approved date:</strong> {selectedRequest.approvedDate || '-'}</Typography>
              <Typography><strong>Rejection reason:</strong> {selectedRequest.rejectionReason || '-'}</Typography>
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

export default Permissions;
