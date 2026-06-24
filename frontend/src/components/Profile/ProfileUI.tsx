import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Avatar,
  Chip,
  Stack,
  LinearProgress,
  Button,
  Divider,
  ListItemButton,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import { ArrowForward, CheckCircle, RadioButtonUnchecked } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { UserRole } from '../../types';
import { asomeCampusImage } from '../../data/asomeAssets';

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Administrator',
  student: 'Student',
  floor_leader: 'Floor Leader',
  monitor: 'Residence Monitor',
  sickbay_staff: 'Sickbay Staff',
  maintenance_staff: 'Maintenance Staff',
  finance_officer: 'Finance Officer',
};

export const ROLE_COLORS: Record<UserRole, string> = {
  admin: '#0f3f7a',
  student: '#2f6bd8',
  floor_leader: '#1565c0',
  monitor: '#5e35b1',
  sickbay_staff: '#c62828',
  maintenance_staff: '#ef6c00',
  finance_officer: '#2e7d32',
};

export const ProfileHero: React.FC<{
  name: string;
  roleLabel: string;
  subtitle: string;
}> = ({ name, roleLabel, subtitle }) => (
  <Box
    sx={{
      borderRadius: 4,
      overflow: 'hidden',
      mb: 3,
      background: 'linear-gradient(120deg, #082b52 0%, #0f3f7a 55%, #2f6bd8 100%)',
      color: '#fff',
      position: 'relative',
    }}
  >
    <Box
      sx={{
        position: 'absolute',
        inset: 0,
        opacity: 0.16,
        background: `url(${asomeCampusImage}) center/cover`,
      }}
    />
    <Box sx={{ position: 'relative', p: { xs: 3, md: 4 } }}>
      <Typography variant="overline" sx={{ letterSpacing: 2, opacity: 0.9 }}>
        Account center
      </Typography>
      <Typography variant="h4" fontWeight={800} sx={{ mt: 0.5, mb: 1 }}>
        {name}
      </Typography>
      <Typography variant="body1" sx={{ opacity: 0.92, maxWidth: 560 }}>
        {subtitle}
      </Typography>
      <Chip
        label={roleLabel}
        size="small"
        sx={{ mt: 2, bgcolor: 'rgba(255,255,255,0.16)', color: '#fff', fontWeight: 600 }}
      />
    </Box>
  </Box>
);

export const ProfileIdentityCard: React.FC<{
  initials: string;
  name: string;
  role: UserRole;
  email: string;
  username: string;
  phone?: string;
  status?: string;
  lastLogin?: string;
  studentId?: string;
  mfaEnabled: boolean;
}> = ({ initials, name, role, email, username, phone, status, lastLogin, studentId, mfaEnabled }) => {
  const roleColor = ROLE_COLORS[role];
  const securityScore = (mfaEnabled ? 60 : 25) + (phone ? 15 : 0) + 25;

  return (
    <Card sx={{ border: '1px solid #e4ebf5', position: { md: 'sticky' }, top: 88 }}>
      <CardContent sx={{ textAlign: 'center', pt: 4 }}>
        <Box
          sx={{
            width: 108,
            height: 108,
            mx: 'auto',
            mb: 2,
            borderRadius: '50%',
            p: '4px',
            background: `linear-gradient(135deg, ${roleColor} 0%, #2f6bd8 100%)`,
          }}
        >
          <Avatar
            sx={{
              width: '100%',
              height: '100%',
              fontSize: '2rem',
              fontWeight: 700,
              bgcolor: roleColor,
            }}
          >
            {initials}
          </Avatar>
        </Box>
        <Typography variant="h6" fontWeight={800}>
          {name}
        </Typography>
        <Chip
          label={ROLE_LABELS[role]}
          size="small"
          sx={{ mt: 1, bgcolor: `${roleColor}18`, color: roleColor, fontWeight: 700 }}
        />
        <Chip
          label={(status ?? 'active').replace(/^\w/, (c) => c.toUpperCase())}
          size="small"
          color={status === 'suspended' ? 'error' : 'success'}
          variant="outlined"
          sx={{ mt: 1, ml: 0.5 }}
        />

        <Divider sx={{ my: 2.5 }} />

        <Stack spacing={1.5} textAlign="left">
          <InfoRow label="Email" value={email} />
          <InfoRow label="Username" value={username} />
          {phone && <InfoRow label="Phone" value={phone} />}
          {studentId && <InfoRow label="Student ID" value={studentId} />}
          {lastLogin && <InfoRow label="Last login" value={new Date(lastLogin).toLocaleString()} />}
        </Stack>

        <Box sx={{ mt: 3, textAlign: 'left' }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={0.5}>
            <Typography variant="caption" fontWeight={700} color="text.secondary">
              SECURITY SCORE
            </Typography>
            <Typography variant="caption" fontWeight={700} color={securityScore >= 75 ? 'success.main' : 'warning.main'}>
              {securityScore}%
            </Typography>
          </Stack>
          <LinearProgress
            variant="determinate"
            value={securityScore}
            sx={{
              height: 8,
              borderRadius: 4,
              bgcolor: '#e8eef6',
              '& .MuiLinearProgress-bar': {
                borderRadius: 4,
                bgcolor: securityScore >= 75 ? 'success.main' : 'warning.main',
              },
            }}
          />
          <Stack spacing={0.5} sx={{ mt: 1.5 }}>
            <SecurityHint done={!!phone} label="Phone number added" />
            <SecurityHint done={mfaEnabled} label="Multi-factor authentication" />
          </Stack>
        </Box>
      </CardContent>
    </Card>
  );
};

const InfoRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <Box>
    <Typography variant="caption" color="text.secondary" fontWeight={700} letterSpacing={0.5}>
      {label.toUpperCase()}
    </Typography>
    <Typography variant="body2" fontWeight={600} sx={{ wordBreak: 'break-word' }}>
      {value}
    </Typography>
  </Box>
);

