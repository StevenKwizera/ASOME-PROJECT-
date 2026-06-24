import React, { useMemo, useState } from 'react';
import { Box, Grid, Chip, Typography } from '@mui/material';
import {
  People,
  MeetingRoom,
  AttachMoney,
  Build,
  Assignment,
  LocalHospital,
  EventAvailable,
  Security,
  ReceiptLong,
  Engineering,
} from '@mui/icons-material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { formatCurrency } from '../data/adminMockData';
import { useAuth } from '../contexts/AuthContext';
import { usePermission } from '../hooks/usePermission';
import { useDatabase } from '../hooks/useDatabase';
import { ROLE_WELCOME } from '../config/navigation';
import { ROLE_TASKS } from '../config/roleTasks';
import { UserRole } from '../types';
import { getLinkedStudent } from '../utils/studentLink';
import { DashboardHeader, MetricCard, QuickActions, DataPanel, ListRow } from '../components/Dashboard/DashboardUI';
import RequirePermission from '../components/auth/RequirePermission';

const PIE_COLORS = ['#0f3f7a', '#2f6bd8', '#1f8a5b', '#c97d1b'];

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const { role } = usePermission();
  const { db, refresh } = useDatabase();
  const [refreshing, setRefreshing] = useState(false);
  const welcome = ROLE_WELCOME[(role as UserRole) || 'admin'];
  const tasks = ROLE_TASKS[(role as UserRole) || 'admin'];
  const linkedStudent = getLinkedStudent(user);

  const stats = useMemo(() => {
    const cap = db.rooms.reduce((s, r) => s + r.capacity, 0);
    const occ = db.rooms.reduce((s, r) => s + r.currentOccupancy, 0);
    const occupancyRate = cap ? Math.round((occ / cap) * 100) : 0;
    const pendingMaint = db.maintenance.filter((m) => m.status === 'pending').length;
    const openWorkOrders = db.workOrders.filter((w) => w.status !== 'completed').length;
    const pendingPerms = db.permissions.filter((p) => p.status === 'pending').length;
    const paid = db.payments.filter((p) => p.status === 'paid').reduce((s, p) => s + p.amount, 0);
    const outstanding = db.payments.filter((p) => p.status !== 'paid').reduce((s, p) => s + p.amount, 0);
    const attendanceRate = db.attendance.length
      ? Math.round((db.attendance.filter((a) => a.status === 'present' || a.status === 'excused').length / db.attendance.length) * 100)
      : 0;
    const myPayments = linkedStudent ? db.payments.filter((p) => p.studentId === linkedStudent.id) : [];
    const myMaint = linkedStudent ? db.maintenance.filter((m) => m.studentId === linkedStudent.id) : [];
    const myPerms = linkedStudent ? db.permissions.filter((p) => p.studentId === linkedStudent.id) : [];
    const myAttendance = linkedStudent ? db.attendance.filter((a) => a.studentId === linkedStudent.id) : [];

    return {
      occupancyRate,
      pendingMaint,
      openWorkOrders,
      pendingPerms,
      paid,
      outstanding,
      attendanceRate,
      myPayments,
      myMaint,
      myPerms,
      myAttendance,
      occupied: db.rooms.filter((r) => r.status === 'occupied').length,
      available: db.rooms.filter((r) => r.status === 'available').length,
    };
  }, [db, linkedStudent]);

  const handleRefresh = () => {
    setRefreshing(true);
    refresh();
    window.setTimeout(() => setRefreshing(false), 600);
  };

  const roleMetrics = () => {
    switch (role) {
      case 'student':
        return (
          <>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}><MetricCard label="My room" value={linkedStudent?.roomAssignment?.roomId?.split('-').pop() ?? '—'} hint="Assigned residence" icon={<MeetingRoom />} color="#0f3f7a" /></Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}><MetricCard label="Payments" value={stats.myPayments.length} hint={`${stats.myPayments.filter((p) => p.status !== 'paid').length} pending`} icon={<AttachMoney />} color="#1b7fb7" /></Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}><MetricCard label="Requests" value={stats.myMaint.filter((m) => m.status === 'pending').length} hint="Open maintenance" icon={<Build />} color="#c97d1b" /></Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}><MetricCard label="Permissions" value={stats.myPerms.filter((p) => p.status === 'pending').length} hint="Awaiting approval" icon={<Assignment />} color="#1f8a5b" /></Grid>
          </>
        );
      case 'floor_leader':
        return (
          <>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}><MetricCard label="Attendance" value={`${stats.attendanceRate}%`} hint="Floor presence rate" icon={<EventAvailable />} color="#1f8a5b" progress={stats.attendanceRate} /></Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}><MetricCard label="Pending approvals" value={stats.pendingPerms} hint="Leave & movement" icon={<Assignment />} color="#0f3f7a" /></Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}><MetricCard label="Occupancy" value={`${stats.occupancyRate}%`} hint="Residence capacity" icon={<MeetingRoom />} color="#2f6bd8" progress={stats.occupancyRate} /></Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}><MetricCard label="Maintenance" value={stats.pendingMaint} hint="Floor issues" icon={<Build />} color="#c97d1b" /></Grid>
          </>
        );
      case 'monitor':
        return (
          <>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}><MetricCard label="Students" value={db.students.length} hint="Registered residents" icon={<People />} color="#0f3f7a" /></Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}><MetricCard label="Occupancy" value={`${stats.occupancyRate}%`} hint={`${stats.occupied} rooms filled`} icon={<MeetingRoom />} color="#2f6bd8" progress={stats.occupancyRate} /></Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}><MetricCard label="Waiting list" value={db.waitingList.filter((w) => w.status === 'waiting').length} hint="Room requests" icon={<Assignment />} color="#1f8a5b" /></Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}><MetricCard label="Maintenance" value={stats.pendingMaint} hint="Needs review" icon={<Build />} color="#c97d1b" /></Grid>
          </>
        );
      case 'maintenance_staff':
        return (
          <>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}><MetricCard label="Open work orders" value={stats.openWorkOrders || stats.pendingMaint} hint="Assigned to you" icon={<Engineering />} color="#c97d1b" /></Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}><MetricCard label="In progress" value={db.maintenance.filter((m) => m.status === 'in_progress').length} hint="Active repairs" icon={<Build />} color="#2f6bd8" /></Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}><MetricCard label="Completed" value={db.maintenance.filter((m) => m.status === 'completed').length} hint="This period" icon={<Build />} color="#1f8a5b" /></Grid>
          </>
        );
      case 'sickbay_staff':
        return (
          <>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}><MetricCard label="Visits today" value={db.sickbay.filter((s) => s.visitDate.startsWith('2026-04')).length} hint="Registered cases" icon={<LocalHospital />} color="#1b7fb7" /></Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}><MetricCard label="Referrals pending" value={db.sickbay.filter((s) => s.referralDecision === 'pending').length} hint="Awaiting decision" icon={<LocalHospital />} color="#c97d1b" /></Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}><MetricCard label="Under observation" value={db.sickbay.filter((s) => s.status === 'under_observation').length} hint="Follow-up required" icon={<LocalHospital />} color="#0f3f7a" /></Grid>
          </>
        );
      case 'finance_officer':
        return (
          <>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}><MetricCard label="Collected" value={formatCurrency(stats.paid)} hint="Paid invoices" icon={<ReceiptLong />} color="#1f8a5b" /></Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}><MetricCard label="Outstanding" value={formatCurrency(stats.outstanding)} hint="Pending & overdue" icon={<AttachMoney />} color="#c97d1b" /></Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}><MetricCard label="Invoices" value={db.payments.length} hint="Active records" icon={<ReceiptLong />} color="#0f3f7a" /></Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}><MetricCard label="Fee structures" value={db.fees.filter((f) => f.active).length} hint="Configured fees" icon={<AttachMoney />} color="#2f6bd8" /></Grid>
          </>
        );
      default:
        return (
          <>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}><MetricCard label="Students" value={db.students.length} hint="All residents" icon={<People />} color="#0f3f7a" /></Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}><MetricCard label="Occupancy" value={`${stats.occupancyRate}%`} hint={`${stats.available} rooms free`} icon={<MeetingRoom />} color="#2f6bd8" progress={stats.occupancyRate} /></Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}><MetricCard label="Revenue" value={formatCurrency(stats.paid)} hint="Collected fees" icon={<AttachMoney />} color="#1f8a5b" /></Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}><MetricCard label="Security events" value={db.notifications.filter((n) => !n.read).length} hint="Unread alerts" icon={<Security />} color="#c97d1b" /></Grid>
          </>
        );
    }
  };

  const chartData = [
    { name: 'Occupied', value: stats.occupied },
    { name: 'Available', value: stats.available },
    { name: 'Maint.', value: db.rooms.filter((r) => r.status === 'maintenance').length },
  ];

  const paymentChart = [
    { label: 'Paid', value: db.payments.filter((p) => p.status === 'paid').length },
    { label: 'Pending', value: db.payments.filter((p) => p.status === 'pending').length },
    { label: 'Overdue', value: db.payments.filter((p) => p.status === 'overdue').length },
  ];

  const recentList = role === 'student' && linkedStudent
    ? [
        ...stats.myMaint.slice(0, 2).map((m) => ({ primary: 'Maintenance', secondary: m.description, chip: m.status, chipColor: 'warning' as const })),
        ...stats.myPerms.slice(0, 2).map((p) => ({ primary: 'Permission', secondary: p.reason, chip: p.status, chipColor: p.status === 'approved' ? 'success' as const : 'warning' as const })),
      ]
    : db.maintenance.slice(0, 4).map((m) => ({
        primary: m.category,
        secondary: m.description,
        chip: m.status,
        chipColor: (m.status === 'completed' ? 'success' : m.status === 'pending' ? 'warning' : 'info') as 'success' | 'warning' | 'info',
      }));

  return (
    <RequirePermission permission="dashboard:view">
      <Box>
        <DashboardHeader
          greeting={`Good day, ${user?.firstName ?? 'User'}`}
          title={welcome.title}
          subtitle={welcome.subtitle}
          roleLabel={role.replace(/_/g, ' ')}
          onRefresh={handleRefresh}
          refreshing={refreshing}
        />

        <QuickActions actions={tasks} />

        <Grid container spacing={2.5} sx={{ mb: 3 }}>
          {roleMetrics()}
        </Grid>

        <Grid container spacing={2.5}>
          {(role === 'admin' || role === 'monitor' || role === 'floor_leader') && (
            <Grid size={{ xs: 12, md: 7 }}>
              <DataPanel title="Occupancy snapshot" subtitle="Live data from ARMS database">
                <Box sx={{ height: 280 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#eef4fb" />
                      <XAxis dataKey="name" />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="value" fill="#0f3f7a" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              </DataPanel>
            </Grid>
          )}

          {(role === 'admin' || role === 'finance_officer') && (
            <Grid size={{ xs: 12, md: 5 }}>
              <DataPanel title="Payment breakdown" subtitle="Stored billing records">
                <Box sx={{ height: 280 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={paymentChart} dataKey="value" nameKey="label" innerRadius={60} outerRadius={100} paddingAngle={3}>
                        {paymentChart.map((_, i) => (
                          <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </Box>
              </DataPanel>
            </Grid>
          )}

          <Grid size={{ xs: 12, md: role === 'student' || role === 'maintenance_staff' ? 12 : 6 }}>
            <DataPanel
              title={role === 'student' ? 'My recent activity' : 'Recent records'}
              subtitle="Retrieved from local ARMS database"
              action={<Chip size="small" label="Live" color="success" variant="outlined" />}
            >
              {recentList.length === 0 ? (
                <Typography variant="body2" color="text.secondary">No records yet.</Typography>
              ) : (
                recentList.map((row, i) => (
                  <ListRow key={i} primary={row.primary} secondary={row.secondary} chip={row.chip} chipColor={row.chipColor} />
                ))
              )}
            </DataPanel>
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <DataPanel title="Active announcements" subtitle={`${db.announcements.filter((a) => a.isActive).length} published`}>
              {db.announcements.filter((a) => a.isActive).slice(0, 4).map((a) => (
                <ListRow key={a.id} primary={a.title} secondary={a.content.slice(0, 60)} chip={a.type} />
              ))}
            </DataPanel>
          </Grid>
        </Grid>

        <Box sx={{ mt: 2, textAlign: 'right' }}>
          <Typography variant="caption" color="text.secondary">
            Data source: ARMS Database (local persistence) · Version {db.version}
          </Typography>
        </Box>
      </Box>
    </RequirePermission>
  );
};

export default Dashboard;
