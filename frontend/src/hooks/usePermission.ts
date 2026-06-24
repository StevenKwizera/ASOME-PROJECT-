import { useAuth } from '../contexts/AuthContext';
import { roleHasPermission } from '../data/accessControlStore';

export const usePermission = () => {
  const { user } = useAuth();
  const role = user?.role ?? '';

  const has = (code: string) => (role ? roleHasPermission(role, code) : false);
  const hasAny = (codes: string[]) => codes.some((c) => has(c));
  const hasAll = (codes: string[]) => codes.every((c) => has(c));

  return { role, has, hasAny, hasAll, isAdmin: role === 'admin' };
};