const SecurityHint: React.FC<{ done: boolean; label: string }> = ({ done, label }) => (
  <Stack direction="row" spacing={0.75} alignItems="center">
    {done ? (
      <CheckCircle sx={{ fontSize: 16, color: 'success.main' }} />
    ) : (
      <RadioButtonUnchecked sx={{ fontSize: 16, color: 'text.disabled' }} />
    )}
    <Typography variant="caption" color={done ? 'text.primary' : 'text.secondary'}>
      {label}
    </Typography>
  </Stack>
);

export const SectionCard: React.FC<{
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  action?: React.ReactNode;
}> = ({ title, subtitle, icon, children, action }) => (
  <Card sx={{ border: '1px solid #e4ebf5', mb: 3 }}>
    <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={2.5}>
        <Stack direction="row" spacing={1.5} alignItems="flex-start">
          <Avatar sx={{ bgcolor: '#0f3f7a14', color: '#0f3f7a', width: 44, height: 44 }}>{icon}</Avatar>
          <Box>
            <Typography variant="h6" fontWeight={800}>
              {title}
            </Typography>
            {subtitle && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                {subtitle}
              </Typography>
            )}
          </Box>
        </Stack>
        {action}
      </Stack>
      {children}
    </CardContent>
  </Card>
);

export const QuickLinks: React.FC<{
  links: { label: string; path: string; description: string }[];
}> = ({ links }) => {
  const navigate = useNavigate();
  return (
    <Card sx={{ border: '1px solid #e4ebf5' }}>
      <CardContent>
        <Typography variant="subtitle1" fontWeight={800} gutterBottom>
          Quick access
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
          Shortcuts for your role in ARMS.
        </Typography>
        <Stack divider={<Divider flexItem />}>
          {links.slice(0, 4).map((link) => (
            <ListItemButton key={link.path} onClick={() => navigate(link.path)} sx={{ px: 0, borderRadius: 2 }}>
              <ListItemText primary={link.label} secondary={link.description} primaryTypographyProps={{ fontWeight: 700 }} />
              <ListItemIcon sx={{ minWidth: 32 }}>
                <ArrowForward fontSize="small" color="action" />
              </ListItemIcon>
            </ListItemButton>
          ))}
        </Stack>
      </CardContent>
    </Card>
  );
};

export const getPasswordStrength = (password: string): { score: number; label: string; color: string } => {
  if (!password) return { score: 0, label: '', color: '#e0e0e0' };
  let score = 0;
  if (password.length >= 8) score += 25;
  if (password.length >= 12) score += 15;
  if (/[A-Z]/.test(password)) score += 20;
  if (/[0-9]/.test(password)) score += 20;
  if (/[^A-Za-z0-9]/.test(password)) score += 20;
  score = Math.min(100, score);
  if (score < 40) return { score, label: 'Weak', color: '#d32f2f' };
  if (score < 70) return { score, label: 'Fair', color: '#ed6c02' };
  if (score < 90) return { score, label: 'Good', color: '#2e7d32' };
  return { score, label: 'Strong', color: '#1b5e20' };
};
