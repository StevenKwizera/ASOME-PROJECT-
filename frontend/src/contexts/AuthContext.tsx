import React, { createContext, useContext, useReducer, useEffect, useCallback, ReactNode } from 'react';
import { User, SessionInfo } from '../types';
import { DEMO_PASSWORD, MFA_CODE_DEMO, findDemoUserByLogin, loadDemoUsers, persistDemoUsers, resetDemoUsers, seedDemoUsers } from '../data/demoUsers';
import { armsStore } from '../data/armsStore';
import { logAudit, logLoginActivity } from '../utils/audit';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
  mfaRequired: boolean;
  sessionExpiresAt: number | null;
}

interface AuthContextType extends AuthState {
  login: (username: string, password: string) => Promise<void>;
  verifyMfa: (code: string) => Promise<void>;
  logout: () => void;
  clearError: () => void;
  users: User[];
  saveUser: (user: User) => User[];
  deleteUser: (userId: string) => User[];
  resetUsers: () => User[];
  updateProfile: (updates: Partial<User>) => void;
  requestPasswordReset: (email: string) => Promise<string>;
  resetPassword: (token: string, newPassword: string) => Promise<void>;
  sessions: SessionInfo[];
  revokeSession: (id: string) => void;
  extendSession: () => void;
  changePassword: (current: string, next: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const SESSION_TIMEOUT_MS = 30 * 60 * 1000;

type AuthAction =
  | { type: 'INIT' }
  | { type: 'LOGIN_START' }
  | { type: 'MFA_REQUIRED'; payload: User }
  | { type: 'LOGIN_SUCCESS'; payload: User }
  | { type: 'LOGIN_FAILURE'; payload: string }
  | { type: 'LOGOUT' }
  | { type: 'CLEAR_ERROR' }
  | { type: 'UPDATE_USER'; payload: User };

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  loading: true,
  error: null,
  mfaRequired: false,
  sessionExpiresAt: null,
};

const authReducer = (state: AuthState, action: AuthAction): AuthState => {
  switch (action.type) {
    case 'INIT':
      return { ...state, loading: false };
    case 'LOGIN_START':
      return { ...state, loading: true, error: null };
    case 'MFA_REQUIRED':
      return { ...state, user: action.payload, mfaRequired: true, loading: false, error: null };
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        loading: false,
        error: null,
        mfaRequired: false,
        sessionExpiresAt: Date.now() + SESSION_TIMEOUT_MS,
      };
    case 'LOGIN_FAILURE':
      return { ...initialState, loading: false, error: action.payload };
    case 'LOGOUT':
      return { ...initialState, loading: false };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    case 'UPDATE_USER':
      return { ...state, user: action.payload };
    default:
      return state;
  }
};

