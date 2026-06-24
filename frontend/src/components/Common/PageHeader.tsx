import React from 'react';
import { Box, Typography, Stack, Breadcrumbs, Link } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  breadcrumbs?: { label: string; path?: string }[];
  actions?: React.ReactNode;
}

const PageHeader: React.FC<PageHeaderProps> = ({ title, subtitle, breadcrumbs, actions }) => (
  <Box sx={{ mb: 3 }}>
    {breadcrumbs && breadcrumbs.length > 0 && (
      <Breadcrumbs sx={{ mb: 1 }}>
        {breadcrumbs.map((b, i) =>
          b.path ? (
            <Link key={i} component={RouterLink} to={b.path} underline="hover" color="inherit" variant="body2">
              {b.label}
            </Link>
          ) : (
            <Typography key={i} color="text.primary" variant="body2">
              {b.label}
            </Typography>
          )
        )}
      </Breadcrumbs>
    )}
    <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={2}>
      <Box>
        <Typography variant="h4" fontWeight={700} color="primary.main">
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {subtitle}
          </Typography>
        )}
      </Box>
      {actions}
    </Stack>
  </Box>
);

export default PageHeader;
