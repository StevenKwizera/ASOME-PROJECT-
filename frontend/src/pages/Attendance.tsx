import React, { useMemo, useState } from 'react';
import ModuleShell from '../components/Common/ModuleShell';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Stack,
} from '@mui/material';
import { Download, FilterList } from '@mui/icons-material';
import { BarChart, Bar, CartesianGrid, ResponsiveContainer, Tooltip as RechartsTooltip, XAxis, YAxis } from 'recharts';
import { studentSeed } from '../data/adminMockData';
import { armsStore } from '../data/armsStore';
import { usePermission } from '../hooks/usePermission';
import { downloadCsv } from '../utils/export';
import { useAuth } from '../contexts/AuthContext';
import { getLinkedStudent } from '../utils/studentLink';

const statusColor = (status: string) => {
  switch (status) {
    case 'present':
      return 'success';
    case 'late':
      return 'warning';
    case 'absent':
      return 'error';
    case 'excused':
      return 'info';
    default:
      return 'default';
  }
};

const Attendance: React.FC = () => {
  const { user } = useAuth();
  const { has } = usePermission();
  const canManage = has('attendance:manage');
  const linked = getLinkedStudent(user);
  const seed = armsStore.getAttendance();
  const scopedSeed = canManage ? seed : linked ? seed.filter((r) => r.studentId === linked.id) : seed;
  const [records, setRecords] = useState(scopedSeed);
  const [dateFilter, setDateFilter] = useState('all');
  const [studentFilter, setStudentFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const filtered = useMemo(
    () =>
      records.filter((item) => {
        const matchesDate = dateFilter === 'all' || item.date === dateFilter;
        const matchesStudent = studentFilter === 'all' || item.studentId === studentFilter;
        const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
        return matchesDate && matchesStudent && matchesStatus;
      }),
    [records, dateFilter, studentFilter, statusFilter]
  );

  const stats = {
    present: records.filter((item) => item.status === 'present').length,
    late: records.filter((item) => item.status === 'late').length,
    absent: records.filter((item) => item.status === 'absent').length,
    excused: records.filter((item) => item.status === 'excused').length,
  };

  const chartData = [
    { name: 'Present', value: stats.present },
    { name: 'Late', value: stats.late },
    { name: 'Absent', value: stats.absent },
    { name: 'Excused', value: stats.excused },
  ];

  const updateStatus = (id: string, status: 'present' | 'late' | 'absent' | 'excused') => {
    const next = records.map((item) => (item.id === id ? { ...item, status } : item));
    setRecords(next);
    armsStore.setAttendance(next);
  };

  return (
    <ModuleShell title="Attendance" subtitle="Mark and review student presence by floor and date." breadcrumbs={[{ label: 'Dashboard', path: '/dashboard' }, { label: 'Attendance' }]}>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}><Card><CardContent><Typography variant="h5">{stats.present}</Typography><Typography variant="body2" color="text.secondary">Present</Typography></CardContent></Card></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}><Card><CardContent><Typography variant="h5" color="warning.main">{stats.late}</Typography><Typography variant="body2" color="text.secondary">Late</Typography></CardContent></Card></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}><Card><CardContent><Typography variant="h5" color="error.main">{stats.absent}</Typography><Typography variant="body2" color="text.secondary">Absent</Typography></CardContent></Card></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}><Card><CardContent><Typography variant="h5" color="info.main">{stats.excused}</Typography><Typography variant="body2" color="text.secondary">Excused</Typography></CardContent></Card></Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, md: 7 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>Attendance breakdown</Typography>
              <Box sx={{ height: 280 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis allowDecimals={false} />
                    <RechartsTooltip />
                    <Bar dataKey="value" fill="#1e3a8a" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 5 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>Filters</Typography>
              <Stack spacing={2}>
                <TextField select label="Date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} fullWidth>
                  <MenuItem value="all">All dates</MenuItem>
                  {Array.from(new Set(records.map((item) => item.date))).map((date) => (
                    <MenuItem key={date} value={date}>{date}</MenuItem>
                  ))}
                </TextField>
                <FormControl fullWidth>
                  <InputLabel>Student</InputLabel>
                  <Select value={studentFilter} label="Student" onChange={(e) => setStudentFilter(e.target.value)}>
                    <MenuItem value="all">All students</MenuItem>
                    {studentSeed.map((student) => (
                      <MenuItem key={student.studentId} value={student.studentId}>{student.firstName} {student.lastName}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select value={statusFilter} label="Status" onChange={(e) => setStatusFilter(e.target.value)}>
                    <MenuItem value="all">All statuses</MenuItem>
                    <MenuItem value="present">Present</MenuItem>
                    <MenuItem value="late">Late</MenuItem>
                    <MenuItem value="absent">Absent</MenuItem>
                    <MenuItem value="excused">Excused</MenuItem>
                  </Select>
                </FormControl>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <FilterList color="primary" />
            <Typography variant="h6">Attendance Register</Typography>
          </Box>
          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Student</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Marked By</TableCell>
                  <TableCell>Notes</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.map((item) => {
                  const student = studentSeed.find((entry) => entry.studentId === item.studentId);
                  return (
                    <TableRow key={item.id} hover>
                      <TableCell>
                        <Typography fontWeight={600}>{student ? `${student.firstName} ${student.lastName}` : item.studentId}</Typography>
                        <Typography variant="body2" color="text.secondary">{item.studentId}</Typography>
                      </TableCell>
                      <TableCell>{item.date}</TableCell>
                      <TableCell><Chip size="small" label={item.status} color={statusColor(item.status) as any} /></TableCell>
                      <TableCell>{item.markedBy}</TableCell>
                      <TableCell>{item.notes || '-'}</TableCell>
                      <TableCell align="right">
                        <Stack direction="row" spacing={1} justifyContent="flex-end">
                          {canManage ? (
                            <>
                              <Button size="small" onClick={() => updateStatus(item.id, 'present')}>Present</Button>
                              <Button size="small" color="warning" onClick={() => updateStatus(item.id, 'late')}>Late</Button>
                              <Button size="small" color="error" onClick={() => updateStatus(item.id, 'absent')}>Absent</Button>
                            </>
                          ) : (
                            <Chip size="small" label={item.status} color={statusColor(item.status) as 'success' | 'warning' | 'error' | 'info'} />
                          )}
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </ModuleShell>
  );
};

export default Attendance;
