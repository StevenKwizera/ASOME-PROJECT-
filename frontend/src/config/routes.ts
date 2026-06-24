export interface RoutePermission {
  path: string;
  permission?: string;
  anyOf?: string[];
}

export const ROUTE_PERMISSIONS: RoutePermission[] = [
  { path: '/dashboard', permission: 'dashboard:view' },
  { path: '/profile', permission: 'profile:manage' },
  { path: '/sessions', permission: 'sessions:manage' },
  { path: '/users', permission: 'users:manage' },
  { path: '/students', permission: 'students:manage' },
  { path: '/student-profile', anyOf: ['profile:manage', 'students:manage'] },
  { path: '/residences', permission: 'residences:manage' },
  { path: '/rooms', permission: 'residences:manage' },
  { path: '/allocation', permission: 'allocation:manage' },
  { path: '/occupancy', permission: 'occupancy:view' },
  { path: '/billing', anyOf: ['billing:manage', 'billing:view'] },
  { path: '/maintenance', anyOf: ['maintenance:manage', 'maintenance:submit'] },
  { path: '/permissions', anyOf: ['permissions:approve', 'permissions:submit'] },
  { path: '/sickbay', anyOf: ['sickbay:manage', 'sickbay:forward'] },
  { path: '/attendance', anyOf: ['attendance:manage', 'attendance:view'] },
  { path: '/notifications', anyOf: ['notifications:manage', 'notifications:view'] },
  { path: '/announcements', permission: 'notifications:view' },
  { path: '/reports', permission: 'reports:generate' },
  { path: '/security', permission: 'audit:view' },
  { path: '/settings', permission: 'settings:manage' },
];

export const getRoutePermission = (pathname: string) =>
  ROUTE_PERMISSIONS.find((r) => pathname === r.path || pathname.startsWith(`${r.path}/`));
