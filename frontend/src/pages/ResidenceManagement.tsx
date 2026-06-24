import React, { useState } from 'react';
import { Box, Card, CardContent, Grid, Tabs, Tab, Table, TableBody, TableCell, TableHead, TableRow, Chip, TextField, Button, Dialog, DialogTitle, DialogContent, DialogActions, Typography } from '@mui/material';
import PageHeader from '../components/Common/PageHeader';
import RequirePermission from '../components/auth/RequirePermission';
import { armsStore } from '../data/armsStore';
import { Residence, Floor, Room } from '../types';
import { logAudit } from '../utils/audit';
import { useAuth } from '../contexts/AuthContext';

const ResidenceManagement: React.FC = () => {
  const { user } = useAuth();
  const [tab, setTab] = useState(0);
  const [residences, setResidences] = useState<Residence[]>(armsStore.getResidences());
  const [floors, setFloors] = useState<Floor[]>(armsStore.getFloors());
  const [rooms] = useState<Room[]>(armsStore.getRooms().slice(0, 24));
  const [editRes, setEditRes] = useState<Residence | null>(null);
  const [form, setForm] = useState({ name: '', code: '', totalFloors: 6 });

  const saveResidence = () => {
    if (!editRes) return;
    const next = residences.map((r) => (r.id === editRes.id ? { ...r, ...form, totalRooms: r.totalRooms, capacity: r.capacity, currentOccupancy: r.currentOccupancy } : r));
    setResidences(next);
    armsStore.setResidences(next);
    logAudit({ userId: user!.id, userName: `${user!.firstName} ${user!.lastName}`, action: 'UPDATE_RESIDENCE', module: 'Residences', details: form.name, severity: 'info' });
    setEditRes(null);
  };

  return (
    <RequirePermission permission="residences:manage">
      <Box>
        <PageHeader title="Residence & room management" subtitle="Blocks, floors, rooms, capacity and conditions" breadcrumbs={[{ label: 'Home', path: '/dashboard' }, { label: 'Residences' }]} />
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}><Tab label="Residence blocks" /><Tab label="Floors" /><Tab label="Room sample" /></Tabs>
        {tab === 0 && (
          <Grid container spacing={2}>
            {residences.map((r) => (
              <Grid size={{ xs: 12, md: 6 }} key={r.id}>
                <Card><CardContent>
                  <Typography fontWeight={700}>{r.name}</Typography>
                  <Chip label={r.code} size="small" sx={{ mr: 1, mt: 1 }} />
                  <Chip label={`${r.currentOccupancy}/${r.capacity} occupied`} color="primary" size="small" sx={{ mt: 1 }} />
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>{r.totalFloors} floors · {r.totalRooms} rooms</Typography>
                  <Button size="small" sx={{ mt: 2 }} onClick={() => { setEditRes(r); setForm({ name: r.name, code: r.code, totalFloors: r.totalFloors }); }}>Edit block</Button>
                </CardContent></Card>
              </Grid>
            ))}
          </Grid>
        )}
        {tab === 1 && (
          <Card><CardContent><Table size="small"><TableHead><TableRow><TableCell>Block</TableCell><TableCell>Floor</TableCell><TableCell>Capacity</TableCell><TableCell>Occupancy</TableCell></TableRow></TableHead>
            <TableBody>{floors.map((f) => { const res = residences.find((r) => r.id === f.residenceId); return <TableRow key={f.id}><TableCell>{res?.code}</TableCell><TableCell>{f.label}</TableCell><TableCell>{f.capacity}</TableCell><TableCell>{f.currentOccupancy}</TableCell></TableRow>; })}</TableBody></Table></CardContent></Card>
        )}
        {tab === 2 && (
          <Card><CardContent><Table size="small"><TableHead><TableRow><TableCell>Room</TableCell><TableCell>Floor</TableCell><TableCell>Status</TableCell><TableCell>Capacity</TableCell><TableCell>Condition</TableCell></TableRow></TableHead>
            <TableBody>{rooms.map((room) => <TableRow key={room.id}><TableCell>{room.roomNumber}</TableCell><TableCell>{room.floor}</TableCell><TableCell><Chip label={room.status} size="small" /></TableCell><TableCell>{room.currentOccupancy}/{room.capacity}</TableCell><TableCell>{room.condition ?? 'good'}</TableCell></TableRow>)}</TableBody></Table>
            <Button sx={{ mt: 2 }} href="/rooms">Open full room management</Button></CardContent></Card>
        )}
        <Dialog open={!!editRes} onClose={() => setEditRes(null)}><DialogTitle>Edit residence block</DialogTitle><DialogContent>
          <TextField fullWidth label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} sx={{ mt: 1 }} />
          <TextField fullWidth label="Code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} sx={{ mt: 2 }} />
          <TextField fullWidth type="number" label="Floors" value={form.totalFloors} onChange={(e) => setForm({ ...form, totalFloors: Number(e.target.value) })} sx={{ mt: 2 }} />
        </DialogContent><DialogActions><Button onClick={() => setEditRes(null)}>Cancel</Button><Button variant="contained" onClick={saveResidence}>Save</Button></DialogActions></Dialog>
      </Box>
    </RequirePermission>
  );
};

export default ResidenceManagement;
