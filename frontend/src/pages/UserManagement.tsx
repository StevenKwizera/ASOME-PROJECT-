import React, { useMemo, useState } from 'react';
import {
  Box, Card, CardContent, Grid, Button, TextField, Table, TableBody, TableCell, TableHead, TableRow,
  Chip, FormControl, InputLabel, Select, MenuItem, Dialog, DialogTitle, DialogContent, DialogActions, Alert, Tabs, Tab,
} from '@mui/material';
import { Add, Edit, Delete, RestartAlt } from '@mui/icons-material';
import PageHeader from '../components/Common/PageHeader';
import RequirePermission from '../components/auth/RequirePermission';
import { useAuth } from '../contexts/AuthContext';
import { User, UserRole } from '../types';
import { loadLoginActivity } from '../utils/audit';
import { DEMO_PASSWORD } from '../data/demoUsers';

const ROLES: UserRole[] = ['admin', 'student', 'floor_leader', 'monitor', 'sickbay_staff', 'maintenance_staff', 'finance_officer'];

const UserManagement: React.FC = () => {
  const { users, saveUser, deleteUser, resetUsers } = useAuth();
  const [tab, setTab] = useState(0);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<User | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ email: '', firstName: '', lastName: '', role: 'student' as UserRole, status: 'active' as const });
  const [msg, setMsg] = useState<string | null>(null);

  const filtered = useMemo(() => users.filter((u) => `${u.firstName} ${u.lastName} ${u.email}`.toLowerCase().includes(search.toLowerCase())), [users, search]);
  const loginLogs = loadLoginActivity().slice(0, 20);

  const openEdit = (u?: User) => {
    if (u) {
      setSelected(u);
      setForm({ email: u.email, firstName: u.firstName, lastName: u.lastName, role: u.role, status: (u.status ?? 'active') as 'active' });
    } else {
      setSelected(null);
      setForm({ email: '', firstName: '', lastName: '', role: 'student', status: 'active' });
    }
    setOpen(true);
  };

  const handleSave = () => {
    const id = selected?.id ?? `user-${Date.now()}`;
    saveUser({
      id,
      username: form.email,
      email: form.email,
      firstName: form.firstName,
      lastName: form.lastName,
      role: form.role,
      status: form.status,
      canLogin: selected?.canLogin ?? false,
    });
    setMsg(selected ? 'User updated' : 'User created (enable login in row actions)');
    setOpen(false);
  };

  const toggleStatus = (u: User) => {
    const next = u.status === 'suspended' ? 'active' : 'suspended';
    saveUser({ ...u, status: next });
    setMsg(`User ${next === 'suspended' ? 'suspended' : 'activated'}`);
  };

  return (
    <RequirePermission permission="users:manage">
      <Box>
        <PageHeader title="User management" subtitle="Create accounts, assign roles, and monitor activity" breadcrumbs={[{ label: 'Home', path: '/dashboard' }, { label: 'Users' }]} actions={<Button variant="contained" startIcon={<Add />} onClick={() => openEdit()}>New user</Button>} />
        {msg && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setMsg(null)}>{msg}</Alert>}
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}><Tab label="User list" /><Tab label="Activity logs" /></Tabs>
        {tab === 0 && (
          <Card>
            <CardContent>
              <TextField size="small" placeholder="Search users..." value={search} onChange={(e) => setSearch(e.target.value)} sx={{ mb: 2, minWidth: 280 }} />
              <Table size="small">
                <TableHead><TableRow><TableCell>Name</TableCell><TableCell>Email</TableCell><TableCell>Role</TableCell><TableCell>Status</TableCell><TableCell>Login</TableCell><TableCell align="right">Actions</TableCell></TableRow></TableHead>
                <TableBody>
                  {filtered.map((u) => (
                    <TableRow key={u.id} hover>
                      <TableCell>{u.firstName} {u.lastName}</TableCell>
                      <TableCell>{u.email}</TableCell>
                      <TableCell><Chip label={u.role.replace(/_/g, ' ')} size="small" /></TableCell>
                      <TableCell><Chip label={u.status ?? 'active'} color={u.status === 'suspended' ? 'error' : 'success'} size="small" /></TableCell>
                      <TableCell>{u.canLogin ? 'Enabled' : 'Disabled'}</TableCell>
                      <TableCell align="right">
                        <Button size="small" startIcon={<Edit />} onClick={() => openEdit(u)}>Edit</Button>
                        <Button size="small" onClick={() => toggleStatus(u)}>{u.status === 'suspended' ? 'Activate' : 'Suspend'}</Button>
                        <Button size="small" onClick={() => saveUser({ ...u, canLogin: !u.canLogin })}>{u.canLogin ? 'Disable login' : 'Enable login'}</Button>
                        {!u.id.startsWith('user-admin') && <Button size="small" color="error" startIcon={<Delete />} onClick={() => deleteUser(u.id)}>Delete</Button>}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <Button startIcon={<RestartAlt />} sx={{ mt: 2 }} onClick={() => { resetUsers(); setMsg('Users reset to defaults'); }}>Reset demo users</Button>
              <Alert severity="info" sx={{ mt: 2 }}>Default password for enabled accounts: <strong>{DEMO_PASSWORD}</strong></Alert>
            </CardContent>
          </Card>
        )}
        {tab === 1 && (
          <Card><CardContent>
            <Table size="small"><TableHead><TableRow><TableCell>Email</TableCell><TableCell>Success</TableCell><TableCell>Time</TableCell></TableRow></TableHead>
              <TableBody>{loginLogs.map((l) => <TableRow key={l.id}><TableCell>{l.email}</TableCell><TableCell>{l.success ? 'Yes' : 'No'}</TableCell><TableCell>{new Date(l.timestamp).toLocaleString()}</TableCell></TableRow>)}</TableBody>
            </Table>
          </CardContent></Card>
        )}
        <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>{selected ? 'Edit user' : 'Create user'}</DialogTitle>
          <DialogContent><Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid size={{ xs: 12 }}><TextField fullWidth label="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Grid>
            <Grid size={{ xs: 6 }}><TextField fullWidth label="First name" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} /></Grid>
            <Grid size={{ xs: 6 }}><TextField fullWidth label="Last name" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} /></Grid>
            <Grid size={{ xs: 12 }}><FormControl fullWidth><InputLabel>Role</InputLabel><Select label="Role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })}>{ROLES.map((r) => <MenuItem key={r} value={r}>{r}</MenuItem>)}</Select></FormControl></Grid>
          </Grid></DialogContent>
          <DialogActions><Button onClick={() => setOpen(false)}>Cancel</Button><Button variant="contained" onClick={handleSave}>Save</Button></DialogActions>
        </Dialog>
      </Box>
    </RequirePermission>
  );
};

export default UserManagement;
