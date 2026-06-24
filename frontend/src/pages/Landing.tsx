import React, { useEffect } from 'react';
import {
  Box,
  Button,
  Container,
  Grid,
  Typography,
  Stack,
  Avatar,
  Card,
  CardContent,
  Chip,
  Divider,
} from '@mui/material';
import {
  Apartment,
  Groups,
  ReceiptLong,
  Build,
  EventAvailable,
  Security,
  ArrowForward,
  CheckCircleOutline,
} from '@mui/icons-material';
import { Link, useNavigate } from 'react-router-dom';
import { asomeCampusImage, asomeLogo } from '../data/asomeAssets';
import { useAuth } from '../contexts/AuthContext';

const features = [
  { icon: <Apartment />, title: 'Residence & rooms', desc: 'Blocks, floors, capacity, and live occupancy tracking.' },
  { icon: <Groups />, title: 'Student lifecycle', desc: 'Profiles, allocation, transfers, and check-in workflows.' },
  { icon: <ReceiptLong />, title: 'Billing & finance', desc: 'Fees, invoices, payments, and outstanding balances.' },
  { icon: <Build />, title: 'Maintenance', desc: 'Requests, work orders, and resolution history.' },
  { icon: <EventAvailable />, title: 'Attendance', desc: 'Daily presence, absentee monitoring, and reports.' },
  { icon: <Security />, title: 'Security & audit', desc: 'Role-based access, session control, and activity logs.' },
];

const highlights = [
  'Role-based dashboards for every stakeholder',
  'End-to-end room allocation and waiting lists',
  'Integrated sickbay, permissions, and announcements',
  'Exportable operational and financial reports',
];

