import React from 'react';
import { Box, Container, Typography, Stack, Avatar } from '@mui/material';
import { Link } from 'react-router-dom';
import { asomeCampusImage, asomeLogo } from '../../data/asomeAssets';

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({ children, title, subtitle }) => (
  <Box
    sx={{
      minHeight: '100vh',
      display: 'flex',
      bgcolor: '#f4f7fb',
    }}
  >
    <Box
      sx={{
        display: { xs: 'none', md: 'flex' },
        width: { md: '44%' },
        flexShrink: 0,
        position: 'relative',
        background: `linear-gradient(165deg, rgba(8,43,82,0.92) 0%, rgba(15,63,122,0.88) 45%, rgba(47,107,216,0.75) 100%), url(${asomeCampusImage}) center/cover no-repeat`,
        color: '#fff',
        p: 5,
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <Stack direction="row" alignItems="center" spacing={2}>
        <Avatar
          src={asomeLogo}
          variant="rounded"
          sx={{ width: 48, height: 48, bgcolor: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.2)' }}
          imgProps={{ style: { objectFit: 'contain' } }}
        >
          AR
        </Avatar>
        <Box>
          <Typography variant="subtitle2" sx={{ letterSpacing: 1.2, opacity: 0.9, fontWeight: 600 }}>
            ASOME INSTITUTION
          </Typography>
          <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
            Residence Management
          </Typography>
        </Box>
      </Stack>

      <Box sx={{ maxWidth: 400 }}>
        <Typography variant="h3" sx={{ fontWeight: 700, mb: 2, lineHeight: 1.2 }}>
          Secure operations for modern student residences
        </Typography>
        <Typography variant="body1" sx={{ opacity: 0.9, lineHeight: 1.7 }}>
          ARMS centralizes room allocation, attendance, billing, maintenance, and compliance in one
          governed platform for administrators, staff, and residents.
        </Typography>
      </Box>

      <Typography variant="caption" sx={{ opacity: 0.75 }}>
        © {new Date().getFullYear()} ASOME · Student Life Department
      </Typography>
    </Box>

    <Box
      sx={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
      }}
    >
      <Box
        sx={{
          px: { xs: 2, sm: 4 },
          py: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid #e4ebf5',
          bgcolor: '#fff',
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ display: { md: 'none' } }}>
          <Avatar src={asomeLogo} variant="rounded" sx={{ width: 36, height: 36 }} imgProps={{ style: { objectFit: 'contain' } }} />
          <Typography variant="subtitle1" fontWeight={700} color="primary.main">
            ARMS
          </Typography>
        </Stack>
        <Box sx={{ ml: 'auto' }}>
          <Typography
            component={Link}
            to="/"
            variant="body2"
            sx={{ color: 'text.secondary', textDecoration: 'none', '&:hover': { color: 'primary.main' } }}
          >
            Back to home
          </Typography>
        </Box>
      </Box>

      <Container
        maxWidth="sm"
        sx={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          py: { xs: 4, md: 6 },
        }}
      >
        <Box sx={{ width: '100%' }}>
          <Box sx={{ mb: 4 }}>
            <Typography variant="h4" fontWeight={700} color="primary.main" gutterBottom>
              {title}
            </Typography>
            {subtitle && (
              <Typography variant="body1" color="text.secondary">
                {subtitle}
              </Typography>
            )}
          </Box>
          {children}
        </Box>
      </Container>
    </Box>
  </Box>
);

export default AuthLayout;