const defaultSessions = (): SessionInfo[] => [
  { id: 'sess-current', device: 'Chrome on Windows', location: 'Kigali, RW', lastActive: new Date().toISOString(), current: true },
  { id: 'sess-mobile', device: 'Mobile Safari', location: 'Kigali, RW', lastActive: new Date(Date.now() - 86400000).toISOString(), current: false },
];

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);
  const [users, setUsers] = React.useState<User[]>(() => seedDemoUsers());
  const [sessions, setSessions] = React.useState<SessionInfo[]>(defaultSessions);
  const [pendingMfaUser, setPendingMfaUser] = React.useState<User | null>(null);

  const completeLogin = useCallback((user: User) => {
    localStorage.setItem('authToken', `arms-${user.id}`);
    localStorage.setItem('userData', JSON.stringify(user));
    localStorage.setItem('sessionExpiresAt', String(Date.now() + SESSION_TIMEOUT_MS));
    const updated = { ...user, lastLogin: new Date().toISOString() };
    dispatch({ type: 'LOGIN_SUCCESS', payload: updated });
    logLoginActivity({ userId: user.id, email: user.email, success: true });
    logAudit({ userId: user.id, userName: `${user.firstName} ${user.lastName}`, action: 'LOGIN', module: 'Auth', details: 'User signed in', severity: 'info' });
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    const userData = localStorage.getItem('userData');
    const expires = localStorage.getItem('sessionExpiresAt');
    if (token && userData) {
      if (expires && Date.now() > Number(expires)) {
        localStorage.removeItem('authToken');
        localStorage.removeItem('userData');
        localStorage.removeItem('sessionExpiresAt');
      } else {
        try {
          dispatch({ type: 'LOGIN_SUCCESS', payload: JSON.parse(userData) });
        } catch {
          localStorage.removeItem('authToken');
          localStorage.removeItem('userData');
        }
      }
    }
    setUsers(loadDemoUsers());
    dispatch({ type: 'INIT' });
  }, []);

  useEffect(() => {
    if (!state.isAuthenticated || !state.sessionExpiresAt) return;
    const remaining = state.sessionExpiresAt - Date.now();
    if (remaining <= 0) {
      logout();
      return;
    }
    const timer = window.setTimeout(() => logout(), remaining);
    return () => window.clearTimeout(timer);
  }, [state.isAuthenticated, state.sessionExpiresAt]);

  const login = async (username: string, password: string) => {
    dispatch({ type: 'LOGIN_START' });
    await new Promise((r) => setTimeout(r, 400));
    const user = findDemoUserByLogin(username, users);
    if (!user || user.canLogin === false || user.status === 'suspended' || password !== DEMO_PASSWORD) {
      logLoginActivity({ userId: user?.id ?? 'unknown', email: username, success: false });
      dispatch({ type: 'LOGIN_FAILURE', payload: 'Invalid credentials or account suspended' });
      return;
    }
    if (user.mfaEnabled) {
      setPendingMfaUser(user);
      armsStore.setMfaPending(user.id);
      dispatch({ type: 'MFA_REQUIRED', payload: user });
      return;
    }
    completeLogin(user);
  };

  const verifyMfa = async (code: string) => {
    if (!pendingMfaUser) {
      dispatch({ type: 'LOGIN_FAILURE', payload: 'No MFA session' });
      return;
    }
    if (code !== MFA_CODE_DEMO) {
      dispatch({ type: 'LOGIN_FAILURE', payload: 'Invalid verification code' });
      return;
    }
    armsStore.setMfaPending(null);
    completeLogin(pendingMfaUser);
    setPendingMfaUser(null);
  };

  const logout = () => {
    if (state.user) {
      logAudit({ userId: state.user.id, userName: `${state.user.firstName} ${state.user.lastName}`, action: 'LOGOUT', module: 'Auth', details: 'User signed out', severity: 'info' });
    }
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
    localStorage.removeItem('sessionExpiresAt');
    armsStore.setMfaPending(null);
    dispatch({ type: 'LOGOUT' });
  };

  const clearError = () => dispatch({ type: 'CLEAR_ERROR' });

  const saveUser = (user: User) => {
    const existing = users.find((item) => item.id === user.id);
    const nextUser = { ...user, canLogin: existing ? existing.canLogin !== false : false, status: user.status ?? 'active' };
    const nextUsers = existing ? users.map((item) => (item.id === user.id ? nextUser : item)) : [nextUser, ...users];
    persistDemoUsers(nextUsers);
    setUsers(nextUsers);
    logAudit({ userId: state.user?.id ?? 'system', userName: state.user ? `${state.user.firstName} ${state.user.lastName}` : 'System', action: existing ? 'UPDATE_USER' : 'CREATE_USER', module: 'Users', details: nextUser.email, severity: 'info' });
    return nextUsers;
  };

  const deleteUser = (userId: string) => {
    const nextUsers = users.filter((user) => user.id !== userId);
    persistDemoUsers(nextUsers);
    setUsers(nextUsers);
    return nextUsers;
  };

  const resetUsers = () => {
    const nextUsers = resetDemoUsers();
    setUsers(nextUsers);
    return nextUsers;
  };

  const updateProfile = (updates: Partial<User>) => {
    if (!state.user) return;
    const updated = { ...state.user, ...updates };
    saveUser(updated);
    localStorage.setItem('userData', JSON.stringify(updated));
    dispatch({ type: 'UPDATE_USER', payload: updated });
  };

  const requestPasswordReset = async (email: string) => {
    const user = findDemoUserByLogin(email, users);
    if (!user) throw new Error('No account found for that email');
    const token = `reset-${Date.now()}`;
    const resets = armsStore.getPasswordResets();
    armsStore.setPasswordResets([...resets.filter((r) => r.email !== email), { email: user.email, token, expiresAt: new Date(Date.now() + 3600000).toISOString() }]);
    return token;
  };

  const resetPassword = async (token: string, _newPassword: string) => {
    const match = armsStore.getPasswordResets().find((r) => r.token === token);
    if (!match || new Date(match.expiresAt) < new Date()) throw new Error('Invalid or expired reset link');
    armsStore.setPasswordResets(armsStore.getPasswordResets().filter((r) => r.token !== token));
    logAudit({ userId: 'system', userName: 'System', action: 'PASSWORD_RESET', module: 'Auth', details: match.email, severity: 'warning' });
  };

  const changePassword = async (current: string, next: string) => {
    if (current !== DEMO_PASSWORD) throw new Error('Current password is incorrect');
    if (next.length < 8) throw new Error('Password must be at least 8 characters');
    logAudit({ userId: state.user!.id, userName: `${state.user!.firstName} ${state.user!.lastName}`, action: 'CHANGE_PASSWORD', module: 'Auth', details: 'Password updated', severity: 'info' });
  };

  const extendSession = () => {
    const exp = Date.now() + SESSION_TIMEOUT_MS;
    localStorage.setItem('sessionExpiresAt', String(exp));
    if (state.user) dispatch({ type: 'LOGIN_SUCCESS', payload: state.user });
  };

  const revokeSession = (id: string) => {
    setSessions((s) => s.filter((sess) => sess.id !== id));
    if (id === 'sess-current') logout();
  };

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        verifyMfa,
        logout,
        clearError,
        users,
        saveUser,
        deleteUser,
        resetUsers,
        updateProfile,
        requestPasswordReset,
        resetPassword,
        sessions,
        revokeSession,
        extendSession,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
