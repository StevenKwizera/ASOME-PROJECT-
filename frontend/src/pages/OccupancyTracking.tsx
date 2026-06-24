import React, { useMemo } from 'react';
import { Box, Card, CardContent, Grid, Typography } from '@mui/material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import PageHeader from '../components/Common/PageHeader';
import RequirePermission from '../components/auth/RequirePermission';
import { armsStore } from '../data/armsStore';
import { downloadCsv, downloadHtmlAsPdf, tableToHtml } from '../utils/export';

const OccupancyTracking: React.FC = () => {
  const rooms = armsStore.getRooms();
  const residences = armsStore.getResidences();

  const stats = useMemo(() => {
    const cap = rooms.reduce((s, r) => s + r.capacity, 0);
    const occ = rooms.reduce((s, r) => s + r.currentOccupancy, 0);
    const vacant = rooms.filter((r) => r.status === 'available').length;
    return { cap, occ, rate: cap ? Math.round((occ / cap) * 100) : 0, vacant };
  }, [rooms]);

  const byBlock = residences.map((res) => {
    const blockRooms = rooms.filter((r) => r.residenceId === res.id);
    const cap = blockRooms.reduce((s, r) => s + r.capacity, 0);
    const occ = blockRooms.reduce((s, r) => s + r.currentOccupancy, 0);
    return { name: res.code, occupied: occ, capacity: cap, vacant: cap - occ };
  });

  const trend = ['Jan', 'Feb', 'Mar', 'Apr'].map((m, i) => ({ month: m, rate: 82 + i * 3 }));

  const exportReport = () => {
    const headers = ['Block', 'Occupied', 'Capacity', 'Vacant'];
    const rows = byBlock.map((b) => [b.name, String(b.occupied), String(b.capacity), String(b.vacant)]);
    downloadCsv('occupancy-report', headers, rows);
    downloadHtmlAsPdf('occupancy-report.html', 'Occupancy Report', tableToHtml(headers, rows));
  };

  return (
    <RequirePermission permission="occupancy:view">
      <Box>
        <PageHeader title="Occupancy tracking" subtitle="Real-time vacancy, utilization, and trends" breadcrumbs={[{ label: 'Home', path: '/dashboard' }, { label: 'Occupancy' }]} actions={<Box><button className="MuiButton-root" onClick={exportReport} style={{ padding: '8px 16px', borderRadius: 999, border: '1px solid #0f3f7a', background: '#0f3f7a', color: '#fff', cursor: 'pointer' }}>Export report</button></Box>} />
        <Grid container spacing={2} sx={{ mb: 3 }}>
          {[{ label: 'Occupancy rate', value: `${stats.rate}%` }, { label: 'Total capacity', value: stats.cap }, { label: 'Occupied beds', value: stats.occ }, { label: 'Vacant rooms', value: stats.vacant }].map((s) => (
            <Grid size={{ xs: 6, md: 3 }} key={s.label}><Card><CardContent><Typography variant="caption" color="text.secondary">{s.label}</Typography><Typography variant="h5" fontWeight={700}>{s.value}</Typography></CardContent></Card></Grid>
          ))}
        </Grid>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 7 }}><Card><CardContent sx={{ height: 320 }}><Typography fontWeight={600} mb={2}>By residence block</Typography><ResponsiveContainer width="100%" height="90%"><BarChart data={byBlock}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis /><Tooltip /><Bar dataKey="occupied" fill="#0f3f7a" name="Occupied" /><Bar dataKey="vacant" fill="#94a3b8" name="Vacant" /></BarChart></ResponsiveContainer></CardContent></Card></Grid>
          <Grid size={{ xs: 12, md: 5 }}><Card><CardContent sx={{ height: 320 }}><Typography fontWeight={600} mb={2}>Occupancy trend</Typography><ResponsiveContainer width="100%" height="90%"><LineChart data={trend}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="month" /><YAxis domain={[70, 100]} /><Tooltip /><Line type="monotone" dataKey="rate" stroke="#2f6bd8" strokeWidth={2} name="Rate %" /></LineChart></ResponsiveContainer></CardContent></Card></Grid>
        </Grid>
      </Box>
    </RequirePermission>
  );
};

export default OccupancyTracking;
