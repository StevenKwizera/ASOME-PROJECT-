import React, { useState } from 'react';
import { TextField, Button, Typography, Alert, Stack, Paper } from '@mui/material';
import { ShieldOutlined } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { MFA_CODE_DEMO } from '../../data/demoUsers';
import AuthLayout from '../../components/auth/AuthLayout';

const MfaVerify: React.FC = () => {
  const { verifyMfa, mfaRequired, error, clearError } = useAuth();
  const navigate = useNavigate();
  const [code, setCode] = useState('');

  if (!mfaRequired) {
    navigate('/login', { replace: true });
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await verifyMfa(code);
    navigate('/dashboard', { replace: true });
  };

  return (
    <AuthLayout
      title="Verify your identity"
      subtitle="Enter the 6-digit verification code from your authenticator app."
    >
      <Paper elevation={0} sx={{ p: { xs: 3, sm: 4 }, borderRadius: 3, border: '1px solid #e4ebf5' }}>
        <Alert severity="info" variant="outlined" sx={{ mb: 3 }}>
          Demo code: <strong>{MFA_CODE_DEMO}</strong>
        </Alert>
        <form onSubmit={handleSubmit}>
          <Stack spacing={2.5}>
            <TextField
              fullWidth
              label="Verification code"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                clearError();
              }}
              inputProps={{ maxLength: 6, inputMode: 'numeric' }}
              required
            />
            {error && <Alert severity="error" variant="outlined">{error}</Alert>}
            <Button type="submit" variant="contained" size="large" startIcon={<ShieldOutlined />}>
              Verify and continue
            </Button>
          </Stack>
        </form>
      </Paper>
    </AuthLayout>
  );
};

export default MfaVerify;
