import React, { useMemo, useState } from 'react';
import {
  Box,
  Grid,
  TextField,
  Button,
  Switch,
  FormControlLabel,
  Alert,
  Typography,
  Tabs,
  Tab,
  InputAdornment,
  Stack,
  Chip,
  LinearProgress,
  Paper,
} from '@mui/material';
import {
  Save,
  Security,
  Person,
  Email,
  Phone,
  Badge,
  Lock,
  Devices,
  NotificationsActive,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { logAudit } from '../utils/audit';
import { ROLE_WELCOME } from '../config/navigation';
import { ROLE_TASKS } from '../config/roleTasks';
import { roleHasPermission } from '../data/accessControlStore';
import { getLinkedStudent } from '../utils/studentLink';
import {
  ProfileHero,
  ProfileIdentityCard,
  SectionCard,
  QuickLinks,
  getPasswordStrength,
  ROLE_LABELS,
} from '../components/Profile/ProfileUI';

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const { user, updateProfile, changePassword, sessions, sessionExpiresAt } = useAuth();
  const [tab, setTab] = useState(0);
  const [form, setForm] = useState({
    firstName: user?.firstName ?? '',
    lastName: user?.lastName ?? '',
    email: user?.email ?? '',
    phone: user?.phone ?? '',
  });
  const [mfa, setMfa] = useState(user?.mfaEnabled ?? false);
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [prefs, setPrefs] = useState({ emailAlerts: true, smsAlerts: false, weeklyDigest: true });
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const linkedStudent = useMemo(() => getLinkedStudent(user), [user]);
  const passwordStrength = getPasswordStrength(pw.next);
  const canManageSessions = user ? roleHasPermission(user.role, 'sessions:manage') : false;

  if (!user) return null;

  const initials = `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase() || '?';
  const fullName = `${user.firstName} ${user.lastName}`.trim();
  const welcome = ROLE_WELCOME[user.role];
  const sessionMinutesLeft = sessionExpiresAt
    ? Math.max(0, Math.round((sessionExpiresAt - Date.now()) / 60000))
    : null;

  const saveProfile = () => {
    updateProfile({ ...form, mfaEnabled: mfa });
    logAudit({
      userId: user.id,
      userName: fullName,
      action: 'UPDATE_PROFILE',
      module: 'Auth',
      details: 'Profile updated',
      severity: 'info',
    });
    setMessage('Profile saved successfully.');
    setError(null);
  };

  const savePassword = async () => {
    setError(null);
    if (pw.next !== pw.confirm) {
      setError('New passwords do not match.');
      return;
    }
    if (pw.next.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    try {
      await changePassword(pw.current, pw.next);
      setMessage('Password updated (demo: login still uses ASOME@2026).');
      setPw({ current: '', next: '', confirm: '' });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to change password.');
    }
  };

  const saveMfa = (enabled: boolean) => {
    setMfa(enabled);
    updateProfile({ mfaEnabled: enabled });
    setMessage(enabled ? 'MFA enabled for your account.' : 'MFA disabled.');
  };

  return (
    <Box>
      <ProfileHero name={fullName} roleLabel={ROLE_LABELS[user.role]} subtitle={welcome.subtitle} />

      {message && (
        <Alert severity="success" sx={{ mb: 2, borderRadius: 2 }} onClose={() => setMessage(null)}>
          {message}
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, lg: 4 }}>
          <ProfileIdentityCard
            initials={initials}
            name={fullName}
            role={user.role}
            email={user.email}
            username={user.username}
            phone={form.phone}
            status={user.status}
            lastLogin={user.lastLogin}
            studentId={linkedStudent?.studentId}
            mfaEnabled={mfa}
          />
          <Box sx={{ mt: 3 }}>
            <QuickLinks links={ROLE_TASKS[user.role]} />
          </Box>
        </Grid>

        <Grid size={{ xs: 12, lg: 8 }}>
          <Paper sx={{ mb: 3, borderRadius: 3, border: '1px solid #e4ebf5', overflow: 'hidden' }}>
            <Tabs
              value={tab}
              onChange={(_, v) => setTab(v)}
              variant="scrollable"
              scrollButtons="auto"
              sx={{
                px: 1,
                bgcolor: '#f8fafc',
                borderBottom: '1px solid #e4ebf5',
                '& .MuiTab-root': { fontWeight: 700, textTransform: 'none', minHeight: 56 },
              }}
            >
              <Tab icon={<Person fontSize="small" />} iconPosition="start" label="Personal" />
              <Tab icon={<Security fontSize="small" />} iconPosition="start" label="Security" />
              <Tab icon={<NotificationsActive fontSize="small" />} iconPosition="start" label="Preferences" />
            </Tabs>
          </Paper>

          {tab === 0 && (
            <SectionCard
              title="Personal information"
              subtitle="Update how you appear across ARMS."
              icon={<Person />}
              action={
                <Button variant="contained" startIcon={<Save />} onClick={saveProfile}>
                  Save profile
                </Button>
              }
            >
              <Grid container spacing={2.5}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    label="First name"
                    value={form.firstName}
                    onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Person fontSize="small" color="action" />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    label="Last name"
                    value={form.lastName}
                    onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Person fontSize="small" color="action" />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    label="Email address"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Email fontSize="small" color="action" />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    label="Phone number"
                    placeholder="+250 7XX XXX XXX"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Phone fontSize="small" color="action" />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    label="Username"
                    value={user.username}
                    disabled
                    helperText="Contact an administrator to change your username."
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Badge fontSize="small" color="action" />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    label="Role"
                    value={ROLE_LABELS[user.role]}
                    disabled
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Security fontSize="small" color="action" />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
              </Grid>
            </SectionCard>
          )}

          {tab === 1 && (
            <>
              <SectionCard
                title="Multi-factor authentication"
                subtitle="Add an extra verification step when signing in."
                icon={<Security />}
              >
                <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3, bgcolor: mfa ? '#e8f5e9' : '#fff8e1' }}>
                  <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} spacing={2}>
                    <Box>
                      <Typography fontWeight={700}>{mfa ? 'MFA is enabled' : 'MFA is not enabled'}</Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, maxWidth: 480 }}>
                        {mfa
                          ? 'You will be asked for a verification code after your password at login.'
                          : 'Enable MFA to protect your account — demo code is 123456 when prompted.'}
                      </Typography>
                    </Box>
                    <FormControlLabel
                      control={<Switch checked={mfa} onChange={(e) => saveMfa(e.target.checked)} color="success" />}
                      label={mfa ? 'On' : 'Off'}
                      labelPlacement="start"
                      sx={{ m: 0 }}
                    />
                  </Stack>
                </Paper>
              </SectionCard>

              <SectionCard
                title="Change password"
                subtitle="Use a strong password with letters, numbers, and symbols."
                icon={<Lock />}
              >
                <Grid container spacing={2.5}>
                  <Grid size={{ xs: 12 }}>
                    <TextField
                      fullWidth
                      type="password"
                      label="Current password"
                      value={pw.current}
                      onChange={(e) => setPw({ ...pw, current: e.target.value })}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Lock fontSize="small" color="action" />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      type="password"
                      label="New password"
                      value={pw.next}
                      onChange={(e) => setPw({ ...pw, next: e.target.value })}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      type="password"
                      label="Confirm new password"
                      value={pw.confirm}
                      onChange={(e) => setPw({ ...pw, confirm: e.target.value })}
                      error={!!pw.confirm && pw.next !== pw.confirm}
                      helperText={pw.confirm && pw.next !== pw.confirm ? 'Passwords do not match' : ' '}
                    />
                  </Grid>
                  {pw.next && (
                    <Grid size={{ xs: 12 }}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={0.5}>
                        <Typography variant="caption" fontWeight={700} color="text.secondary">
                          PASSWORD STRENGTH
                        </Typography>
                        <Chip label={passwordStrength.label} size="small" sx={{ bgcolor: `${passwordStrength.color}18`, color: passwordStrength.color, fontWeight: 700 }} />
                      </Stack>
                      <LinearProgress
                        variant="determinate"
                        value={passwordStrength.score}
                        sx={{
                          height: 8,
                          borderRadius: 4,
                          bgcolor: '#e8eef6',
                          '& .MuiLinearProgress-bar': { borderRadius: 4, bgcolor: passwordStrength.color },
                        }}
                      />
                    </Grid>
                  )}
                </Grid>
                {error && (
                  <Alert severity="error" sx={{ mt: 2, borderRadius: 2 }}>
                    {error}
                  </Alert>
                )}
                <Button variant="contained" sx={{ mt: 2.5 }} onClick={savePassword} disabled={!pw.current || !pw.next || !pw.confirm}>
                  Update password
                </Button>
              </SectionCard>

              <SectionCard
                title="Active sessions"
                subtitle="Devices currently signed in to your account."
                icon={<Devices />}
                action={
                  canManageSessions ? (
                    <Button size="small" onClick={() => navigate('/sessions')}>
                      Manage all
                    </Button>
                  ) : undefined
                }
              >
                <Stack spacing={1.5}>
                  {sessions.slice(0, 2).map((session) => (
                    <Paper key={session.id} variant="outlined" sx={{ p: 2, borderRadius: 2.5 }}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Box>
                          <Typography fontWeight={700}>{session.device}</Typography>
                          <Typography variant="body2" color="text.secondary">
                            {session.location} · Last active {new Date(session.lastActive).toLocaleString()}
                          </Typography>
                        </Box>
                        {session.current && <Chip label="This device" size="small" color="primary" />}
                      </Stack>
                    </Paper>
                  ))}
                  {sessionMinutesLeft !== null && (
                    <Typography variant="caption" color="text.secondary">
                      Current session expires in approximately {sessionMinutesLeft} minutes (auto-logout policy).
                    </Typography>
                  )}
                </Stack>
              </SectionCard>
            </>
          )}

          {tab === 2 && (
            <SectionCard
              title="Notification preferences"
              subtitle="Choose how ARMS keeps you informed."
              icon={<NotificationsActive />}
              action={
                <Button variant="contained" startIcon={<Save />} onClick={() => setMessage('Preferences saved (demo).')}>
                  Save preferences
                </Button>
              }
            >
              <Stack spacing={1}>
                <Paper variant="outlined" sx={{ p: 2, borderRadius: 2.5 }}>
                  <FormControlLabel
                    control={<Switch checked={prefs.emailAlerts} onChange={(e) => setPrefs({ ...prefs, emailAlerts: e.target.checked })} />}
                    label={
                      <Box>
                        <Typography fontWeight={700}>Email alerts</Typography>
                        <Typography variant="body2" color="text.secondary">
                          Billing reminders, permission decisions, and maintenance updates.
                        </Typography>
                      </Box>
                    }
                    sx={{ alignItems: 'flex-start', ml: 0 }}
                  />
                </Paper>
                <Paper variant="outlined" sx={{ p: 2, borderRadius: 2.5 }}>
                  <FormControlLabel
                    control={<Switch checked={prefs.smsAlerts} onChange={(e) => setPrefs({ ...prefs, smsAlerts: e.target.checked })} />}
                    label={
                      <Box>
                        <Typography fontWeight={700}>SMS alerts</Typography>
                        <Typography variant="body2" color="text.secondary">
                          Urgent announcements and curfew notices to your phone.
                        </Typography>
                      </Box>
                    }
                    sx={{ alignItems: 'flex-start', ml: 0 }}
                  />
                </Paper>
                <Paper variant="outlined" sx={{ p: 2, borderRadius: 2.5 }}>
                  <FormControlLabel
                    control={<Switch checked={prefs.weeklyDigest} onChange={(e) => setPrefs({ ...prefs, weeklyDigest: e.target.checked })} />}
                    label={
                      <Box>
                        <Typography fontWeight={700}>Weekly digest</Typography>
                        <Typography variant="body2" color="text.secondary">
                          Summary of attendance, payments, and open requests every Monday.
                        </Typography>
                      </Box>
                    }
                    sx={{ alignItems: 'flex-start', ml: 0 }}
                  />
                </Paper>
              </Stack>
            </SectionCard>
          )}
        </Grid>
      </Grid>
    </Box>
  );
};

export default Profile;
