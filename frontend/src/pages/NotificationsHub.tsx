import React, { useMemo, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Button,
  TextField,
  Chip,
  Alert,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Checkbox,
  ListItemText,
  OutlinedInput,
  Stack,
  Typography,
  Paper,
  Divider,
  IconButton,
} from '@mui/material';
import { Send, Mail, Inbox, History, Campaign, MarkEmailRead } from '@mui/icons-material';
import { ProfileHero } from '../components/Profile/ProfileUI';
import { ROLE_LABELS } from '../components/Profile/ProfileUI';
import RequirePermission from '../components/auth/RequirePermission';
import { armsStore } from '../data/armsStore';
import { MessageAudience, MessageTemplate, NotificationItem, UserRole } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { usePermission } from '../hooks/usePermission';
import { logAudit } from '../utils/audit';
import {
  AUDIENCE_LABELS,
  formatAudienceLabel,
  getAvailableAudiences,
  getMessageContacts,
  getSelectableRoles,
} from '../utils/messagingRules';
import {
  getInboxMessages,
  getSentMessages,
  getUnreadMessageCount,
  markMessageRead,
  sendDirectMessage,
} from '../utils/messageService';

const NotificationsHub: React.FC = () => {
  const { user } = useAuth();
  const { has } = usePermission();
  const manage = has('notifications:manage');

  const [tab, setTab] = useState(0);
  const [notifications, setNotifications] = useState<NotificationItem[]>(armsStore.getNotifications());
  const [templates] = useState<MessageTemplate[]>(armsStore.getTemplates());
  const [comms, setComms] = useState(armsStore.getComms());
  const [inbox, setInbox] = useState(user ? getInboxMessages(user) : []);
  const [sent, setSent] = useState(user ? getSentMessages(user) : []);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [compose, setCompose] = useState({
    audience: 'selected_users' as MessageAudience,
    toUserIds: [] as string[],
    toRoles: [] as UserRole[],
    subject: '',
    body: '',
    priority: 'normal' as 'normal' | 'urgent',
  });

  const contacts = useMemo(() => (user ? getMessageContacts(user) : []), [user]);
  const audiences = useMemo(() => (user ? getAvailableAudiences(user) : []), [user]);
  const roles = useMemo(() => (user ? getSelectableRoles(user) : []), [user]);
  const unreadMessages = user ? getUnreadMessageCount(user) : 0;

  const refresh = () => {
    if (!user) return;
    setInbox(getInboxMessages(user));
    setSent(getSentMessages(user));
    setNotifications(armsStore.getNotifications());
    setComms(armsStore.getComms());
  };

  const userNotifications = useMemo(() => {
    if (!user) return [];
    return notifications.filter((n) => n.userId === 'all' || n.userId === user.id);
  }, [notifications, user]);

  const handleSend = async () => {
    if (!user) return;
    setError(null);
    if (!compose.subject.trim() || !compose.body.trim()) {
      setError('Subject and message are required.');
      return;
    }
    if (compose.audience === 'selected_users' && !compose.toUserIds.length) {
      setError('Select at least one recipient.');
      return;
    }
    if (compose.audience === 'by_role' && !compose.toRoles.length) {
      setError('Select at least one role.');
      return;
    }

    const result = await sendDirectMessage(user, compose);
    if (!result) {
      setError('Could not send message. Check recipients and your permissions.');
      return;
    }

    logAudit({
      userId: user.id,
      userName: `${user.firstName} ${user.lastName}`,
      action: 'SEND_MESSAGE',
      module: 'Messaging',
      details: compose.subject,
      severity: 'info',
    });

    setMsg(`Message sent to ${formatAudienceLabel(compose.audience, compose.toRoles, compose.toUserIds.length || 0)}.`);
    setCompose({
      audience: audiences[0] ?? 'selected_users',
      toUserIds: [],
      toRoles: [],
      subject: '',
      body: '',
      priority: 'normal',
    });
    refresh();
    setTab(1);
  };

  const handleRead = (messageId: string) => {
    if (!user) return;
    markMessageRead(messageId, user.id);
    refresh();
  };

  const markNotificationRead = (id: string) => {
    const next = notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
    setNotifications(next);
    armsStore.setNotifications(next);
  };

  if (!user) return null;

  return (
    <RequirePermission anyOf={['notifications:manage', 'notifications:view']}>
      <Box>
        <ProfileHero
          name="Messages & Notifications"
          roleLabel={ROLE_LABELS[user.role]}
          subtitle="Send targeted messages to students, staff, or individuals based on your role."
        />

        {msg && (
          <Alert severity="success" sx={{ mb: 2, borderRadius: 2 }} onClose={() => setMsg(null)}>
            {msg}
          </Alert>
        )}
        {error && (
          <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}
          variant="scrollable"
          scrollButtons="auto"
        >
          <Tab icon={<Inbox fontSize="small" />} iconPosition="start" label={`Inbox (${unreadMessages})`} />
          <Tab icon={<Send fontSize="small" />} iconPosition="start" label="Sent" />
          <Tab icon={<Mail fontSize="small" />} iconPosition="start" label="Compose" />
          <Tab icon={<Campaign fontSize="small" />} iconPosition="start" label="Alerts" />
          <Tab icon={<History fontSize="small" />} iconPosition="start" label="History" />
        </Tabs>

        {tab === 0 && (
          <Card sx={{ border: '1px solid #e4ebf5' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={800} gutterBottom>
                Inbox
              </Typography>
              {!inbox.length && (
                <Typography color="text.secondary">No messages yet. Staff and students can reach you based on role rules.</Typography>
              )}
              <Stack spacing={1.5}>
                {inbox.map((m) => {
                  const unread = !m.readBy.includes(user.id);
                  return (
                    <Paper key={m.id} variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: unread ? '#f0f6ff' : 'transparent' }}>
                      <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                        <Box sx={{ flex: 1 }}>
                          <Stack direction="row" spacing={1} alignItems="center" mb={0.5}>
                            <Typography fontWeight={unread ? 800 : 600}>{m.subject}</Typography>
                            {m.priority === 'urgent' && <Chip label="Urgent" size="small" color="error" />}
                            {unread && <Chip label="New" size="small" color="primary" />}
                          </Stack>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            From {m.fromUserName} ({m.fromRole.replace(/_/g, ' ')}) · {new Date(m.createdAt).toLocaleString()}
                          </Typography>
                          <Typography variant="body2">{m.body}</Typography>
                        </Box>
                        {unread && (
                          <IconButton size="small" onClick={() => handleRead(m.id)} title="Mark read">
                            <MarkEmailRead fontSize="small" />
                          </IconButton>
                        )}
                      </Stack>
                    </Paper>
                  );
                })}
              </Stack>
            </CardContent>
          </Card>
        )}

        {tab === 1 && (
          <Card sx={{ border: '1px solid #e4ebf5' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={800} gutterBottom>
                Sent messages
              </Typography>
              {!sent.length && <Typography color="text.secondary">You have not sent any messages yet.</Typography>}
              <Stack spacing={1.5}>
                {sent.map((m) => (
                  <Paper key={m.id} variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                    <Typography fontWeight={700}>{m.subject}</Typography>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      To {formatAudienceLabel(m.audience, m.toRoles, m.toUserIds.length || 0)} ·{' '}
                      {new Date(m.createdAt).toLocaleString()}
                    </Typography>
                    <Typography variant="body2">{m.body}</Typography>
                  </Paper>
                ))}
              </Stack>
            </CardContent>
          </Card>
        )}

        {tab === 2 && (
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 5 }}>
              <Card sx={{ border: '1px solid #e4ebf5' }}>
                <CardContent>
                  <Typography variant="h6" fontWeight={800} gutterBottom>
                    Who can you message?
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {user.role === 'student'
                      ? 'Students can message residence staff (floor leader, monitor, sickbay, finance, admin) — not other students.'
                      : user.role === 'admin'
                        ? 'Admins can broadcast to all users, all students, staff, specific roles, or hand-picked recipients.'
                        : 'Your role limits who you can reach. Use audience options on the right.'}
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  <Stack spacing={1}>
                    {contacts.slice(0, 12).map((c) => (
                      <Chip
                        key={c.id}
                        label={`${c.firstName} ${c.lastName} · ${c.role.replace(/_/g, ' ')}`}
                        size="small"
                        variant="outlined"
                      />
                    ))}
                    {contacts.length > 12 && (
                      <Typography variant="caption" color="text.secondary">
                        + {contacts.length - 12} more contacts available in recipient list
                      </Typography>
                    )}
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
            <Grid size={{ xs: 12, md: 7 }}>
              <Card sx={{ border: '1px solid #e4ebf5' }}>
                <CardContent>
                  <Typography variant="h6" fontWeight={800} gutterBottom>
                    Compose message
                  </Typography>
                  <Stack spacing={2.5}>
                    <FormControl fullWidth size="small">
                      <InputLabel>Send to</InputLabel>
                      <Select
                        value={compose.audience}
                        label="Send to"
                        onChange={(e) =>
                          setCompose((c) => ({
                            ...c,
                            audience: e.target.value as MessageAudience,
                            toUserIds: [],
                            toRoles: [],
                          }))
                        }
                      >
                        {audiences.map((a) => (
                          <MenuItem key={a} value={a}>
                            {AUDIENCE_LABELS[a]}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>

                    {compose.audience === 'by_role' && (
                      <FormControl fullWidth size="small">
                        <InputLabel>Role(s)</InputLabel>
                        <Select
                          multiple
                          value={compose.toRoles}
                          onChange={(e) =>
                            setCompose((c) => ({ ...c, toRoles: e.target.value as UserRole[] }))
                          }
                          input={<OutlinedInput label="Role(s)" />}
                          renderValue={(selected) => selected.map((r) => r.replace(/_/g, ' ')).join(', ')}
                        >
                          {roles.map((r) => (
                            <MenuItem key={r} value={r}>
                              <Checkbox checked={compose.toRoles.includes(r)} />
                              <ListItemText primary={r.replace(/_/g, ' ')} />
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    )}

                    {compose.audience === 'selected_users' && (
                      <FormControl fullWidth size="small">
                        <InputLabel>Recipients</InputLabel>
                        <Select
                          multiple
                          value={compose.toUserIds}
                          onChange={(e) =>
                            setCompose((c) => ({ ...c, toUserIds: e.target.value as string[] }))
                          }
                          input={<OutlinedInput label="Recipients" />}
                          renderValue={(selected) =>
                            selected
                              .map((id) => {
                                const c = contacts.find((x) => x.id === id);
                                return c ? `${c.firstName} ${c.lastName}` : id;
                              })
                              .join(', ')
                          }
                        >
                          {contacts.map((c) => (
                            <MenuItem key={c.id} value={c.id}>
                              <Checkbox checked={compose.toUserIds.includes(c.id)} />
                              <ListItemText
                                primary={`${c.firstName} ${c.lastName}`}
                                secondary={c.role.replace(/_/g, ' ')}
                              />
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    )}

                    <FormControl fullWidth size="small">
                      <InputLabel>Priority</InputLabel>
                      <Select
                        value={compose.priority}
                        label="Priority"
                        onChange={(e) =>
                          setCompose((c) => ({ ...c, priority: e.target.value as 'normal' | 'urgent' }))
                        }
                      >
                        <MenuItem value="normal">Normal</MenuItem>
                        <MenuItem value="urgent">Urgent</MenuItem>
                      </Select>
                    </FormControl>

                    <TextField
                      fullWidth
                      label="Subject"
                      value={compose.subject}
                      onChange={(e) => setCompose((c) => ({ ...c, subject: e.target.value }))}
                    />
                    <TextField
                      fullWidth
                      multiline
                      rows={5}
                      label="Message"
                      value={compose.body}
                      onChange={(e) => setCompose((c) => ({ ...c, body: e.target.value }))}
                    />

                    <Button variant="contained" size="large" startIcon={<Send />} onClick={handleSend}>
                      Send message
                    </Button>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}

        {tab === 3 && (
          <Card sx={{ border: '1px solid #e4ebf5' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={800} gutterBottom>
                System alerts
              </Typography>
              {userNotifications.map((n) => (
                <Box
                  key={n.id}
                  sx={{
                    py: 1.5,
                    borderBottom: '1px solid #eef4fb',
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 2,
                  }}
                >
                  <Box>
                    <Typography fontWeight={n.read ? 400 : 700}>{n.title}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {n.message}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {new Date(n.createdAt).toLocaleString()}
                    </Typography>
                  </Box>
                  {!n.read && (
                    <Button size="small" onClick={() => markNotificationRead(n.id)}>
                      Mark read
                    </Button>
                  )}
                </Box>
              ))}
              {manage && (
                <Alert severity="info" sx={{ mt: 2 }}>
                  Use <strong>Compose</strong> to send targeted messages. Broadcast alerts to all users are available to admin and monitors via audience options.
                </Alert>
              )}
            </CardContent>
          </Card>
        )}

        {tab === 4 && (
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Card sx={{ border: '1px solid #e4ebf5' }}>
                <CardContent>
                  <Typography variant="h6" fontWeight={800} gutterBottom>
                    Communication history
                  </Typography>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Channel</TableCell>
                        <TableCell>Recipient</TableCell>
                        <TableCell>Subject</TableCell>
                        <TableCell>Sent</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {comms.map((c) => (
                        <TableRow key={c.id}>
                          <TableCell>{c.channel}</TableCell>
                          <TableCell>{c.recipient}</TableCell>
                          <TableCell>{c.subject}</TableCell>
                          <TableCell>{new Date(c.sentAt).toLocaleString()}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Card sx={{ border: '1px solid #e4ebf5' }}>
                <CardContent>
                  <Typography variant="h6" fontWeight={800} gutterBottom>
                    Message templates
                  </Typography>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Name</TableCell>
                        <TableCell>Channel</TableCell>
                        <TableCell>Subject</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {templates.map((t) => (
                        <TableRow key={t.id}>
                          <TableCell>{t.name}</TableCell>
                          <TableCell>
                            <Chip label={t.channel} size="small" />
                          </TableCell>
                          <TableCell>{t.subject}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}
      </Box>
    </RequirePermission>
  );
};

export default NotificationsHub;
