import React from 'react';
import { Box, Stack } from '@mui/material';
import { ProfileHero } from '../Profile/ProfileUI';
import PageHeader from './PageHeader';

interface ModuleShellProps {
  title: string;
  subtitle: string;
  breadcrumbs?: { label: string; path?: string }[];
  actions?: React.ReactNode;
  children: React.ReactNode;
}

const ModuleShell: React.FC<ModuleShellProps> = ({ title, subtitle, breadcrumbs, actions, children }) => (
  <Box>
    <ProfileHero name={title} roleLabel="ARMS Module" subtitle={subtitle} />
    {(breadcrumbs || actions) && (
      <PageHeader title="" breadcrumbs={breadcrumbs} actions={actions} />
    )}
    {children}
  </Box>
);

export default ModuleShell;
