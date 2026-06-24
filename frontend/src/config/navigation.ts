import React from 'react';
import { roleHasPermission } from '../data/accessControlStore';
import { UserRole } from '../types';
import {
  Dashboard,
  People,
  MeetingRoom,
  Apartment,
  Insights,
  AssignmentInd,
  AttachMoney,
  Build,
  Assignment,
  LocalHospital,
  EventAvailable,
  Announcement,
  Notifications,
  Report,
  Security,
  Settings,
  Person,
  Group,
} from '@mui/icons-material';

export interface NavItem {
  text: string;
  path: string;
  icon: React.ReactElement;
  permission?: string;
  permissions?: string[];
  roles?: UserRole[];
  badge?: number;
}

export const NAV_ITEMS: NavItem[] = [
  { text: 'Dashboard', path: '/dashboard', icon: React.createElement(Dashboard), permission: 'dashboard:view' },
  { text: 'My Profile', path: '/profile', icon: React.createElement(Person), permission: 'profile:manage' },
  { text: 'My Residence', path: '/student-profile', icon: React.createElement(MeetingRoom), permission: 'profile:manage', roles: ['student'] },
  { text: 'Users', path: '/users', icon: React.createElement(Group), permission: 'users:manage' },
  { text: 'Students', path: '/students', icon: React.createElement(People), permission: 'students:manage' },
  { text: 'Residences', path: '/residences', icon: React.createElement(Apartment), permission: 'residences:manage' },
  { text: 'Rooms', path: '/rooms', icon: React.createElement(MeetingRoom), permission: 'residences:manage' },
  { text: 'Allocation', path: '/allocation', icon: React.createElement(AssignmentInd), permission: 'allocation:manage' },
  { text: 'Occupancy', path: '/occupancy', icon: React.createElement(Insights), permission: 'occupancy:view' },
  { text: 'Billing', path: '/billing', icon: React.createElement(AttachMoney), permissions: ['billing:manage', 'billing:view'] },
  { text: 'Maintenance', path: '/maintenance', icon: React.createElement(Build), permissions: ['maintenance:manage', 'maintenance:submit'] },
  { text: 'Permissions', path: '/permissions', icon: React.createElement(Assignment), permissions: ['permissions:approve', 'permissions:submit'] },
  { text: 'Sickbay', path: '/sickbay', icon: React.createElement(LocalHospital), permissions: ['sickbay:manage', 'sickbay:forward'] },
  { text: 'Attendance', path: '/attendance', icon: React.createElement(EventAvailable), permissions: ['attendance:manage', 'attendance:view'] },
  { text: 'Notifications', path: '/notifications', icon: React.createElement(Notifications), permissions: ['notifications:manage', 'notifications:view'] },
  { text: 'Announcements', path: '/announcements', icon: React.createElement(Announcement), permission: 'notifications:view' },
  { text: 'Reports', path: '/reports', icon: React.createElement(Report), permission: 'reports:generate' },
  { text: 'Security & Audit', path: '/security', icon: React.createElement(Security), permission: 'audit:view' },
  { text: 'Settings', path: '/settings', icon: React.createElement(Settings), permission: 'settings:manage' },
];

export const canAccessNav = (role: string, item: NavItem): boolean => {
  if (item.roles && !item.roles.includes(role as UserRole)) return false;
  if (item.permissions) return item.permissions.some((p) => roleHasPermission(role, p));
  if (item.permission) return roleHasPermission(role, item.permission);
  return true;
};

export const ROLE_WELCOME: Record<UserRole, { title: string; subtitle: string }> = {
  admin: { title: 'Administrator workspace', subtitle: 'Full system oversight, users, security, and reporting.' },
  student: { title: 'Student portal', subtitle: 'View your room, payments, submit requests, and track attendance.' },
  floor_leader: { title: 'Floor leader desk', subtitle: 'Mark attendance, approve requests, and monitor your floor.' },
  monitor: { title: 'Residence monitor console', subtitle: 'Manage students, rooms, allocations, and residence operations.' },
  sickbay_staff: { title: 'Sickbay operations', subtitle: 'Register visits, record treatments, and manage referrals.' },
  maintenance_staff: { title: 'Maintenance workspace', subtitle: 'Receive work orders and update repair status.' },
  finance_officer: { title: 'Finance desk', subtitle: 'Manage fees, invoices, payments, and financial reports.' },
};
