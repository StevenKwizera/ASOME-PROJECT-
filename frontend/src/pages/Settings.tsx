import React, { useMemo, useState } from 'react';
import ModuleShell from '../components/Common/ModuleShell';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  Alert,
  Checkbox,
  TextField,
  Switch,
  FormControlLabel,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Stack,
  Chip,
  Divider,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  ListItemText,
} from '@mui/material';
import { Security, Save, People, Policy, Tune, Add, Edit, Delete, RestartAlt } from '@mui/icons-material';
import { systemSettingsSeed, SystemSetting } from '../data/adminMockData';
import { useAuth } from '../contexts/AuthContext';
import { User, UserRole } from '../types';
import { DEMO_PASSWORD } from '../data/demoUsers';
import { defaultPermissions, defaultRoles, PermissionDefinition, RoleDefinition, loadPermissions, loadRoles, resetPermissions, resetRoles, savePermissions, saveRoles } from '../data/accessControlStore';

const Settings: React.FC = () => {
  const { user, users, saveUser, deleteUser, resetUsers } = useAuth();
  const [settings, setSettings] = useState<SystemSetting[]>(systemSettingsSeed);
  const [roles, setRoles] = useState<RoleDefinition[]>(loadRoles);
  const [permissions, setPermissions] = useState<PermissionDefinition[]>(loadPermissions);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);
  const [selectedPermissionId, setSelectedPermissionId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [userForm, setUserForm] = useState({
    email: '',
    firstName: '',
    lastName: '',
    role: 'student' as UserRole,
  });
  const [roleForm, setRoleForm] = useState({
    name: '',
    description: '',
    permissions: [] as string[],
  });
  const [permissionForm, setPermissionForm] = useState({
    code: '',
    name: '',
    description: '',
  });

  const updateSetting = (id: string, value: string | boolean | number) => {
    setSettings((current) => current.map((item) => (item.id === id ? { ...item, value } : item)));
  };

  const isAdmin = user?.role === 'admin';
  const selectedUser = useMemo(() => users.find((item) => item.id === selectedUserId) || null, [selectedUserId, users]);
  const selectedRole = useMemo(() => roles.find((item) => item.id === selectedRoleId) || null, [roles, selectedRoleId]);
  const selectedPermission = useMemo(() => permissions.find((item) => item.id === selectedPermissionId) || null, [permissions, selectedPermissionId]);
  const liveRoleCount = roles.length;

  const openUserForEdit = (account: User) => {
    setSelectedUserId(account.id);
    setUserForm({
      email: account.email,
      firstName: account.firstName,
      lastName: account.lastName,
      role: account.role,
    });
  };

  const openRoleForEdit = (role: RoleDefinition) => {
    setSelectedRoleId(role.id);
    setRoleForm({
      name: role.name,
      description: role.description,
      permissions: [...role.permissions],
    });
  };

  const clearRoleForm = () => {
    setSelectedRoleId(null);
    setRoleForm({ name: '', description: '', permissions: [] });
  };

  const openPermissionForEdit = (permission: PermissionDefinition) => {
    setSelectedPermissionId(permission.id);
    setPermissionForm({
      code: permission.code,
      name: permission.name,
      description: permission.description,
    });
  };

  const clearPermissionForm = () => {
    setSelectedPermissionId(null);
    setPermissionForm({ code: '', name: '', description: '' });
  };

  const clearUserForm = () => {
    setSelectedUserId(null);
    setUserForm({
      email: '',
      firstName: '',
      lastName: '',
      role: 'student',
    });
  };

  const saveAccount = () => {
    const isValidRole = roles.some((role) => role.name === userForm.role);
    if (!isValidRole) {
      setMessage(`Role "${userForm.role}" is not available.`);
      return;
    }

    const payload: User = {
      id: selectedUser?.id || `user-${Date.now()}`,
      username: userForm.email.trim().toLowerCase(),
      email: userForm.email.trim().toLowerCase(),
      role: userForm.role,
      firstName: userForm.firstName.trim(),
      lastName: userForm.lastName.trim(),
    };

    saveUser(payload);
    setMessage(`Saved account for ${payload.email}.`);
    clearUserForm();
  };

  const saveRole = () => {
    const normalizedName = selectedRole?.builtIn && selectedRole ? selectedRole.name : roleForm.name.trim();
    if (!normalizedName) {
      setMessage('Role name is required.');
      return;
    }

    const duplicate = roles.find((role) => role.name.toLowerCase() === normalizedName.toLowerCase() && role.id !== selectedRoleId);
    if (duplicate) {
      setMessage('A role with that name already exists.');
      return;
    }

    const payload: RoleDefinition = {
      id: selectedRole?.id || `role-${Date.now()}`,
      name: normalizedName,
      description: roleForm.description.trim(),
      permissions: Array.from(
        new Set(roleForm.permissions.filter((permission) => permissions.some((definition) => definition.code === permission)))
      ),
      builtIn: selectedRole?.builtIn || false,
    };

    const previousName = selectedRole?.name;
    const nextRoles = selectedRole ? roles.map((role) => (role.id === selectedRole.id ? payload : role)) : [payload, ...roles];
    setRoles(saveRoles(nextRoles));

    if (selectedRole && previousName && previousName !== payload.name) {
      users
        .filter((account) => account.role === previousName)
        .forEach((account) => {
          saveUser({ ...account, role: payload.name as UserRole });
        });
    }

    setMessage(`Role ${payload.name} saved.`);
    clearRoleForm();
  };

  const deleteRoleDefinition = (roleId: string) => {
    const role = roles.find((item) => item.id === roleId);
    if (!role) return;
    if (role.builtIn) {
      setMessage('Built-in roles cannot be deleted.');
      return;
    }
    if (users.some((account) => account.role === role.name)) {
      setMessage('This role is still assigned to users. Reassign those users before deleting.');
      return;
    }

    const nextRoles = roles.filter((item) => item.id !== roleId);
    setRoles(saveRoles(nextRoles));
    setMessage(`Role ${role.name} deleted.`);
  };

  const savePermission = () => {
    const normalizedCode = permissionForm.code.trim().toLowerCase();
    if (!normalizedCode || !permissionForm.name.trim()) {
      setMessage('Permission code and name are required.');
      return;
    }

    const duplicate = permissions.find((permission) => permission.code.toLowerCase() === normalizedCode && permission.id !== selectedPermissionId);
    if (duplicate) {
      setMessage('A permission with that code already exists.');
      return;
    }

    const payload: PermissionDefinition = {
      id: selectedPermission?.id || `perm-${Date.now()}`,
      code: normalizedCode,
      name: permissionForm.name.trim(),
      description: permissionForm.description.trim(),
    };

    const previousCode = selectedPermission?.code;
    const nextPermissions = selectedPermission ? permissions.map((permission) => (permission.id === selectedPermission.id ? payload : permission)) : [payload, ...permissions];
    const nextRoles = roles.map((role) => ({
      ...role,
      permissions: previousCode ? role.permissions.map((permission) => (permission === previousCode ? payload.code : permission)) : role.permissions,
    }));
    setPermissions(savePermissions(nextPermissions));
    setRoles(saveRoles(nextRoles));
    setMessage(`Permission ${payload.code} saved.`);
    clearPermissionForm();
  };

  const deletePermissionDefinition = (permissionId: string) => {
    const permission = permissions.find((item) => item.id === permissionId);
    if (!permission) return;
    const nextPermissions = permissions.filter((item) => item.id !== permissionId);
    const nextRoles = roles.map((role) => ({ ...role, permissions: role.permissions.filter((code) => code !== permission.code) }));
    setPermissions(savePermissions(nextPermissions));
    setRoles(saveRoles(nextRoles));
    setMessage(`Permission ${permission.code} deleted.`);
  };

  const handleResetRoles = () => {
    const customRolesInUse = users.filter((account) => !defaultRoles.some((role) => role.name === account.role));
    if (customRolesInUse.length > 0) {
      setMessage('Reassign users from custom roles before resetting roles.');
      return;
    }

    setRoles(resetRoles());
    clearRoleForm();
    setMessage('Roles reset to the default ASOME role set.');
  };

  const handleResetPermissions = () => {
    const nextPermissions = resetPermissions();
    const allowedCodes = new Set(defaultPermissions.map((permission) => permission.code));
    const nextRoles = roles.map((role) => ({
      ...role,
      permissions: role.permissions.filter((code) => allowedCodes.has(code)),
    }));

    setPermissions(nextPermissions);
    setRoles(saveRoles(nextRoles));
    clearPermissionForm();
    setMessage('Permissions reset to the default ASOME permission set.');
  };

  return (
    <ModuleShell title="System Settings" subtitle="Configure RBAC, policies, and residence parameters." breadcrumbs={[{ label: 'Dashboard', path: '/dashboard' }, { label: 'System Settings' }]}>
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Policy defaults
          </Typography>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField label="Late entry policy" fullWidth defaultValue="10 minutes grace period before late flag" />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField label="Maintenance SLA" fullWidth defaultValue="Urgent repairs resolved in 24 hours" />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField label="Announcement retention" fullWidth defaultValue="30 days" />
            </Grid>
          </Grid>
          <Divider sx={{ my: 3 }} />
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Button variant="outlined">Manage Roles</Button>
            <Button variant="outlined">Configure Policies</Button>
            <Button variant="outlined">Audit Logs</Button>
            <Button variant="outlined">Backup Settings</Button>
          </Stack>
        </CardContent>
      </Card>

      <Card sx={{ mt: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 2, flexWrap: 'wrap' }}>
            <Box>
              <Typography variant="h6">User Accounts</Typography>
              <Typography variant="body2" color="text.secondary">
                Only the approved demo accounts can log in. Newly created accounts are stored for admin management and remain login-disabled by default.
              </Typography>
            </Box>
          </Box>

          {!isAdmin && (
            <Alert severity="info" sx={{ mb: 2 }}>
              Only the admin account can manage user logins.
            </Alert>
          )}

          {isAdmin && (
            <>
              <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ mb: 2 }}>
                <Button variant="outlined" startIcon={<RestartAlt />} onClick={() => { resetUsers(); clearUserForm(); }}>
                  Reset Demo Users
                </Button>
                <Button variant="contained" startIcon={<Add />} onClick={clearUserForm}>
                  New Account
                </Button>
              </Stack>

              <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 5 }}>
                  <Card variant="outlined" sx={{ height: '100%' }}>
                    <CardContent>
                      <Typography variant="subtitle1" fontWeight={700} gutterBottom>
                        {selectedUser ? 'Edit Account' : 'Create Account'}
                      </Typography>
                      <Stack spacing={2}>
                        <TextField fullWidth label="Email" value={userForm.email} onChange={(e) => setUserForm((current) => ({ ...current, email: e.target.value }))} />
                        <TextField fullWidth label="First Name" value={userForm.firstName} onChange={(e) => setUserForm((current) => ({ ...current, firstName: e.target.value }))} />
                        <TextField fullWidth label="Last Name" value={userForm.lastName} onChange={(e) => setUserForm((current) => ({ ...current, lastName: e.target.value }))} />
                        <FormControl fullWidth>
                          <InputLabel>Role</InputLabel>
                          <Select
                            value={userForm.role}
                            label="Role"
                            onChange={(e) => setUserForm((current) => ({ ...current, role: e.target.value as User['role'] }))}
                          >
                            {roles.map((role) => (
                              <MenuItem key={role.id} value={role.name}>
                                {role.name.replace('_', ' ')}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                        <Alert severity="success">Approved demo accounts use the shared password {DEMO_PASSWORD}.</Alert>
                        <Stack direction="row" spacing={1}>
                          <Button variant="contained" startIcon={<Save />} onClick={saveAccount}>
                            {selectedUser ? 'Update Account' : 'Create Account'}
                          </Button>
                          <Button variant="outlined" onClick={clearUserForm}>
                            Clear
                          </Button>
                        </Stack>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>

                <Grid size={{ xs: 12, md: 7 }}>
                  <TableContainer component={Paper} variant="outlined">
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Name</TableCell>
                          <TableCell>Email</TableCell>
                          <TableCell>Role</TableCell>
                          <TableCell align="right">Actions</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {users.map((account) => (
                          <TableRow key={account.id} hover selected={account.id === selectedUserId}>
                            <TableCell>
                              <Typography fontWeight={600}>{account.firstName} {account.lastName}</Typography>
                              <Typography variant="body2" color="text.secondary">
                                ID: {account.id}
                              </Typography>
                            </TableCell>
                            <TableCell>{account.email}</TableCell>
                            <TableCell>
                              <Chip size="small" label={account.role.replace('_', ' ')} color="primary" variant="outlined" />
                            </TableCell>
                            <TableCell align="right">
                              <Stack direction="row" spacing={1} justifyContent="flex-end">
                                <Button size="small" startIcon={<Edit />} onClick={() => openUserForEdit(account)}>
                                  Edit
                                </Button>
                                <Button size="small" color="error" startIcon={<Delete />} onClick={() => deleteUser(account.id)}>
                                  Delete
                                </Button>
                              </Stack>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Grid>
              </Grid>
            </>
          )}
        </CardContent>
      </Card>

      {isAdmin ? (
        <Grid container spacing={3} sx={{ mt: 0 }}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 2, flexWrap: 'wrap' }}>
                  <Box>
                    <Typography variant="h6">Role Management</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Create and update roles, then map them to permissions.
                    </Typography>
                  </Box>
                  <Stack direction="row" spacing={1}>
                    <Button size="small" variant="outlined" onClick={handleResetRoles}>
                      Reset Roles
                    </Button>
                    <Button size="small" variant="contained" onClick={clearRoleForm} startIcon={<Add />}>
                      Add Role
                    </Button>
                  </Stack>
                </Box>

                <Stack spacing={2}>
                  <TextField
                    fullWidth
                    label="Role Name"
                    value={roleForm.name}
                    disabled={Boolean(selectedRole?.builtIn)}
                    onChange={(e) => setRoleForm((current) => ({ ...current, name: e.target.value }))}
                  />
                  <TextField fullWidth label="Description" value={roleForm.description} onChange={(e) => setRoleForm((current) => ({ ...current, description: e.target.value }))} />
                  <FormControl fullWidth>
                    <InputLabel>Permissions</InputLabel>
                    <Select
                      multiple
                      value={roleForm.permissions}
                      label="Permissions"
                      onChange={(e) => setRoleForm((current) => ({ ...current, permissions: typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value }))}
                      renderValue={(selected) => (selected as string[]).join(', ')}
                    >
                      {permissions.map((permission) => (
                        <MenuItem key={permission.id} value={permission.code}>
                          <Checkbox checked={roleForm.permissions.indexOf(permission.code) > -1} />
                          <ListItemText primary={permission.name} secondary={permission.code} />
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <Stack direction="row" spacing={1}>
                    <Button variant="contained" onClick={saveRole}>
                      {selectedRole ? 'Update Role' : 'Save Role'}
                    </Button>
                    <Button variant="outlined" onClick={clearRoleForm}>
                      Clear
                    </Button>
                  </Stack>
                </Stack>

                <TableContainer component={Paper} variant="outlined" sx={{ mt: 3 }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Role</TableCell>
                        <TableCell>Permissions</TableCell>
                        <TableCell align="right">Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {roles.map((role) => (
                        <TableRow key={role.id} hover selected={role.id === selectedRoleId}>
                          <TableCell>
                            <Typography fontWeight={600}>{role.name.replace('_', ' ')}</Typography>
                            <Typography variant="body2" color="text.secondary">{role.description}</Typography>
                          </TableCell>
                          <TableCell>{role.permissions.join(', ') || '-'}</TableCell>
                          <TableCell align="right">
                            <Stack direction="row" spacing={1} justifyContent="flex-end">
                              <Button size="small" startIcon={<Edit />} onClick={() => openRoleForEdit(role)}>
                                Edit
                              </Button>
                              <Button size="small" color="error" startIcon={<Delete />} onClick={() => deleteRoleDefinition(role.id)} disabled={role.builtIn}>
                                Delete
                              </Button>
                            </Stack>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 2, flexWrap: 'wrap' }}>
                  <Box>
                    <Typography variant="h6">Permission Management</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Add, update, or remove permissions used by roles.
                    </Typography>
                  </Box>
                  <Stack direction="row" spacing={1}>
                    <Button size="small" variant="outlined" onClick={handleResetPermissions}>
                      Reset Permissions
                    </Button>
                    <Button size="small" variant="contained" onClick={clearPermissionForm} startIcon={<Add />}>
                      Add Permission
                    </Button>
                  </Stack>
                </Box>

                <Stack spacing={2}>
                  <TextField fullWidth label="Permission Code" value={permissionForm.code} onChange={(e) => setPermissionForm((current) => ({ ...current, code: e.target.value }))} />
                  <TextField fullWidth label="Permission Name" value={permissionForm.name} onChange={(e) => setPermissionForm((current) => ({ ...current, name: e.target.value }))} />
                  <TextField fullWidth label="Description" value={permissionForm.description} onChange={(e) => setPermissionForm((current) => ({ ...current, description: e.target.value }))} />
                  <Stack direction="row" spacing={1}>
                    <Button variant="contained" onClick={savePermission}>
                      {selectedPermission ? 'Update Permission' : 'Save Permission'}
                    </Button>
                    <Button variant="outlined" onClick={clearPermissionForm}>
                      Clear
                    </Button>
                  </Stack>
                </Stack>

                <TableContainer component={Paper} variant="outlined" sx={{ mt: 3 }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Code</TableCell>
                        <TableCell>Name</TableCell>
                        <TableCell align="right">Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {permissions.map((permission) => (
                        <TableRow key={permission.id} hover selected={permission.id === selectedPermissionId}>
                          <TableCell>
                            <Typography fontWeight={600}>{permission.code}</Typography>
                            <Typography variant="body2" color="text.secondary">{permission.description}</Typography>
                          </TableCell>
                          <TableCell>{permission.name}</TableCell>
                          <TableCell align="right">
                            <Stack direction="row" spacing={1} justifyContent="flex-end">
                              <Button size="small" startIcon={<Edit />} onClick={() => openPermissionForEdit(permission)}>
                                Edit
                              </Button>
                              <Button size="small" color="error" startIcon={<Delete />} onClick={() => deletePermissionDefinition(permission.id)}>
                                Delete
                              </Button>
                            </Stack>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      ) : (
        <Alert severity="info" sx={{ mt: 3 }}>
          Role and permission management are restricted to the admin account.
        </Alert>
      )}
    </ModuleShell>
  );
};

export default Settings;
