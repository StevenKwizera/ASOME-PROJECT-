import { AuditLogEntry, LoginActivity } from '../types';

const AUDIT_KEY = 'arms-audit-logs';
const LOGIN_KEY = 'arms-login-activity';

const load = <T,>(key: string): T[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
};

const save = <T,>(key: string, items: T[]) => {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(key, JSON.stringify(items.slice(0, 500)));
};

export const logAudit = (entry: Omit<AuditLogEntry, 'id' | 'timestamp'>) => {
  const logs = load<AuditLogEntry>(AUDIT_KEY);
  const record: AuditLogEntry = {
    ...entry,
    id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
  };
  save(AUDIT_KEY, [record, ...logs]);
  return record;
};

export const loadAuditLogs = () => load<AuditLogEntry>(AUDIT_KEY);

export const logLoginActivity = (entry: Omit<LoginActivity, 'id' | 'timestamp'>) => {
  const logs = load<LoginActivity>(LOGIN_KEY);
  const record: LoginActivity = {
    ...entry,
    id: `login-${Date.now()}`,
    timestamp: new Date().toISOString(),
  };
  save(LOGIN_KEY, [record, ...logs]);
  return record;
};

export const loadLoginActivity = () => load<LoginActivity>(LOGIN_KEY);
