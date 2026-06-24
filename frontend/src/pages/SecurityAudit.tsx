import React, { useState } from 'react';
import { Box, Card, CardContent, Tabs, Tab, Table, TableBody, TableCell, TableHead, TableRow, Chip, TextField, Grid } from '@mui/material';
import PageHeader from '../components/Common/PageHeader';
import RequirePermission from '../components/auth/RequirePermission';
import { loadAuditLogs, loadLoginActivity } from '../utils/audit';
import { loadRoles, loadPermissions } from '../data/accessControlStore';

const SecurityAudit: React.FC = () => {
  const [tab, setTab] = useState(0);
  const [filter, setFilter] = useState('');
  const audits = loadAuditLogs().filter((a) => a.details.toLowerCase().includes(filter.toLowerCase()) || a.action.toLowerCase().includes(filter.toLowerCase()));
  const logins = loadLoginActivity();
  const roles = loadRoles();
  const permissions = loadPermissions();

  return (
    <RequirePermission permission="audit:view">
      <Box>
        <PageHeader title="Security & audit" subtitle="Audit logs, login monitoring, permissions overview" breadcrumbs={[{ label: 'Home', path: '/dashboard' }, { label: 'Security' }]} />
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}><Tab label="Audit logs" /><Tab label="Login activity" /><Tab label="Permissions" /><Tab label="Security dashboard" /></Tabs>
        <TextField size="small" placeholder="Filter..." value={filter} onChange={(e) => setFilter(e.target.value)} sx={{ mb: 2 }} />
        {tab === 0 && (
          <Card><CardContent><Table size="small"><TableHead><TableRow><TableCell>Time</TableCell><TableCell>User</TableCell><TableCell>Module</TableCell><TableCell>Action</TableCell><TableCell>Details</TableCell><TableCell>Severity</TableCell></TableRow></TableHead>
            <TableBody>{audits.map((a) => <TableRow key={a.id}><TableCell>{new Date(a.timestamp).toLocaleString()}</TableCell><TableCell>{a.userName}</TableCell><TableCell>{a.module}</TableCell><TableCell>{a.action}</TableCell><TableCell>{a.details}</TableCell><TableCell><Chip label={a.severity} size="small" color={a.severity === 'critical' ? 'error' : a.severity === 'warning' ? 'warning' : 'default'} /></TableCell></TableRow>)}</TableBody></Table></CardContent></Card>
        )}
        {tab === 1 && (
          <Card><CardContent><Table size="small"><TableHead><TableRow><TableCell>Time</TableCell><TableCell>Email</TableCell><TableCell>Success</TableCell></TableRow></TableHead>
            <TableBody>{logins.map((l) => <TableRow key={l.id}><TableCell>{new Date(l.timestamp).toLocaleString()}</TableCell><TableCell>{l.email}</TableCell><TableCell>{l.success ? <Chip label="OK" color="success" size="small" /> : <Chip label="Failed" color="error" size="small" />}</TableCell></TableRow>)}</TableBody></Table></CardContent></Card>
        )}
        {tab === 2 && (
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 6 }}><Card><CardContent><Box fontWeight={700} mb={1}>Roles ({roles.length})</Box>{roles.map((r) => <Chip key={r.id} label={`${r.name} (${r.permissions.length})`} sx={{ m: 0.5 }} />)}</CardContent></Card></Grid>
            <Grid size={{ xs: 12, md: 6 }}><Card><CardContent><Box fontWeight={700} mb={1}>Permissions ({permissions.length})</Box>{permissions.map((p) => <Chip key={p.id} label={p.code} variant="outlined" sx={{ m: 0.5 }} size="small" />)}</CardContent></Card></Grid>
          </Grid>
        )}
        {tab === 3 && (
          <Grid container spacing={2}>
            {[{ t: 'Failed logins (24h)', v: logins.filter((l) => !l.success).length }, { t: 'Critical events', v: audits.filter((a) => a.severity === 'critical').length }, { t: 'Active roles', v: roles.length }].map((s) => (
              <Grid size={{ xs: 12, md: 4 }} key={s.t}><Card><CardContent><Box color="text.secondary">{s.t}</Box><Box fontSize="2rem" fontWeight={700}>{s.v}</Box></CardContent></Card></Grid>
            ))}
          </Grid>
        )}
      </Box>
    </RequirePermission>
  );
};

export default SecurityAudit;
