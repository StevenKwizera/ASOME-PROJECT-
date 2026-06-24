import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Avatar,
  Button,
  Chip,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import {
  Person,
  Email,
  Phone,
  MeetingRoom,
  Edit,
  Save,
  Cancel,
  School,
  Assignment,
  LocalHospital,
  Build,
} from '@mui/icons-material';
import { Student, MaintenanceRequest, PermissionRequest, SickbayRecord } from '../types';
import { armsStore } from '../data/armsStore';
import { useAuth } from '../contexts/AuthContext';
import { getLinkedStudent } from '../utils/studentLink';
import PageHeader from '../components/Common/PageHeader';
import StudentRoomRequestPanel from '../components/RoomRequest/StudentRoomRequestPanel';
import { Alert } from '@mui/material';

const StudentProfile: React.FC = () => {
  const { user } = useAuth();
  const linked = getLinkedStudent(user);
  const allStudents = armsStore.getStudents();
  const student: Student = linked ?? allStudents[0];
  const [editMode, setEditMode] = useState(false);
  const [changeRoomDialog, setChangeRoomDialog] = useState(false);
  const [editedStudent, setEditedStudent] = useState(student);
  const isOwnProfile = user?.role === 'student';

  // Mock activity data
  const maintenanceRequests: MaintenanceRequest[] = [
    {
      id: '1',
      studentId: student.id,
      roomId: '1',
      category: 'plumbing',
      description: 'Leaking faucet in bathroom',
      priority: 'medium',
      status: 'completed',
      submittedDate: '2024-03-15',
      resolvedDate: '2024-03-16',
    },
    {
      id: '2',
      studentId: student.id,
      roomId: '1',
      category: 'electrical',
      description: 'Light bulb not working',
      priority: 'low',
      status: 'pending',
      submittedDate: '2024-03-20',
    },
  ];

  const permissionRequests: PermissionRequest[] = [
    {
      id: '1',
      studentId: student.id,
      type: 'leave',
      startDate: '2024-03-25',
      endDate: '2024-03-27',
      reason: 'Family visit',
      status: 'approved',
      approvedBy: 'Floor Leader',
      approvedDate: '2024-03-22',
    },
    {
      id: '2',
      studentId: student.id,
      type: 'movement',
      startDate: '2024-03-30',
      endDate: '2024-03-30',
      reason: 'Library study',
      status: 'pending',
    },
  ];

  const sickbayRecords: SickbayRecord[] = [
    {
      id: '1',
      studentId: student.id,
      visitDate: '2024-03-10',
      symptoms: 'Headache and fever',
      diagnosis: 'Common cold',
      treatment: 'Paracetamol and rest',
      medication: 'Paracetamol 500mg',
      referredToHospital: false,
      treatedBy: 'Dr. Smith',
      status: 'treated',
    },
  ];

  const handleSave = () => {
    // Save logic here
    setEditMode(false);
  };

  const handleCancel = () => {
    setEditedStudent(student);
    setEditMode(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'success';
      case 'inactive': return 'error';
      case 'pending': return 'warning';
      case 'approved': return 'success';
      case 'rejected': return 'error';
      case 'completed': return 'success';
      case 'in_progress': return 'warning';
      default: return 'default';
    }
  };

  if (isOwnProfile && !linked) {
    return (
      <Box>
        <Alert severity="info">No student record linked to your account. Contact the residence office.</Alert>
      </Box>
    );
  }

  return (
    <Box>
      <PageHeader
        title={isOwnProfile ? 'My residence profile' : 'Student profile'}
        subtitle={`${student.firstName} ${student.lastName} · ${student.studentId}`}
        breadcrumbs={[{ label: 'Dashboard', path: '/dashboard' }, { label: 'Profile' }]}
      />

      {isOwnProfile && <StudentRoomRequestPanel student={student} />}

      <Grid container spacing={3}>
        {/* Personal Information */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card>
            <CardContent>
              <Box sx={{ textAlign: 'center', mb: 3 }}>
                <Avatar sx={{ width: 100, height: 100, mx: 'auto', bgcolor: 'primary.main', mb: 2 }}>
                  <Person sx={{ fontSize: 48 }} />
                </Avatar>
                <Typography variant="h6">
                  {student.firstName} {student.lastName}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {student.studentId}
                </Typography>
                <Chip
                  label={student.status}
                  color={getStatusColor(student.status) as any}
                  size="small"
                  sx={{ mt: 1 }}
                />
              </Box>

              <Divider sx={{ my: 2 }} />

              <List dense>
                <ListItem>
                  <ListItemIcon><Email fontSize="small" /></ListItemIcon>
                  <ListItemText primary={student.email} secondary="Email" />
                </ListItem>
                <ListItem>
                  <ListItemIcon><Phone fontSize="small" /></ListItemIcon>
                  <ListItemText primary={student.phone} secondary="Phone" />
                </ListItem>
                <ListItem>
                  <ListItemIcon><School fontSize="small" /></ListItemIcon>
                  <ListItemText primary={student.admissionDate} secondary="Admission Date" />
                </ListItem>
                <ListItem>
                  <ListItemIcon><MeetingRoom fontSize="small" /></ListItemIcon>
                  <ListItemText
                    primary={student.roomAssignment ? `Room ${student.roomAssignment.roomId}` : 'Not Assigned'}
                    secondary="Room Assignment"
                  />
                </ListItem>
              </List>

              <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
                <Button
                  variant="contained"
                  startIcon={editMode ? <Save /> : <Edit />}
                  onClick={editMode ? handleSave : () => setEditMode(true)}
                  fullWidth
                >
                  {editMode ? 'Save' : 'Edit Profile'}
                </Button>
                {editMode && (
                  <Button
                    variant="outlined"
                    startIcon={<Cancel />}
                    onClick={handleCancel}
                  >
                    Cancel
                  </Button>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Edit Form */}
        <Grid size={{ xs: 12, md: 8 }}>
          {editMode ? (
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Edit Personal Information
                </Typography>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label="First Name"
                      value={editedStudent.firstName}
                      onChange={(e) => setEditedStudent({...editedStudent, firstName: e.target.value})}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label="Last Name"
                      value={editedStudent.lastName}
                      onChange={(e) => setEditedStudent({...editedStudent, lastName: e.target.value})}
                    />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <TextField
                      fullWidth
                      label="Email"
                      type="email"
                      value={editedStudent.email}
                      onChange={(e) => setEditedStudent({...editedStudent, email: e.target.value})}
                    />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <TextField
                      fullWidth
                      label="Phone"
                      value={editedStudent.phone}
                      onChange={(e) => setEditedStudent({...editedStudent, phone: e.target.value})}
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          ) : (
            <Grid container spacing={3}>
              {/* Quick Actions */}
              <Grid size={{ xs: 12 }}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Quick Actions
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <Button
                          variant="outlined"
                          startIcon={<MeetingRoom />}
                          onClick={() => setChangeRoomDialog(true)}
                          fullWidth
                        >
                          Request Room Change
                        </Button>
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <Button
                          variant="outlined"
                          startIcon={<Build />}
                          fullWidth
                        >
                          Report Issue
                        </Button>
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <Button
                          variant="outlined"
                          startIcon={<Assignment />}
                          fullWidth
                        >
                          Request Permission
                        </Button>
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <Button
                          variant="outlined"
                          startIcon={<LocalHospital />}
                          fullWidth
                        >
                          Visit Sickbay
                        </Button>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>

              {/* Recent Activities */}
              <Grid size={{ xs: 12, md: 6 }}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Recent Maintenance Requests
                    </Typography>
                    <TableContainer component={Paper} variant="outlined">
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>Category</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Date</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {maintenanceRequests.map((request) => (
                            <TableRow key={request.id}>
                              <TableCell>{request.category}</TableCell>
                              <TableCell>
                                <Chip
                                  label={request.status}
                                  color={getStatusColor(request.status) as any}
                                  size="small"
                                />
                              </TableCell>
                              <TableCell>{request.submittedDate}</TableCell>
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
                    <Typography variant="h6" gutterBottom>
                      Recent Permission Requests
                    </Typography>
                    <TableContainer component={Paper} variant="outlined">
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>Type</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Date</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {permissionRequests.map((request) => (
                            <TableRow key={request.id}>
                              <TableCell>{request.type}</TableCell>
                              <TableCell>
                                <Chip
                                  label={request.status}
                                  color={getStatusColor(request.status) as any}
                                  size="small"
                                />
                              </TableCell>
                              <TableCell>{request.startDate}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </CardContent>
                </Card>
              </Grid>

              <Grid size={{ xs: 12 }}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Sickbay Visit History
                    </Typography>
                    <TableContainer component={Paper} variant="outlined">
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>Date</TableCell>
                            <TableCell>Symptoms</TableCell>
                            <TableCell>Diagnosis</TableCell>
                            <TableCell>Treatment</TableCell>
                            <TableCell>Status</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {sickbayRecords.map((record) => (
                            <TableRow key={record.id}>
                              <TableCell>{record.visitDate}</TableCell>
                              <TableCell>{record.symptoms}</TableCell>
                              <TableCell>{record.diagnosis}</TableCell>
                              <TableCell>{record.treatment}</TableCell>
                              <TableCell>
                                <Chip
                                  label={record.status}
                                  color={getStatusColor(record.status) as any}
                                  size="small"
                                />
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
          )}
        </Grid>
      </Grid>

      {/* Room Change Dialog */}
      <Dialog open={changeRoomDialog} onClose={() => setChangeRoomDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Request Room Change</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={{ xs: 12 }}>
              <FormControl fullWidth>
                <InputLabel>Preferred Residence</InputLabel>
                <Select label="Preferred Residence" defaultValue="">
                  <MenuItem value="">Select Residence</MenuItem>
                  <MenuItem value="1">Male Residence A</MenuItem>
                  <MenuItem value="2">Female Residence B</MenuItem>
                  <MenuItem value="3">Male Residence C</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <FormControl fullWidth>
                <InputLabel>Room Type</InputLabel>
                <Select label="Room Type" defaultValue="">
                  <MenuItem value="">Select Room Type</MenuItem>
                  <MenuItem value="single">Single</MenuItem>
                  <MenuItem value="double">Double</MenuItem>
                  <MenuItem value="triple">Triple</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Reason for Room Change"
                placeholder="Please explain why you need to change rooms..."
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setChangeRoomDialog(false)}>Cancel</Button>
          <Button variant="contained">Submit Request</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default StudentProfile;
