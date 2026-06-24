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
import { Add, Notifications, Send, Visibility, ToggleOn, ToggleOff } from '@mui/icons-material';
import { Announcement } from '../types';
import { armsStore } from '../data/armsStore';
import { usePermission } from '../hooks/usePermission';

const audienceLabels: Record<Announcement['targetAudience'], string> = {
  all: 'All Users',
  student: 'Students',
  floor_leader: 'Floor Leaders',
  monitor: 'Monitors',
  sickbay_staff: 'Sickbay Staff',
  maintenance_staff: 'Maintenance Staff',
  finance_officer: 'Finance Officer',
  admin: 'Admin',
};

const Announcements: React.FC = () => {
  const { has } = usePermission();
  const canPublish = has('notifications:manage');
  const [announcements, setAnnouncements] = useState<Announcement[]>(armsStore.getAnnouncements());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);
  const [filterAudience, setFilterAudience] = useState<'all' | Announcement['targetAudience']>('all');
  const [form, setForm] = useState({
    title: '',
    content: '',
    type: 'general' as Announcement['type'],
    targetAudience: 'all' as Announcement['targetAudience'],
  });

  const filteredAnnouncements = useMemo(
    () => announcements.filter((item) => filterAudience === 'all' || item.targetAudience === filterAudience),
    [announcements, filterAudience]
  );

  const handleOpen = () => {
    setSelectedAnnouncement(null);
    setForm({ title: '', content: '', type: 'general', targetAudience: 'all' });
    setDialogOpen(true);
  };

  const handleEdit = (announcement: Announcement) => {
    setSelectedAnnouncement(announcement);
    setForm({
      title: announcement.title,
      content: announcement.content,
      type: announcement.type,
      targetAudience: announcement.targetAudience,
    });
    setDialogOpen(true);
  };

  const handleSave = () => {
    const payload: Announcement = {
      id: selectedAnnouncement?.id ?? `n-${Date.now()}`,
      title: form.title,
      content: form.content,
      type: form.type,
      targetAudience: form.targetAudience,
      postedBy: 'Student Life Department',
      postedDate: new Date().toISOString().slice(0, 10),
      isActive: true,
      expiryDate: selectedAnnouncement?.expiryDate,
    };

    const next = selectedAnnouncement
      ? announcements.map((item) => (item.id === selectedAnnouncement.id ? payload : item))
      : [payload, ...announcements];
    setAnnouncements(next);
    armsStore.setAnnouncements(next);
    setDialogOpen(false);
  };

  const toggleActive = (id: string) => {
    const next = announcements.map((item) => (item.id === id ? { ...item, isActive: !item.isActive } : item));
    setAnnouncements(next);
    armsStore.setAnnouncements(next);
  };

  const stats = {
    total: announcements.length,
    active: announcements.filter((item) => item.isActive).length,
    urgent: announcements.filter((item) => item.type === 'urgent').length,
  };

  return (
    <ModuleShell title="Announcements" subtitle="Publish residence notices and policy updates." breadcrumbs={[{ label: 'Dashboard', path: '/dashboard' }, { label: 'Announcements' }]}>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card><CardContent><Typography variant="h6">{stats.total}</Typography><Typography variant="body2" color="text.secondary">Total</Typography></CardContent></Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card><CardContent><Typography variant="h6" color="success.main">{stats.active}</Typography><Typography variant="body2" color="text.secondary">Active</Typography></CardContent></Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card><CardContent><Typography variant="h6" color="error.main">{stats.urgent}</Typography><Typography variant="body2" color="text.secondary">Urgent</Typography></CardContent></Card>
        </Grid>
      </Grid>

      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
          <Notifications color="primary" />
          <Typography fontWeight={600}>Target audience</Typography>
          <FormControl size="small" sx={{ minWidth: 220 }}>
            <InputLabel>Audience</InputLabel>
            <Select value={filterAudience} label="Audience" onChange={(e) => setFilterAudience(e.target.value as typeof filterAudience)}>
              <MenuItem value="all">All audiences</MenuItem>
              {Object.entries(audienceLabels).map(([key, label]) => (
                <MenuItem key={key} value={key}>{label}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </CardContent>
      </Card>

      <TableContainer component={Paper} variant="outlined">
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Title</TableCell>
              <TableCell>Audience</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Posted</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredAnnouncements.map((item) => (
              <TableRow key={item.id} hover>
                <TableCell>
                  <Typography fontWeight={600}>{item.title}</Typography>
                  <Typography variant="body2" color="text.secondary">{item.content}</Typography>
                </TableCell>
                <TableCell>{audienceLabels[item.targetAudience]}</TableCell>
                <TableCell><Chip size="small" label={item.type} color={item.type === 'urgent' ? 'error' : item.type === 'maintenance' ? 'warning' : 'primary'} /></TableCell>
                <TableCell><Chip size="small" label={item.isActive ? 'Active' : 'Inactive'} color={item.isActive ? 'success' : 'default'} /></TableCell>
                <TableCell>{item.postedDate}</TableCell>
                <TableCell align="right">
                  <Stack direction="row" spacing={1} justifyContent="flex-end">
                    <Button size="small" startIcon={<Visibility />} onClick={() => setSelectedAnnouncement(item)}>View</Button>
                    <Button size="small" startIcon={item.isActive ? <ToggleOff /> : <ToggleOn />} onClick={() => toggleActive(item.id)}>
                      {item.isActive ? 'Disable' : 'Enable'}
                    </Button>
                    <Button size="small" onClick={() => handleEdit(item)}>Edit</Button>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{selectedAnnouncement ? 'Edit Announcement' : 'Create Announcement'}</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <Stack spacing={2}>
            <TextField label="Title" fullWidth value={form.title} onChange={(e) => setForm((current) => ({ ...current, title: e.target.value }))} />
            <TextField label="Content" multiline minRows={4} fullWidth value={form.content} onChange={(e) => setForm((current) => ({ ...current, content: e.target.value }))} />
            <FormControl fullWidth>
              <InputLabel>Type</InputLabel>
              <Select value={form.type} label="Type" onChange={(e) => setForm((current) => ({ ...current, type: e.target.value as Announcement['type'] }))}>
                <MenuItem value="general">General</MenuItem>
                <MenuItem value="urgent">Urgent</MenuItem>
                <MenuItem value="maintenance">Maintenance</MenuItem>
                <MenuItem value="policy">Policy</MenuItem>
                <MenuItem value="event">Event</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>Audience</InputLabel>
              <Select value={form.targetAudience} label="Audience" onChange={(e) => setForm((current) => ({ ...current, targetAudience: e.target.value as Announcement['targetAudience'] }))}>
                {Object.entries(audienceLabels).map(([key, label]) => (
                  <MenuItem key={key} value={key}>{label}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" startIcon={<Send />} onClick={handleSave}>Send</Button>
        </DialogActions>
      </Dialog>
    </ModuleShell>
  );
};

export default Announcements;
