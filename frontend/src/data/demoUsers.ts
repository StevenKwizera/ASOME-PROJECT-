import { User } from '../types';

export const DEMO_USER_STORE_KEY = 'asome-demo-users';
export const DEMO_PASSWORD = 'ASOME@2026';
export const MFA_CODE_DEMO = '123456';

export const defaultDemoUsers: User[] = [
  { id: 'user-admin', username: 'herveh@asome.health', email: 'herveh@asome.health', role: 'admin', firstName: 'Herve', lastName: 'H', canLogin: true, status: 'active', mfaEnabled: false },
  { id: 'user-student', username: 'princen@asome.health', email: 'princen@asome.health', role: 'student', firstName: 'Princen', lastName: 'N', canLogin: true, status: 'active', mfaEnabled: false, studentId: 'MD/0001/21' },
  { id: 'user-floor-leader', username: 'felis@asome.health', email: 'felis@asome.health', role: 'floor_leader', firstName: 'Felis', lastName: 'M', canLogin: true, status: 'active', assignedFloor: 2, assignedResidenceId: 'res-1' },
  { id: 'user-monitor-female', username: 'florance@asome.health', email: 'florance@asome.health', role: 'monitor', firstName: 'Florance', lastName: 'Female', canLogin: true, status: 'active' },
  { id: 'user-monitor-male', username: 'jerome@asome.health', email: 'jerome@asome.health', role: 'monitor', firstName: 'Jerome', lastName: 'Male', canLogin: true, status: 'active' },
  { id: 'user-sickbay', username: 'nurse@asome.health', email: 'nurse@asome.health', role: 'sickbay_staff', firstName: 'Aline', lastName: 'Nurse', canLogin: true, status: 'active' },
  { id: 'user-maintenance', username: 'maint@asome.health', email: 'maint@asome.health', role: 'maintenance_staff', firstName: 'Eric', lastName: 'Tech', canLogin: true, status: 'active' },
  { id: 'user-finance', username: 'finance@asome.health', email: 'finance@asome.health', role: 'finance_officer', firstName: 'Grace', lastName: 'Finance', canLogin: true, status: 'active' },
];

const normalizeEmail = (value: string) => value.trim().toLowerCase();

export const seedDemoUsers = () => {
  if (typeof window === 'undefined') return defaultDemoUsers;
  const existing = window.localStorage.getItem(DEMO_USER_STORE_KEY);
  if (!existing) {
    window.localStorage.setItem(DEMO_USER_STORE_KEY, JSON.stringify(defaultDemoUsers));
    return defaultDemoUsers;
  }
  try {
    const parsed = JSON.parse(existing) as User[];
    const merged = defaultDemoUsers.map((def) => parsed.find((u) => u.id === def.id) ?? def);
    const extras = parsed.filter((u) => !defaultDemoUsers.some((d) => d.id === u.id));
    return [...merged, ...extras];
  } catch {
    window.localStorage.setItem(DEMO_USER_STORE_KEY, JSON.stringify(defaultDemoUsers));
    return defaultDemoUsers;
  }
};

export const resetDemoUsers = () => {
  if (typeof window === 'undefined') return defaultDemoUsers;
  window.localStorage.setItem(DEMO_USER_STORE_KEY, JSON.stringify(defaultDemoUsers));
  return defaultDemoUsers;
};

export const loadDemoUsers = (): User[] => {
  if (typeof window === 'undefined') return defaultDemoUsers;
  try {
    const raw = window.localStorage.getItem(DEMO_USER_STORE_KEY);
    if (!raw) return seedDemoUsers();
    const parsed = JSON.parse(raw) as User[];
    return Array.isArray(parsed) ? parsed : defaultDemoUsers;
  } catch {
    return defaultDemoUsers;
  }
};

export const persistDemoUsers = (users: User[]) => {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(DEMO_USER_STORE_KEY, JSON.stringify(users));
};

export const findDemoUserByLogin = (login: string, users: User[]) => {
  const normalized = normalizeEmail(login);
  return users.find((user) => normalizeEmail(user.email) === normalized || normalizeEmail(user.username) === normalized);
};
