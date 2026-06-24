import React, { useEffect, useState } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  Alert,
  CircularProgress,
  Stack,
  InputAdornment,
  IconButton,
  Collapse,
  Paper,
  Divider,
  FormControlLabel,
  Checkbox,
} from '@mui/material';
import {
  LockOutlined,
  EmailOutlined,
  Visibility,
  VisibilityOff,
  LoginOutlined,
  InfoOutlined,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import AuthLayout from '../components/auth/AuthLayout';

const demoAccounts = [
  { role: 'Administrator', email: 'herveh@asome.health' },
  { role: 'Student', email: 'princen@asome.health' },
  { role: 'Floor Leader', email: 'felis@asome.health' },
  { role: 'Monitor', email: 'florance@asome.health' },
  { role: 'Sickbay', email: 'nurse@asome.health' },
  { role: 'Maintenance', email: 'maint@asome.health' },
  { role: 'Finance', email: 'finance@asome.health' },
];

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showDemo, setShowDemo] = useState(false);
  const { login, loading, error, clearError, isAuthenticated, mfaRequired } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard', { replace: true });
    if (mfaRequired) navigate('/mfa', { replace: true });
  }, [isAuthenticated, mfaRequired, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await login(email, password);
  };

  const fillDemo = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('ASOME@2026');
    clearError();
  };

  return (
    <AuthLayout
      title="Sign in"
      subtitle="Enter your institutional email and password to access the ARMS portal."
    >
      <Paper
        elevation={0}
        sx={{
          p: { xs: 3, sm: 4 },
          borderRadius: 3,
          border: '1px solid #e4ebf5',
          bgcolor: '#fff',
          boxShadow: '0 8px 32px rgba(15,63,122,0.06)',
        }}
      >
        <form onSubmit={handleSubmit}>
          <Stack spacing={2.5}>
            <TextField
              fullWidth
              label="Email address"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) clearError();
              }}
              disabled={loading}
              autoFocus
              autoComplete="email"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <EmailOutlined fontSize="small" color="action" />
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              fullWidth
              label="Password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) clearError();
              }}
              disabled={loading}
              autoComplete="current-password"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockOutlined fontSize="small" color="action" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label="toggle password visibility"
                      onClick={() => setShowPassword((v) => !v)}
                      edge="end"
                      size="small"
                    >
                      {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <FormControlLabel
                control={<Checkbox size="small" />}
                label={<Typography variant="body2">Keep me signed in</Typography>}
              />
              <Typography
                component={Link}
                to="/forgot-password"
                variant="body2"
                sx={{ color: 'primary.main', textDecoration: 'none', fontWeight: 500, '&:hover': { textDecoration: 'underline' } }}
              >
                Forgot password?
              </Typography>
            </Stack>

            {error && (
              <Alert severity="error" variant="outlined">
                {error}
              </Alert>
            )}

            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loading || !email || !password}
              startIcon={loading ? undefined : <LoginOutlined />}
              sx={{ py: 1.4, fontWeight: 600, fontSize: '0.95rem' }}
            >
              {loading ? <CircularProgress size={22} color="inherit" /> : 'Sign in to ARMS'}
            </Button>
          </Stack>
        </form>

        <Divider sx={{ my: 3 }}>
          <Typography variant="caption" color="text.secondary">
            Demo environment
          </Typography>
        </Divider>

        <Button
          fullWidth
          variant="text"
          startIcon={<InfoOutlined />}
          onClick={() => setShowDemo((v) => !v)}
          sx={{ color: 'text.secondary', justifyContent: 'flex-start', textTransform: 'none' }}
        >
          {showDemo ? 'Hide demo credentials' : 'View demo credentials'}
        </Button>

        <Collapse in={showDemo}>
          <Box sx={{ mt: 2, p: 2, bgcolor: '#f8fafc', borderRadius: 2, border: '1px solid #e4ebf5' }}>
            <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
              Password for all demo accounts: <strong>ASOME@2026</strong>
            </Typography>
            <Stack spacing={0.75} sx={{ mt: 1 }}>
              {demoAccounts.map((acc) => (
                <Stack
                  key={acc.email}
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  sx={{
                    py: 0.75,
                    px: 1,
                    borderRadius: 1,
                    '&:hover': { bgcolor: '#eef4fb', cursor: 'pointer' },
                  }}
                  onClick={() => fillDemo(acc.email)}
                >
                  <Typography variant="body2" fontWeight={500}>
                    {acc.role}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {acc.email}
                  </Typography>
                </Stack>
              ))}
            </Stack>
          </Box>
        </Collapse>
      </Paper>

      <Typography variant="caption" color="text.secondary" display="block" textAlign="center" sx={{ mt: 3 }}>
        Protected system · Authorized personnel only ·{' '}
        <Typography component={Link} to="/" variant="caption" sx={{ color: 'primary.main', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}>
          Return to homepage
        </Typography>
      </Typography>
    </AuthLayout>
  );
};

export default Login;
