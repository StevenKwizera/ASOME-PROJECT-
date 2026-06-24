import React, { useState } from 'react';
import { TextField, Button, Typography, Alert, Stack, Paper } from '@mui/material';
import { EmailOutlined, SendOutlined } from '@mui/icons-material';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import AuthLayout from '../../components/auth/AuthLayout';

const ForgotPassword: React.FC = () => {
  const { requestPasswordReset } = useAuth();
  const [email, setEmail] = useState('');
  const [token, setToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const t = await requestPasswordReset(email);
      setToken(t);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed');
    }
  };

  return (
    <AuthLayout title="Forgot password" subtitle="We will send a reset link to your registered email address.">
      <Paper elevation={0} sx={{ p: { xs: 3, sm: 4 }, borderRadius: 3, border: '1px solid #e4ebf5' }}>
        <form onSubmit={handleSubmit}>
          <Stack spacing={2.5}>
            <TextField
              fullWidth
              label="Email address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              InputProps={{ startAdornment: <EmailOutlined sx={{ mr: 1, color: 'action.active' }} /> }}
            />
            {error && <Alert severity="error" variant="outlined">{error}</Alert>}
            {token && (
              <Alert severity="success" variant="outlined">
                Demo reset token: <strong>{token}</strong>. Use it on the reset page within 1 hour.
              </Alert>
            )}
            <Button type="submit" variant="contained" size="large" startIcon={<SendOutlined />}>
              Send reset link
            </Button>
          </Stack>
        </form>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 3, textAlign: 'center' }}>
          <Link to="/login" style={{ color: '#0f3f7a', textDecoration: 'none', fontWeight: 500 }}>
            Back to sign in
          </Link>
        </Typography>
      </Paper>
    </AuthLayout>
  );
};

export default ForgotPassword;
