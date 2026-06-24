import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { theme } from './theme/theme';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/auth/RequirePermission';
import RoleRoute from './components/auth/RoleRoute';
import AppLayout from './components/Layout/AppLayout';
import Landing from './pages/Landing';
import Login from './pages/Login';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import MfaVerify from './pages/auth/MfaVerify';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import SessionManagement from './pages/SessionManagement';
import UserManagement from './pages/UserManagement';
import StudentManagement from './pages/StudentManagement';
import StudentProfile from './pages/StudentProfile';
import ResidenceManagement from './pages/ResidenceManagement';
import RoomManagement from './pages/RoomManagement';
import RoomAllocation from './pages/RoomAllocation';
import OccupancyTracking from './pages/OccupancyTracking';
import BillingManagement from './pages/BillingManagement';
import Maintenance from './pages/Maintenance';
import Permissions from './pages/Permissions';
import Sickbay from './pages/Sickbay';
import Attendance from './pages/Attendance';
import NotificationsHub from './pages/NotificationsHub';
import Announcements from './pages/Announcements';
import Reports from './pages/Reports';
import SecurityAudit from './pages/SecurityAudit';
import Settings from './pages/Settings';

const withGuard = (path: string, element: React.ReactElement) => (
  <RoleRoute path={path}>{element}</RoleRoute>
);

function AppContent() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/mfa" element={<MfaVerify />} />
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <AppLayout>
              <Routes>
                <Route index element={<Navigate to="/dashboard" replace />} />
                <Route path="dashboard" element={withGuard('/dashboard', <Dashboard />)} />
                <Route path="profile" element={withGuard('/profile', <Profile />)} />
                <Route path="sessions" element={withGuard('/sessions', <SessionManagement />)} />
                <Route path="users" element={withGuard('/users', <UserManagement />)} />
                <Route path="students" element={withGuard('/students', <StudentManagement />)} />
                <Route path="student-profile" element={withGuard('/student-profile', <StudentProfile />)} />
                <Route path="residences" element={withGuard('/residences', <ResidenceManagement />)} />
                <Route path="rooms" element={withGuard('/rooms', <RoomManagement />)} />
                <Route path="allocation" element={withGuard('/allocation', <RoomAllocation />)} />
                <Route path="occupancy" element={withGuard('/occupancy', <OccupancyTracking />)} />
                <Route path="billing" element={withGuard('/billing', <BillingManagement />)} />
                <Route path="maintenance" element={withGuard('/maintenance', <Maintenance />)} />
                <Route path="permissions" element={withGuard('/permissions', <Permissions />)} />
                <Route path="sickbay" element={withGuard('/sickbay', <Sickbay />)} />
                <Route path="attendance" element={withGuard('/attendance', <Attendance />)} />
                <Route path="notifications" element={withGuard('/notifications', <NotificationsHub />)} />
                <Route path="announcements" element={withGuard('/announcements', <Announcements />)} />
                <Route path="reports" element={withGuard('/reports', <Reports />)} />
                <Route path="security" element={withGuard('/security', <SecurityAudit />)} />
                <Route path="settings" element={withGuard('/settings', <Settings />)} />
              </Routes>
            </AppLayout>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Router>
          <AppContent />
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
