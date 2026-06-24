export interface PermissionDefinition {
  id: string;
  code: string;
  name: string;
  description: string;
}

export interface RoleDefinition {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  builtIn?: boolean;
}

const ROLE_STORE_KEY = 'asome-role-definitions';
const PERMISSION_STORE_KEY = 'asome-permission-definitions';

export const defaultPermissions: PermissionDefinition[] = [
  { id: 'p1', code: 'dashboard:view', name: 'View Dashboard', description: 'Access role-based dashboard.' },
  { id: 'p2', code: 'users:manage', name: 'Manage Users', description: 'Create, edit, suspend users.' },
  { id: 'p3', code: 'profile:manage', name: 'Manage Profile', description: 'Edit own profile and security.' },
  { id: 'p4', code: 'sessions:manage', name: 'Manage Sessions', description: 'View and revoke sessions.' },
  { id: 'p5', code: 'residences:manage', name: 'Manage Residences', description: 'Manage blocks, floors, rooms.' },
  { id: 'p6', code: 'occupancy:view', name: 'View Occupancy', description: 'Occupancy dashboards and reports.' },
  { id: 'p7', code: 'students:manage', name: 'Manage Students', description: 'Student directory and records.' },
  { id: 'p8', code: 'allocation:manage', name: 'Manage Allocation', description: 'Room assign, transfer, waiting list.' },
  { id: 'p9', code: 'billing:manage', name: 'Manage Billing', description: 'Fees, invoices, payments.' },
  { id: 'p10', code: 'billing:view', name: 'View Billing', description: 'View own payment status.' },
  { id: 'p11', code: 'maintenance:submit', name: 'Submit Maintenance', description: 'Submit maintenance requests.' },
  { id: 'p12', code: 'maintenance:manage', name: 'Manage Maintenance', description: 'Work orders and assignments.' },
  { id: 'p13', code: 'attendance:manage', name: 'Manage Attendance', description: 'Mark and review attendance.' },
  { id: 'p14', code: 'attendance:view', name: 'View Attendance', description: 'View own attendance records.' },
  { id: 'p15', code: 'permissions:submit', name: 'Submit Permissions', description: 'Submit leave and movement requests.' },
  { id: 'p16', code: 'permissions:approve', name: 'Approve Permissions', description: 'Approve or reject requests.' },
  { id: 'p17', code: 'sickbay:manage', name: 'Manage Sickbay', description: 'Patient records and referrals.' },
  { id: 'p18', code: 'sickbay:forward', name: 'Forward Sickbay', description: 'Forward cases to sickbay staff.' },
  { id: 'p19', code: 'notifications:manage', name: 'Manage Notifications', description: 'Send alerts and announcements.' },
  { id: 'p20', code: 'notifications:view', name: 'View Notifications', description: 'Receive notifications.' },
  { id: 'p21', code: 'reports:generate', name: 'Generate Reports', description: 'Generate and export reports.' },
  { id: 'p22', code: 'audit:view', name: 'View Audit Logs', description: 'Security and audit monitoring.' },
  { id: 'p23', code: 'settings:manage', name: 'Manage Settings', description: 'System configuration and RBAC.' },
  { id: 'p24', code: 'violations:manage', name: 'Manage Violations', description: 'Policy violations and discipline.' },
];

const allCodes = defaultPermissions.map((p) => p.code);

export const defaultRoles: RoleDefinition[] = [
  { id: 'role-admin', name: 'admin', description: 'Full system management.', permissions: [...allCodes], builtIn: true },
  {
    id: 'role-student',
    name: 'student',
    description: 'Resident student.',
    permissions: ['dashboard:view', 'profile:manage', 'billing:view', 'maintenance:submit', 'permissions:submit', 'attendance:view', 'notifications:view'],
    builtIn: true,
  },
  {
    id: 'role-floor-leader',
    name: 'floor_leader',
    description: 'Floor operations.',
    permissions: ['dashboard:view', 'profile:manage', 'attendance:manage', 'permissions:approve', 'sickbay:forward', 'notifications:view', 'occupancy:view', 'maintenance:submit'],
    builtIn: true,
  },
  {
    id: 'role-monitor',
    name: 'monitor',
    description: 'Residence monitor.',
    permissions: ['dashboard:view', 'students:manage', 'allocation:manage', 'residences:manage', 'occupancy:view', 'attendance:manage', 'permissions:approve', 'notifications:manage', 'reports:generate', 'maintenance:manage'],
    builtIn: true,
  },
  {
    id: 'role-sickbay',
    name: 'sickbay_staff',
    description: 'Sickbay staff.',
    permissions: ['dashboard:view', 'profile:manage', 'sickbay:manage', 'reports:generate', 'notifications:view'],
    builtIn: true,
  },
  {
    id: 'role-maintenance',
    name: 'maintenance_staff',
    description: 'Maintenance staff.',
    permissions: ['dashboard:view', 'profile:manage', 'maintenance:manage', 'notifications:view'],
    builtIn: true,
  },
  {
    id: 'role-finance',
    name: 'finance_officer',
    description: 'Finance officer.',
    permissions: ['dashboard:view', 'profile:manage', 'billing:manage', 'reports:generate', 'notifications:view'],
    builtIn: true,
  },
];

const mergeBuiltInRoles = (stored: RoleDefinition[]): RoleDefinition[] => {
  const merged = stored.map((role) => {
    const builtIn = defaultRoles.find((d) => d.id === role.id && d.builtIn);
    if (builtIn) return { ...builtIn, description: role.description || builtIn.description };
    return role;
  });
  const missing = defaultRoles.filter((d) => d.builtIn && !merged.some((r) => r.id === d.id));
  return [...merged, ...missing];
};

const loadOrSeed = <T,>(key: string, fallback: T): T => {
  if (typeof window === 'undefined') return fallback;
  const raw = window.localStorage.getItem(key);
  if (!raw) {
    window.localStorage.setItem(key, JSON.stringify(fallback));
    return fallback;
  }
  try {
    return JSON.parse(raw) as T;
  } catch {
    window.localStorage.setItem(key, JSON.stringify(fallback));
    return fallback;
  }
};

export const loadPermissions = () => loadOrSeed(PERMISSION_STORE_KEY, defaultPermissions);
export const loadRoles = () => {
  const stored = loadOrSeed(ROLE_STORE_KEY, defaultRoles);
  const merged = mergeBuiltInRoles(stored);
  if (typeof window !== 'undefined') window.localStorage.setItem(ROLE_STORE_KEY, JSON.stringify(merged));
  return merged;
};
export const savePermissions = (permissions: PermissionDefinition[]) => {
  if (typeof window !== 'undefined') window.localStorage.setItem(PERMISSION_STORE_KEY, JSON.stringify(permissions));
  return permissions;
};
export const saveRoles = (roles: RoleDefinition[]) => {
  if (typeof window !== 'undefined') window.localStorage.setItem(ROLE_STORE_KEY, JSON.stringify(roles));
  return roles;
};
export const resetPermissions = () => savePermissions(defaultPermissions);
export const resetRoles = () => saveRoles(defaultRoles);

export const getPermissionsForRole = (roleName: string): string[] => {
  const roles = loadRoles();
  const role = roles.find((r) => r.name === roleName);
  return role?.permissions ?? [];
};

export const roleHasPermission = (roleName: string, code: string) => getPermissionsForRole(roleName).includes(code);
