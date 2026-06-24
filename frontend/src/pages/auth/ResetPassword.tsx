import React, { useState } from 'react';
import { TextField, Button, Typography, Alert, Stack, Paper } from '@mui/material';
import { LockOutlined } from '@mui/icons-material';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import AuthLayout from '../../components/auth/AuthLayout';

const ResetPassword: React.FC = () => {
  const [params] = useSearchParams();
  const { resetPassword } = useAuth();
  const [token, setToken] = useState(params.get('token') ?? '');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      setError('Passwords do not match');
      return;
    }
    try {
      await resetPassword(token, password);
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Reset failed');
    }
  };

  return (
    <AuthLayout title="Reset password" subtitle="Choose a strong password for your ARMS account.">
      <Paper elevation={0} sx={{ p: { xs: 3, sm: 4 }, borderRadius: 3, border: '1px solid #e4ebf5' }}>
        {done ? (
          <Alert severity="success" variant="outlined">
            Password reset recorded.{' '}
            <Link to="/login" style={{ color: '#0f3f7a', fontWeight: 600 }}>
              Sign in
            </Link>{' '}
            with your credentials.
          </Alert>
        ) : (
          <form onSubmit={handleSubmit}>
            <Stack spacing={2.5}>
              <TextField fullWidth label="Reset token" value={token} onChange={(e) => setToken(e.target.value)} required />
              <TextField fullWidth type="password" label="New password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              <TextField fullWidth type="password" label="Confirm password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
              {error && <Alert severity="error" variant="outlined">{error}</Alert>}
              <Button type="submit" variant="contained" size="large" startIcon={<LockOutlined />}>
                Update password
              </Button>
            </Stack>
          </form>
        )}
      </Paper>
    </AuthLayout>
  );
};

export default ResetPassword;
