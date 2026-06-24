import React from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Box, Typography, Button } from '@mui/material';
import { Lock } from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import { usePermission } from '../../hooks/usePermission';

interface Props {
  children: React.ReactNode;
  permission?: string;
  anyOf?: string[];
}

const RequirePermission: React.FC<Props> = ({ children, permission, anyOf }) => {
  const navigate = useNavigate();
  const { has, hasAny } = usePermission();
  const allowed = permission ? has(permission) : anyOf ? hasAny(anyOf) : true;

  if (!allowed) {
    return (
      <Box sx={{ textAlign: 'center', py: 8 }}>
        <Lock sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
        <Typography variant="h5" gutterBottom>
          Access denied
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          You do not have permission to view this module.
        </Typography>
        <Button variant="contained" onClick={() => navigate('/dashboard')}>
          Back to dashboard
        </Button>
      </Box>
    );
  }

  return <>{children}</>;
};

export const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

export default RequirePermission;
