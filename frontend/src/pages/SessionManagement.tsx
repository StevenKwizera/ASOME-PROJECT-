import React from 'react';
import { Box, Card, CardContent, Table, TableBody, TableCell, TableHead, TableRow, Button, Chip, Alert, Typography } from '@mui/material';
import PageHeader from '../components/Common/PageHeader';
import { useAuth } from '../contexts/AuthContext';
import RequirePermission from '../components/auth/RequirePermission';

const SessionManagement: React.FC = () => {
  const { sessions, revokeSession, extendSession, sessionExpiresAt } = useAuth();
  const minsLeft = sessionExpiresAt ? Math.max(0, Math.round((sessionExpiresAt - Date.now()) / 60000)) : 0;

  return (
    <RequirePermission permission="sessions:manage">
      <Box>
        <PageHeader title="Session management" subtitle="Monitor active sessions and timeout policy" breadcrumbs={[{ label: 'Home', path: '/dashboard' }, { label: 'Sessions' }]} actions={<Button variant="contained" onClick={extendSession}>Extend session</Button>} />
        <Alert severity="info" sx={{ mb: 3 }}>Session timeout: 30 minutes. Time remaining: <strong>{minsLeft} min</strong></Alert>
        <Card>
          <CardContent>
            <Table>
              <TableHead><TableRow><TableCell>Device</TableCell><TableCell>Location</TableCell><TableCell>Last active</TableCell><TableCell>Status</TableCell><TableCell /></TableRow></TableHead>
              <TableBody>
                {sessions.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell>{s.device}</TableCell>
                    <TableCell>{s.location}</TableCell>
                    <TableCell>{new Date(s.lastActive).toLocaleString()}</TableCell>
                    <TableCell>{s.current ? <Chip label="Current" color="primary" size="small" /> : <Chip label="Other" size="small" />}</TableCell>
                    <TableCell><Button size="small" color="error" onClick={() => revokeSession(s.id)}>Revoke</Button></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 2 }}>Login activity is available under Security & Audit.</Typography>
          </CardContent>
        </Card>
      </Box>
    </RequirePermission>
  );
};

export default SessionManagement;
