import React from 'react';
import { Box, Card, CardContent, Grid, Typography, Button, Stack, Avatar, Chip, LinearProgress } from '@mui/material';
import { ArrowForward, Refresh } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { asomeCampusImage } from '../../data/asomeAssets';

export const DashboardHeader: React.FC<{
  greeting: string;
  title: string;
  subtitle: string;
  roleLabel: string;
  onRefresh?: () => void;
  refreshing?: boolean;
}> = ({ greeting, title, subtitle, roleLabel, onRefresh, refreshing }) => (
  <Box
    sx={{
      borderRadius: 4,
      overflow: 'hidden',
      mb: 3,
      background: `linear-gradient(120deg, #082b52 0%, #0f3f7a 55%, #2f6bd8 100%)`,
      color: '#fff',
      position: 'relative',
    }}
  >
    <Box
      sx={{
        position: 'absolute',
        inset: 0,
        opacity: 0.18,
        background: `url(${asomeCampusImage}) center/cover`,
      }}
    />
    <Box sx={{ position: 'relative', p: { xs: 3, md: 4 } }}>
      <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', md: 'center' }} spacing={2}>
        <Box>
          <Typography variant="overline" sx={{ letterSpacing: 2, opacity: 0.9 }}>
            {greeting}
          </Typography>
          <Typography variant="h4" fontWeight={800} sx={{ mt: 0.5, mb: 1 }}>
            {title}
          </Typography>
          <Typography variant="body1" sx={{ opacity: 0.92, maxWidth: 560 }}>
            {subtitle}
          </Typography>
          <Chip label={roleLabel} size="small" sx={{ mt: 2, bgcolor: 'rgba(255,255,255,0.16)', color: '#fff', fontWeight: 600 }} />
        </Box>
        {onRefresh && (
          <Button
            variant="contained"
            startIcon={<Refresh />}
            onClick={onRefresh}
            disabled={refreshing}
            sx={{ bgcolor: 'rgba(255,255,255,0.14)', color: '#fff', '&:hover': { bgcolor: 'rgba(255,255,255,0.22)' } }}
          >
            {refreshing ? 'Refreshing...' : 'Refresh data'}
          </Button>
        )}
      </Stack>
    </Box>
  </Box>
);

export const MetricCard: React.FC<{
  label: string;
  value: string | number;
  hint?: string;
  icon: React.ReactNode;
  color?: string;
  progress?: number;
}> = ({ label, value, hint, icon, color = '#0f3f7a', progress }) => (
  <Card sx={{ height: '100%', border: '1px solid #e4ebf5' }}>
    <CardContent>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
        <Box>
          <Typography variant="caption" color="text.secondary" fontWeight={700} letterSpacing={0.5}>
            {label.toUpperCase()}
          </Typography>
          <Typography variant="h4" fontWeight={800} sx={{ mt: 0.5, color: 'text.primary' }}>
            {value}
          </Typography>
          {hint && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {hint}
            </Typography>
          )}
        </Box>
        <Avatar sx={{ bgcolor: color, width: 48, height: 48 }}>{icon}</Avatar>
      </Stack>
      {typeof progress === 'number' && (
        <Box sx={{ mt: 2 }}>
          <LinearProgress variant="determinate" value={progress} sx={{ height: 6, borderRadius: 3 }} />
        </Box>
      )}
    </CardContent>
  </Card>
);

export const QuickActions: React.FC<{
  actions: { label: string; path: string; description: string }[];
}> = ({ actions }) => {
  const navigate = useNavigate();
  return (
    <Card sx={{ mb: 3, border: '1px solid #e4ebf5' }}>
      <CardContent>
        <Typography variant="h6" fontWeight={700} gutterBottom>
          Your tasks
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Jump directly into the workflows assigned to your role.
        </Typography>
        <Grid container spacing={2}>
          {actions.map((action) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={action.path}>
              <Card
                variant="outlined"
                sx={{
                  cursor: 'pointer',
                  height: '100%',
                  transition: 'all 0.2s',
                  '&:hover': { borderColor: 'primary.main', boxShadow: '0 8px 24px rgba(15,63,122,0.12)', transform: 'translateY(-2px)' },
                }}
                onClick={() => navigate(action.path)}
              >
                <CardContent>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Typography fontWeight={700}>{action.label}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {action.description}
                      </Typography>
                    </Box>
                    <ArrowForward color="primary" fontSize="small" />
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </CardContent>
    </Card>
  );
};

export const DataPanel: React.FC<{
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}> = ({ title, subtitle, children, action }) => (
  <Card sx={{ height: '100%', border: '1px solid #e4ebf5' }}>
    <CardContent>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
        <Box>
          <Typography variant="h6" fontWeight={700}>
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="body2" color="text.secondary">
              {subtitle}
            </Typography>
          )}
        </Box>
        {action}
      </Stack>
      {children}
    </CardContent>
  </Card>
);

export const ListRow: React.FC<{ primary: string; secondary: string; chip?: string; chipColor?: 'default' | 'success' | 'warning' | 'error' | 'info' }> = ({
  primary,
  secondary,
  chip,
  chipColor = 'default',
}) => (
  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ py: 1.25, borderBottom: '1px solid #eef4fb' }}>
    <Box>
      <Typography variant="body2" fontWeight={600}>
        {primary}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        {secondary}
      </Typography>
    </Box>
    {chip && <Chip label={chip} size="small" color={chipColor} />}
  </Stack>
);
