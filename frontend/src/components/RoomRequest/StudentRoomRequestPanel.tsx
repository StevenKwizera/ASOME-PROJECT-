import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Chip,
  Stack,
} from '@mui/material';
import { MeetingRoom, Send } from '@mui/icons-material';
import { armsStore } from '../../data/armsStore';
import { submitStudentRoomRequest } from '../../services/roomRequestService';
import { Student } from '../../types';

const StudentRoomRequestPanel: React.FC<{ student: Student }> = ({ student }) => {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [residenceId, setResidenceId] = useState(armsStore.getResidences()[0]?.id ?? '');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const myApps = armsStore.getRoomApplications().filter((a) => a.studentId === student.studentId);
  const pending = myApps.find((a) => a.status === 'pending');

  const handleSubmit = async () => {
    setError(null);
    if (!reason.trim()) {
      setError('Please explain why you need this room.');
      return;
    }
    setLoading(true);
    try {
      await submitStudentRoomRequest(student, residenceId, reason.trim());
      setMessage('Room request submitted. A Residence Monitor or Administrator will review it.');
      setOpen(false);
      setReason('');
    } catch {
      setError('Failed to submit request. Ensure the API server is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card sx={{ border: '1px solid #e4ebf5', mb: 3 }}>
      <CardContent>
        <Stack direction="row" alignItems="center" spacing={1} mb={1}>
          <MeetingRoom color="primary" />
          <Typography variant="h6" fontWeight={800}>
            Room request
          </Typography>
        </Stack>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Submit a room application. It goes to the <strong>Residence Monitor</strong> or <strong>Administrator</strong> for
          approval and assignment. Floor leaders cannot approve room allocations.
        </Typography>

        {message && (
          <Alert severity="success" sx={{ mb: 2 }} onClose={() => setMessage(null)}>
            {message}
          </Alert>
        )}
        {pending && (
          <Alert severity="info" sx={{ mb: 2 }}>
            Pending request submitted {new Date(pending.requestedAt).toLocaleString()}. Status:{' '}
            <Chip label={pending.status} size="small" color="warning" sx={{ ml: 0.5 }} />
          </Alert>
        )}

        {myApps.length > 0 && (
          <Stack spacing={1} sx={{ mb: 2 }}>
            {myApps.slice(0, 3).map((app) => (
              <Chip
                key={app.id}
                label={`${new Date(app.requestedAt).toLocaleDateString()} — ${app.status}`}
                color={app.status === 'assigned' ? 'success' : app.status === 'rejected' ? 'error' : 'default'}
                variant="outlined"
              />
            ))}
          </Stack>
        )}

        <Button variant="contained" startIcon={<Send />} onClick={() => setOpen(true)} disabled={!!pending}>
          {pending ? 'Request pending review' : 'Request a room'}
        </Button>

        <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Request a room</DialogTitle>
          <DialogContent>
            <FormControl fullWidth sx={{ mt: 2, mb: 2 }}>
              <InputLabel>Preferred residence</InputLabel>
              <Select value={residenceId} label="Preferred residence" onChange={(e) => setResidenceId(e.target.value)}>
                {armsStore.getResidences().map((r) => (
                  <MenuItem key={r.id} value={r.id}>
                    {r.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              fullWidth
              multiline
              rows={4}
              label="Reason for request"
              placeholder="e.g. New admission, room transfer, medical need..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
            {error && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {error}
              </Alert>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button variant="contained" onClick={handleSubmit} disabled={loading}>
              {loading ? 'Submitting...' : 'Submit request'}
            </Button>
          </DialogActions>
        </Dialog>
      </CardContent>
    </Card>
  );
};

export default StudentRoomRequestPanel;
