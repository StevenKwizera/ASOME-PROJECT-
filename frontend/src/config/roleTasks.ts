import { UserRole } from '../types';

export interface RoleTask {
  label: string;
  path: string;
  description: string;
}

export const ROLE_TASKS: Record<UserRole, RoleTask[]> = {
  admin: [
    { label: 'Manage users', path: '/users', description: 'Accounts, roles, and access' },
    { label: 'Security audit', path: '/security', description: 'Logs and compliance' },
    { label: 'System settings', path: '/settings', description: 'RBAC and configuration' },
    { label: 'Reports', path: '/reports', description: 'Export operational data' },
    { label: 'Occupancy', path: '/occupancy', description: 'Capacity utilization' },
    { label: 'Allocation', path: '/allocation', description: 'Room assignments' },
  ],
  student: [
    { label: 'My residence', path: '/student-profile', description: 'Room and profile details' },
    { label: 'My payments', path: '/billing', description: 'Invoices and balances' },
    { label: 'Maintenance', path: '/maintenance', description: 'Submit repair requests' },
    { label: 'Permissions', path: '/permissions', description: 'Leave and movement requests' },
    { label: 'Attendance', path: '/attendance', description: 'View your records' },
    { label: 'Announcements', path: '/announcements', description: 'Residence notices' },
  ],
  floor_leader: [
    { label: 'Mark attendance', path: '/attendance', description: 'Evening roll call' },
    { label: 'Approve requests', path: '/permissions', description: 'Leave and movement' },
    { label: 'Occupancy', path: '/occupancy', description: 'Floor capacity view' },
    { label: 'Sickbay forward', path: '/sickbay', description: 'Escalate health cases' },
    { label: 'Maintenance', path: '/maintenance', description: 'Report floor issues' },
    { label: 'Announcements', path: '/announcements', description: 'Read policy updates' },
  ],
  monitor: [
    { label: 'Students', path: '/students', description: 'Resident directory' },
    { label: 'Allocation', path: '/allocation', description: 'Assign and transfer rooms' },
    { label: 'Residences', path: '/residences', description: 'Blocks and floors' },
    { label: 'Attendance', path: '/attendance', description: 'Review presence' },
    { label: 'Announcements', path: '/announcements', description: 'Publish notices' },
    { label: 'Reports', path: '/reports', description: 'Operational exports' },
  ],
  sickbay_staff: [
    { label: 'Patient records', path: '/sickbay', description: 'Register and treat' },
    { label: 'Referrals', path: '/sickbay', description: 'Hospital decisions' },
    { label: 'Health reports', path: '/reports', description: 'Medical summaries' },
    { label: 'Announcements', path: '/announcements', description: 'Health advisories' },
  ],
  maintenance_staff: [
    { label: 'Work orders', path: '/maintenance', description: 'Assigned repairs' },
    { label: 'Update status', path: '/maintenance', description: 'Progress and completion' },
    { label: 'Notifications', path: '/notifications', description: 'Urgent alerts' },
  ],
  finance_officer: [
    { label: 'Billing', path: '/billing', description: 'Fees and invoices' },
    { label: 'Record payments', path: '/billing', description: 'Receipts and balances' },
    { label: 'Financial reports', path: '/reports', description: 'Revenue exports' },
    { label: 'Announcements', path: '/announcements', description: 'Payment notices' },
  ],
};