const Landing: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard', { replace: true });
  }, [isAuthenticated, navigate]);

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f8fafc' }}>
      <Box
        component="header"
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 10,
          bgcolor: 'rgba(255,255,255,0.92)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid #e4ebf5',
        }}
      >
        <Container maxWidth="lg">
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ py: 2 }}>
            <Stack direction="row" alignItems="center" spacing={1.5}>
              <Avatar
                src={asomeLogo}
                variant="rounded"
                sx={{ width: 42, height: 42, bgcolor: 'primary.main' }}
                imgProps={{ style: { objectFit: 'contain' } }}
              >
                AR
              </Avatar>
              <Box>
                <Typography variant="subtitle1" fontWeight={700} color="primary.main" lineHeight={1.2}>
                  ARMS
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  ASOME Residence Management
                </Typography>
              </Box>
            </Stack>
            <Stack direction="row" spacing={1.5}>
              <Button component={Link} to="/login" variant="outlined" sx={{ display: { xs: 'none', sm: 'inline-flex' } }}>
                Sign in
              </Button>
              <Button component={Link} to="/login" variant="contained" endIcon={<ArrowForward />}>
                Access portal
              </Button>
            </Stack>
          </Stack>
        </Container>
      </Box>

      <Box
        sx={{
          background: `linear-gradient(135deg, rgba(8,43,82,0.94) 0%, rgba(15,63,122,0.9) 50%, rgba(47,107,216,0.82) 100%), url(${asomeCampusImage}) center/cover no-repeat`,
          color: '#fff',
          py: { xs: 8, md: 12 },
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={6} alignItems="center">
            <Grid size={{ xs: 12, md: 7 }}>
              <Chip
                label="Student Life Department"
                size="small"
                sx={{ mb: 3, bgcolor: 'rgba(255,255,255,0.14)', color: '#fff', fontWeight: 600 }}
              />
              <Typography variant="h2" sx={{ fontWeight: 800, fontSize: { xs: '2.2rem', md: '3.2rem' }, lineHeight: 1.15, mb: 2 }}>
                Professional residence management for ASOME
              </Typography>
              <Typography variant="h6" sx={{ opacity: 0.92, fontWeight: 400, lineHeight: 1.7, maxWidth: 560, mb: 4 }}>
                ARMS gives your team a single, secure system to manage housing operations — from room
                assignments and billing to attendance, maintenance, and compliance reporting.
              </Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <Button
                  size="large"
                  variant="contained"
                  onClick={() => navigate('/login')}
                  endIcon={<ArrowForward />}
                  sx={{
                    bgcolor: '#fff',
                    color: 'primary.main',
                    px: 3,
                    '&:hover': { bgcolor: '#eef4fb' },
                  }}
                >
                  Sign in to ARMS
                </Button>
                <Button
                  size="large"
                  variant="outlined"
                  sx={{ borderColor: 'rgba(255,255,255,0.5)', color: '#fff', px: 3, '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.08)' } }}
                >
                  Request access
                </Button>
              </Stack>
            </Grid>
            <Grid size={{ xs: 12, md: 5 }}>
              <Card sx={{ bgcolor: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.18)', color: '#fff' }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="overline" sx={{ letterSpacing: 1.5, opacity: 0.85 }}>
                    Platform overview
                  </Typography>
                  <Stack spacing={1.5} sx={{ mt: 2 }}>
                    {highlights.map((item) => (
                      <Stack key={item} direction="row" spacing={1.5} alignItems="flex-start">
                        <CheckCircleOutline sx={{ fontSize: 20, mt: 0.25, opacity: 0.9 }} />
                        <Typography variant="body2" sx={{ lineHeight: 1.6 }}>
                          {item}
                        </Typography>
                      </Stack>
                    ))}
                  </Stack>
                  <Divider sx={{ my: 2.5, borderColor: 'rgba(255,255,255,0.2)' }} />
                  <Grid container spacing={2}>
                    {[
                      { label: 'Modules', value: '14+' },
                      { label: 'User roles', value: '7' },
                      { label: 'Residences', value: '2' },
                    ].map((stat) => (
                      <Grid size={4} key={stat.label}>
                        <Typography variant="h5" fontWeight={700}>
                          {stat.value}
                        </Typography>
                        <Typography variant="caption" sx={{ opacity: 0.8 }}>
                          {stat.label}
                        </Typography>
                      </Grid>
                    ))}
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 9 } }}>
        <Box sx={{ textAlign: 'center', mb: 5 }}>
          <Typography variant="overline" color="primary.main" sx={{ letterSpacing: 2, fontWeight: 700 }}>
            Capabilities
          </Typography>
          <Typography variant="h4" fontWeight={700} color="primary.main" sx={{ mt: 1 }}>
            Everything your residence team needs
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 1.5, maxWidth: 640, mx: 'auto' }}>
            Built for administrators, monitors, floor leaders, finance, maintenance, sickbay staff, and students.
          </Typography>
        </Box>
        <Grid container spacing={3}>
          {features.map((f) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={f.title}>
              <Card sx={{ height: '100%', transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-4px)' } }}>
                <CardContent sx={{ p: 3 }}>
                  <Avatar sx={{ bgcolor: 'primary.main', width: 44, height: 44, mb: 2 }}>{f.icon}</Avatar>
                  <Typography variant="h6" fontWeight={700} gutterBottom>
                    {f.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" lineHeight={1.7}>
                    {f.desc}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      <Box sx={{ bgcolor: '#fff', borderTop: '1px solid #e4ebf5', py: 6 }}>
        <Container maxWidth="md">
          <Card sx={{ textAlign: 'center', p: { xs: 3, md: 5 }, bgcolor: 'primary.main', color: '#fff' }}>
            <Typography variant="h5" fontWeight={700} gutterBottom>
              Ready to manage your residence operations?
            </Typography>
            <Typography variant="body1" sx={{ opacity: 0.9, mb: 3 }}>
              Sign in with your institutional credentials to access your role-based workspace.
            </Typography>
            <Button
              size="large"
              variant="contained"
              onClick={() => navigate('/login')}
              sx={{ bgcolor: '#fff', color: 'primary.main', px: 4, '&:hover': { bgcolor: '#eef4fb' } }}
            >
              Go to login
            </Button>
          </Card>
        </Container>
      </Box>

      <Box component="footer" sx={{ py: 3, textAlign: 'center' }}>
        <Typography variant="caption" color="text.secondary">
          © {new Date().getFullYear()} ASOME Institution · ARMS v0.1
        </Typography>
      </Box>
    </Box>
  );
};

export default Landing;
