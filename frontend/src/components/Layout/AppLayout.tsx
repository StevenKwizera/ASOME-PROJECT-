import React, { useMemo, useState } from 'react';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  List,
  Typography,
  Divider,
  IconButton,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Avatar,
  Menu,
  MenuItem,
  Badge,
  Tooltip,
  Chip,
} from '@mui/material';
import { Menu as MenuIcon, Notifications as NotificationsIcon, Settings, Logout, Home } from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { asomeLogo } from '../../data/asomeAssets';
import { NAV_ITEMS, canAccessNav } from '../../config/navigation';
import { armsStore } from '../../data/armsStore';
import { roleHasPermission } from '../../data/accessControlStore';

const drawerWidth = 280;

const sidebarPaperSx = {
  width: drawerWidth,
  background: 'linear-gradient(180deg, #071e36 0%, #0c2d4f 42%, #0f3f7a 100%)',
  borderRight: 'none',
  boxShadow: '4px 0 24px rgba(7, 30, 54, 0.18)',
  color: '#e8f0fa',
};

const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [notificationAnchorEl, setNotificationAnchorEl] = useState<null | HTMLElement>(null);

  const notifications = useMemo(() => {
    const all = armsStore.getNotifications();
    if (!user) return all;
    return all.filter((n) => n.userId === 'all' || n.userId === user.id);
  }, [user]);
  const unread = notifications.filter((n) => !n.read).length;

  const navItems = useMemo(
    () => (user ? NAV_ITEMS.filter((item) => canAccessNav(user.role, item)) : []),
    [user]
  );

  const handleLogout = () => {
    logout();
    navigate('/login');
    setAnchorEl(null);
  };

  const currentTitle = navItems.find((item) => item.path === location.pathname)?.text || 'ARMS';

  const navTextColor = '#f4f8ff';
  const navTextMuted = 'rgba(244, 248, 255, 0.88)';

  const drawer = (
    <Box
      className="arms-sidebar"
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        color: navTextColor,
        '& .MuiListItemText-primary': { color: `${navTextMuted} !important` },
        '& .MuiListItemButton-root.Mui-selected .MuiListItemText-primary': { color: `${navTextColor} !important` },
        '& .MuiListItemButton-root:hover .MuiListItemText-primary': { color: `${navTextColor} !important` },
        '& .MuiListItemIcon-root': { color: `${navTextMuted} !important` },
        '& .MuiListItemButton-root.Mui-selected .MuiListItemIcon-root': { color: `${navTextColor} !important` },
        '& .MuiListItemButton-root:hover .MuiListItemIcon-root': { color: `${navTextColor} !important` },
        '& .MuiSvgIcon-root': { color: 'inherit !important' },
      }}
    >
      <Toolbar sx={{ px: 2.5, py: 2.5, minHeight: 88 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Avatar
            src={asomeLogo}
            variant="rounded"
            sx={{
              width: 44,
              height: 44,
              bgcolor: 'rgba(255,255,255,0.12)',
              border: '2px solid rgba(255,255,255,0.25)',
            }}
            imgProps={{ style: { objectFit: 'contain' } }}
          >
            <Home sx={{ color: '#fff' }} />
          </Avatar>
          <Box>
            <Typography variant="h6" noWrap fontWeight={800} sx={{ color: '#fff', lineHeight: 1.2 }}>
              ARMS
            </Typography>
            <Typography variant="caption" sx={{ color: 'rgba(232,240,250,0.72)' }}>
              ASOME Residence
            </Typography>
          </Box>
        </Box>
      </Toolbar>
      <Divider sx={{ borderColor: 'rgba(255,255,255,0.12)' }} />
      <List sx={{ px: 1.5, py: 2, flex: 1, overflowY: 'auto' }}>
        {navItems.map((item) => {
          const active = location.pathname === item.path;
          return (
            <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                onClick={() => navigate(item.path)}
                selected={active}
                sx={{
                  borderRadius: 2.5,
                  py: 1.1,
                  color: navTextMuted,
                  transition: 'all 0.2s ease',
                  '& .MuiListItemIcon-root': { minWidth: 40 },
                  '&:hover': { bgcolor: 'rgba(255,255,255,0.1)', color: navTextColor },
                  '&.Mui-selected': {
                    bgcolor: 'rgba(91, 154, 255, 0.28)',
                    color: navTextColor,
                    borderLeft: '4px solid #7eb6ff',
                    pl: 1.5,
                    '&:hover': { bgcolor: 'rgba(91, 154, 255, 0.38)' },
                    '& .MuiListItemText-primary': { fontWeight: 700, color: `${navTextColor} !important` },
                  },
                }}
              >
                <ListItemIcon>{item.icon}</ListItemIcon>
                <ListItemText
                  primary={item.text}
                  primaryTypographyProps={{
                    fontSize: '0.92rem',
                    fontWeight: active ? 700 : 500,
                    sx: { color: active ? navTextColor : navTextMuted },
                  }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
      <Box sx={{ px: 2.5, py: 2, borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        <Typography variant="caption" sx={{ color: 'rgba(232,240,250,0.55)' }}>
          ASOME Health Institute
        </Typography>
      </Box>
    </Box>
  );

  if (!user) return null;

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar
        position="fixed"
        sx={{
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
          bgcolor: 'background.paper',
          color: 'text.primary',
          boxShadow: '0 1px 3px rgba(15,63,122,0.08)',
          borderBottom: '1px solid #dce7f4',
        }}
      >
        <Toolbar>
          <IconButton color="inherit" edge="start" onClick={() => setMobileOpen(!mobileOpen)} sx={{ mr: 2, display: { sm: 'none' } }}>
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 700, color: 'primary.main' }}>
            {currentTitle}
          </Typography>
          <Tooltip title="Notifications">
            <IconButton onClick={(e) => setNotificationAnchorEl(e.currentTarget)}>
              <Badge badgeContent={unread} color="error">
                <NotificationsIcon />
              </Badge>
            </IconButton>
          </Tooltip>
          {roleHasPermission(user.role, 'settings:manage') && (
            <Tooltip title="Settings">
              <IconButton onClick={() => navigate('/settings')}>
                <Settings />
              </IconButton>
            </Tooltip>
          )}
          <IconButton onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ ml: 1 }}>
            <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>
              {user.firstName[0]}
              {user.lastName[0]}
            </Avatar>
          </IconButton>
          <Chip label={user.role.replace(/_/g, ' ')} size="small" variant="outlined" color="primary" sx={{ ml: 1, textTransform: 'capitalize' }} />
          <Menu anchorEl={notificationAnchorEl} open={Boolean(notificationAnchorEl)} onClose={() => setNotificationAnchorEl(null)} PaperProps={{ sx: { width: 360, mt: 1 } }}>
            <Box sx={{ px: 2, py: 1.5 }}>
              <Typography fontWeight={700}>Notifications</Typography>
              <Typography variant="caption" color="text.secondary">
                {unread} unread
              </Typography>
            </Box>
            <Divider />
            {notifications.slice(0, 5).map((n) => (
              <MenuItem key={n.id} onClick={() => { setNotificationAnchorEl(null); navigate(n.actionUrl || '/notifications'); }}>
                <Box>
                  <Typography variant="body2" fontWeight={n.read ? 400 : 700}>
                    {n.title}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {n.message}
                  </Typography>
                </Box>
              </MenuItem>
            ))}
            <Divider />
            <MenuItem onClick={() => { setNotificationAnchorEl(null); navigate('/notifications'); }}>View all</MenuItem>
          </Menu>
          <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
            <MenuItem onClick={() => { setAnchorEl(null); navigate('/profile'); }}>Profile</MenuItem>
            {roleHasPermission(user.role, 'sessions:manage') && (
              <MenuItem onClick={() => { setAnchorEl(null); navigate('/sessions'); }}>Sessions</MenuItem>
            )}
            <Divider />
            <MenuItem onClick={handleLogout}>
              <Logout sx={{ mr: 1 }} fontSize="small" /> Logout
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>
      <Box component="nav" sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}>
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{ display: { xs: 'block', sm: 'none' }, '& .MuiDrawer-paper': sidebarPaperSx }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{ display: { xs: 'none', sm: 'block' }, '& .MuiDrawer-paper': sidebarPaperSx }}
          open
        >
          {drawer}
        </Drawer>
      </Box>
      <Box component="main" sx={{ flexGrow: 1, p: 3, width: { sm: `calc(100% - ${drawerWidth}px)` }, mt: 8, minHeight: '100vh', bgcolor: 'background.default' }}>
        {children}
      </Box>
    </Box>
  );
};

export default AppLayout;
