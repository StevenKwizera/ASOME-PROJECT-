import React, { useMemo, useState } from 'react';
import ModuleShell from '../components/Common/ModuleShell';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Tab,
  Tabs,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  Alert,
} from '@mui/material';
import { Add, CheckCircle, MedicalServices, Save, School, Verified } from '@mui/icons-material';
import { sickbaySeed, studentSeed } from '../data/adminMockData';
import { SickbayRecord } from '../types';

type View = 'dashboard' | 'receive' | 'diagnosis' | 'referrals' | 'tracking' | 'records';

type IntakeForm = {
  studentId: string;
  symptoms: string;
  diagnosis: string;
  treatment: string;
  medication: string;
  referredToHospital: boolean;
  hospitalName: string;
  followUpDate: string;
  medicalNotes: string;
};

type DiagnosisForm = {
  diagnosis: string;
  treatment: string;
  medication: string;
  followUpDate: string;
  medicalNotes: string;
  status: SickbayRecord['status'];
};

const statusColor = (status: SickbayRecord['status']) => (status === 'treated' ? 'success' : status === 'referred' ? 'warning' : 'info');
const referralColor = (decision?: SickbayRecord['referralDecision']) => (decision === 'approved' ? 'success' : decision === 'rejected' ? 'error' : 'warning');

const emptyIntake = (): IntakeForm => ({
  studentId: studentSeed[0].studentId,
  symptoms: '',
  diagnosis: '',
  treatment: '',
  medication: '',
  referredToHospital: false,
  hospitalName: '',
  followUpDate: '',
  medicalNotes: '',
});

const Sickbay: React.FC = () => {
  const [records, setRecords] = useState<SickbayRecord[]>(sickbaySeed);
  const [view, setView] = useState<View>('dashboard');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<SickbayRecord | null>(null);
  const [selectedPatientId, setSelectedPatientId] = useState(studentSeed[0].studentId);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | SickbayRecord['status']>('all');
  const [intakeForm, setIntakeForm] = useState<IntakeForm>(emptyIntake());
  const [diagnosisForm, setDiagnosisForm] = useState<DiagnosisForm>({
    diagnosis: '',
    treatment: '',
    medication: '',
    followUpDate: '',
    medicalNotes: '',
    status: 'under_observation',
  });

  const filteredRecords = useMemo(
    () =>
      records.filter((record) => {
        const student = studentSeed.find((entry) => entry.studentId === record.studentId);
        const label = student ? `${student.firstName} ${student.lastName}` : record.studentId;
        const matchesStatus = filterStatus === 'all' || record.status === filterStatus;
        const matchesSearch = [label, record.symptoms, record.diagnosis].join(' ').toLowerCase().includes(searchTerm.toLowerCase());
        return matchesStatus && matchesSearch;
      }),
    [filterStatus, records, searchTerm]
  );

  const selectedPatientRecords = useMemo(
    () => records.filter((record) => record.studentId === selectedPatientId).sort((a, b) => b.visitDate.localeCompare(a.visitDate)),
    [records, selectedPatientId]
  );

  const pendingReferrals = records.filter((record) => record.referredToHospital && (record.referralDecision ?? 'pending') === 'pending');
  const stats = {
    total: records.length,
    today: records.filter((record) => record.visitDate === new Date().toISOString().slice(0, 10)).length,
    observation: records.filter((record) => record.status === 'under_observation').length,
    referrals: records.filter((record) => record.referredToHospital).length,
  };

  const openIntake = () => {
    setIntakeForm(emptyIntake());
    setDialogOpen(true);
    setView('receive');
  };

  const saveIntake = () => {
    const payload: SickbayRecord = {
      id: `s-${Date.now()}`,
      studentId: intakeForm.studentId,
      visitDate: new Date().toISOString().slice(0, 10),
      symptoms: intakeForm.symptoms,
      diagnosis: intakeForm.diagnosis || 'Pending diagnosis',
      treatment: intakeForm.treatment || 'Assessment in progress',
      medication: intakeForm.medication || undefined,
      referredToHospital: intakeForm.referredToHospital,
      hospitalName: intakeForm.referredToHospital ? intakeForm.hospitalName || undefined : undefined,
      treatedBy: 'Sickbay Staff',
      followUpDate: intakeForm.followUpDate || undefined,
      status: intakeForm.referredToHospital ? 'referred' : 'under_observation',
      referralDecision: intakeForm.referredToHospital ? 'pending' : undefined,
      medicalNotes: intakeForm.medicalNotes || undefined,
    };
    setRecords((current) => [payload, ...current]);
    setDialogOpen(false);
    setView('records');
  };

  const openDiagnosisEditor = (record: SickbayRecord) => {
    setSelectedRecord(record);
    setDiagnosisForm({
      diagnosis: record.diagnosis,
      treatment: record.treatment,
      medication: record.medication || '',
      followUpDate: record.followUpDate || '',
      medicalNotes: record.medicalNotes || '',
      status: record.status,
    });
    setView('diagnosis');
  };

  const saveDiagnosis = () => {
    if (!selectedRecord) return;
    setRecords((current) =>
      current.map((record) =>
        record.id === selectedRecord.id
          ? { ...record, diagnosis: diagnosisForm.diagnosis, treatment: diagnosisForm.treatment, medication: diagnosisForm.medication || undefined, followUpDate: diagnosisForm.followUpDate || undefined, medicalNotes: diagnosisForm.medicalNotes || undefined, status: diagnosisForm.status }
          : record
      )
    );
    setSelectedRecord(null);
    setView('records');
  };

  const updateReferral = (recordId: string, decision: 'approved' | 'rejected') => {
    setRecords((current) =>
      current.map((record) =>
        record.id === recordId
          ? {
              ...record,
              referralDecision: decision,
              referralDecisionBy: 'Sickbay Staff',
              referralDecisionDate: new Date().toISOString().slice(0, 10),
              status: decision === 'approved' ? 'referred' : 'under_observation',
              referredToHospital: decision === 'approved',
            }
          : record
      )
    );
  };

  const markFollowUp = (recordId: string) => {
    setRecords((current) =>
      current.map((record) =>
        record.id === recordId
          ? {
              ...record,
              medicalNotes: `${record.medicalNotes ? `${record.medicalNotes} ` : ''}Follow-up reviewed on ${new Date().toISOString().slice(0, 10)}.`,
              status: 'treated',
            }
          : record
      )
    );
  };

  return (
    <ModuleShell title="Sickbay" subtitle="Medical visits, treatments, and referrals." breadcrumbs={[{ label: 'Dashboard', path: '/dashboard' }, { label: 'Sickbay' }]}>

      <Tabs value={view} onChange={(_, next) => setView(next)} sx={{ mb: 3 }}>
        <Tab value="dashboard" label="Dashboard" />
        <Tab value="receive" label="Receive Patients" />
        <Tab value="diagnosis" label="Record Diagnosis" />
        <Tab value="referrals" label="Approve Referral" />
        <Tab value="tracking" label="Track Students" />
        <Tab value="records" label="Medical Records" />
      </Tabs>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Typography variant="h5">{stats.total}</Typography>
              <Typography variant="body2" color="text.secondary">Total Visits</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Typography variant="h5" color="success.main">{records.filter((record) => record.status === 'treated').length}</Typography>
              <Typography variant="body2" color="text.secondary">Treated</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Typography variant="h5" color="warning.main">{pendingReferrals.length}</Typography>
              <Typography variant="body2" color="text.secondary">Pending Referrals</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Typography variant="h5" color="info.main">{stats.today}</Typography>
              <Typography variant="body2" color="text.secondary">Today's Patients</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {view === 'dashboard' && (
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 7 }}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>Today's Sickbay Queue</Typography>
                <TableContainer component={Paper} variant="outlined">
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Student</TableCell>
                        <TableCell>Symptoms</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell align="right">Action</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {records.slice(0, 5).map((record) => {
                        const student = studentSeed.find((entry) => entry.studentId === record.studentId);
                        return (
                          <TableRow key={record.id} hover>
                            <TableCell>
                              <Typography fontWeight={600}>{student ? `${student.firstName} ${student.lastName}` : record.studentId}</Typography>
                              <Typography variant="body2" color="text.secondary">{record.treatedBy}</Typography>
                            </TableCell>
                            <TableCell>{record.symptoms}</TableCell>
                            <TableCell><Chip size="small" label={record.status.replace('_', ' ')} color={statusColor(record.status) as any} /></TableCell>
                            <TableCell align="right">
                              <Button size="small" onClick={() => openDiagnosisEditor(record)}>Update</Button>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, md: 5 }}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>Staff Actions</Typography>
                <Stack spacing={2}>
                  <Button variant="outlined" startIcon={<Add />} onClick={openIntake}>Receive a new patient</Button>
                  <Button variant="outlined" startIcon={<Save />} onClick={() => setView('diagnosis')}>Record diagnosis</Button>
                  <Button variant="outlined" startIcon={<Verified />} onClick={() => setView('referrals')}>Review hospital referrals</Button>
                  <Button variant="outlined" startIcon={<School />} onClick={() => setView('tracking')}>Track student follow-up</Button>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {view === 'receive' && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Receive Patients</Typography>
            <Alert severity="info" sx={{ mb: 2 }}>Use this intake form when a student arrives at sickbay.</Alert>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <FormControl fullWidth>
                  <InputLabel>Student</InputLabel>
                  <Select value={intakeForm.studentId} label="Student" onChange={(e) => setIntakeForm((current) => ({ ...current, studentId: e.target.value }))}>
                    {studentSeed.map((student) => <MenuItem key={student.studentId} value={student.studentId}>{student.firstName} {student.lastName}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Symptoms" value={intakeForm.symptoms} onChange={(e) => setIntakeForm((current) => ({ ...current, symptoms: e.target.value }))} /></Grid>
              <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Initial Diagnosis" value={intakeForm.diagnosis} onChange={(e) => setIntakeForm((current) => ({ ...current, diagnosis: e.target.value }))} /></Grid>
              <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Treatment" value={intakeForm.treatment} onChange={(e) => setIntakeForm((current) => ({ ...current, treatment: e.target.value }))} /></Grid>
              <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Medication" value={intakeForm.medication} onChange={(e) => setIntakeForm((current) => ({ ...current, medication: e.target.value }))} /></Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <FormControl fullWidth>
                  <InputLabel>Referral Needed</InputLabel>
                  <Select value={intakeForm.referredToHospital ? 'yes' : 'no'} label="Referral Needed" onChange={(e) => setIntakeForm((current) => ({ ...current, referredToHospital: e.target.value === 'yes' }))}>
                    <MenuItem value="no">No</MenuItem>
                    <MenuItem value="yes">Yes</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Follow-up Date" type="date" InputLabelProps={{ shrink: true }} value={intakeForm.followUpDate} onChange={(e) => setIntakeForm((current) => ({ ...current, followUpDate: e.target.value }))} /></Grid>
              {intakeForm.referredToHospital && <Grid size={{ xs: 12 }}><TextField fullWidth label="Hospital Name" value={intakeForm.hospitalName} onChange={(e) => setIntakeForm((current) => ({ ...current, hospitalName: e.target.value }))} /></Grid>}
              <Grid size={{ xs: 12 }}><TextField fullWidth multiline minRows={3} label="Medical Notes" value={intakeForm.medicalNotes} onChange={(e) => setIntakeForm((current) => ({ ...current, medicalNotes: e.target.value }))} /></Grid>
            </Grid>
            <Stack direction="row" spacing={1} sx={{ mt: 3 }}>
              <Button variant="contained" onClick={saveIntake}>Save Record</Button>
              <Button variant="outlined" onClick={() => setView('dashboard')}>Back</Button>
            </Stack>
          </CardContent>
        </Card>
      )}

      {view === 'diagnosis' && (
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Record Diagnosis</Typography>
                {selectedRecord ? (
                  <Stack spacing={2}>
                    <Typography variant="body2" color="text.secondary">Editing {studentSeed.find((entry) => entry.studentId === selectedRecord.studentId)?.firstName} {studentSeed.find((entry) => entry.studentId === selectedRecord.studentId)?.lastName}</Typography>
                    <TextField fullWidth label="Diagnosis" value={diagnosisForm.diagnosis} onChange={(e) => setDiagnosisForm((current) => ({ ...current, diagnosis: e.target.value }))} />
                    <TextField fullWidth label="Treatment" value={diagnosisForm.treatment} onChange={(e) => setDiagnosisForm((current) => ({ ...current, treatment: e.target.value }))} />
                    <TextField fullWidth label="Medication" value={diagnosisForm.medication} onChange={(e) => setDiagnosisForm((current) => ({ ...current, medication: e.target.value }))} />
                    <TextField fullWidth label="Follow-up Date" type="date" InputLabelProps={{ shrink: true }} value={diagnosisForm.followUpDate} onChange={(e) => setDiagnosisForm((current) => ({ ...current, followUpDate: e.target.value }))} />
                    <TextField fullWidth multiline minRows={3} label="Medical Notes" value={diagnosisForm.medicalNotes} onChange={(e) => setDiagnosisForm((current) => ({ ...current, medicalNotes: e.target.value }))} />
                    <FormControl fullWidth>
                      <InputLabel>Status</InputLabel>
                      <Select value={diagnosisForm.status} label="Status" onChange={(e) => setDiagnosisForm((current) => ({ ...current, status: e.target.value as SickbayRecord['status'] }))}>
                        <MenuItem value="under_observation">Under observation</MenuItem>
                        <MenuItem value="treated">Treated</MenuItem>
                        <MenuItem value="referred">Referred</MenuItem>
                      </Select>
                    </FormControl>
                    <Stack direction="row" spacing={1}>
                      <Button variant="contained" startIcon={<Save />} onClick={saveDiagnosis}>Update Record</Button>
                      <Button variant="outlined" onClick={() => setSelectedRecord(null)}>Cancel</Button>
                    </Stack>
                  </Stack>
                ) : (
                  <Alert severity="info">Select a record from Medical Records or the dashboard queue.</Alert>
                )}
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Recent Diagnoses</Typography>
                <Stack spacing={1.5}>
                  {records.slice(0, 4).map((record) => {
                    const student = studentSeed.find((entry) => entry.studentId === record.studentId);
                    return (
                      <Box key={record.id} sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                        <Typography fontWeight={700}>{student ? `${student.firstName} ${student.lastName}` : record.studentId}</Typography>
                        <Typography variant="body2" color="text.secondary">{record.diagnosis}</Typography>
                        <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                          <Chip size="small" label={record.status.replace('_', ' ')} color={statusColor(record.status) as any} />
                          <Button size="small" onClick={() => openDiagnosisEditor(record)}>Edit</Button>
                        </Stack>
                      </Box>
                    );
                  })}
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {view === 'referrals' && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Approve Hospital Referral</Typography>
            <TableContainer component={Paper} variant="outlined">
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Student</TableCell>
                    <TableCell>Hospital</TableCell>
                    <TableCell>Reason</TableCell>
                    <TableCell>Decision</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {records.filter((record) => record.referredToHospital).map((record) => {
                    const student = studentSeed.find((entry) => entry.studentId === record.studentId);
                    return (
                      <TableRow key={record.id} hover>
                        <TableCell>
                          <Typography fontWeight={600}>{student ? `${student.firstName} ${student.lastName}` : record.studentId}</Typography>
                          <Typography variant="body2" color="text.secondary">{record.visitDate}</Typography>
                        </TableCell>
                        <TableCell>{record.hospitalName || 'Hospital referral requested'}</TableCell>
                        <TableCell>{record.medicalNotes || record.symptoms}</TableCell>
                        <TableCell><Chip size="small" label={record.referralDecision || 'pending'} color={referralColor(record.referralDecision) as any} /></TableCell>
                        <TableCell align="right">
                          <Stack direction="row" spacing={1} justifyContent="flex-end">
                            <Button size="small" color="success" startIcon={<CheckCircle />} onClick={() => updateReferral(record.id, 'approved')}>Approve</Button>
                            <Button size="small" color="error" onClick={() => updateReferral(record.id, 'rejected')}>Reject</Button>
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
      )}

      {view === 'tracking' && (
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 4 }}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Track Students</Typography>
                <FormControl fullWidth>
                  <InputLabel>Student</InputLabel>
                  <Select value={selectedPatientId} label="Student" onChange={(e) => setSelectedPatientId(e.target.value)}>
                    {studentSeed.map((student) => <MenuItem key={student.studentId} value={student.studentId}>{student.firstName} {student.lastName}</MenuItem>)}
                  </Select>
                </FormControl>
                <Box sx={{ mt: 3 }}>
                  <Typography variant="body2" color="text.secondary">Latest status</Typography>
                  <Typography variant="h5" fontWeight={700}>{selectedPatientRecords[0]?.status.replace('_', ' ') || 'No visits'}</Typography>
                  <Typography variant="body2" color="text.secondary">Last visit: {selectedPatientRecords[0]?.visitDate || '-'}</Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, md: 8 }}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Student Medical Timeline</Typography>
                <Stack spacing={1.5}>
                  {selectedPatientRecords.map((record) => (
                    <Box key={record.id} sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                      <Typography fontWeight={700}>{record.visitDate}</Typography>
                      <Typography variant="body2" color="text.secondary">{record.symptoms}</Typography>
                      <Typography variant="body2" sx={{ mt: 0.5 }}>Diagnosis: {record.diagnosis}</Typography>
                      <Typography variant="body2">Follow-up: {record.followUpDate || '-'}</Typography>
                      <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                        <Chip size="small" label={record.status.replace('_', ' ')} color={statusColor(record.status) as any} />
                        {record.referredToHospital && <Chip size="small" label={record.hospitalName || 'Hospital referral'} variant="outlined" />}
                      </Stack>
                    </Box>
                  ))}
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {view === 'records' && (
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', mb: 2 }}>
              <Box>
                <Typography variant="h6">Medical Records</Typography>
                <Typography variant="body2" color="text.secondary">Update and review stored sickbay records.</Typography>
              </Box>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                <TextField size="small" placeholder="Search records" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                <FormControl size="small" sx={{ minWidth: 180 }}>
                  <InputLabel>Status</InputLabel>
                  <Select value={filterStatus} label="Status" onChange={(e) => setFilterStatus(e.target.value as typeof filterStatus)}>
                    <MenuItem value="all">All records</MenuItem>
                    <MenuItem value="treated">Treated</MenuItem>
                    <MenuItem value="referred">Referred</MenuItem>
                    <MenuItem value="under_observation">Under observation</MenuItem>
                  </Select>
                </FormControl>
              </Stack>
            </Box>

            <TableContainer component={Paper} variant="outlined">
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Student</TableCell>
                    <TableCell>Diagnosis</TableCell>
                    <TableCell>Treatment</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Referral</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredRecords.map((record) => {
                    const student = studentSeed.find((entry) => entry.studentId === record.studentId);
                    return (
                      <TableRow key={record.id} hover>
                        <TableCell>
                          <Typography fontWeight={600}>{student ? `${student.firstName} ${student.lastName}` : record.studentId}</Typography>
                          <Typography variant="body2" color="text.secondary">{record.visitDate}</Typography>
                        </TableCell>
                        <TableCell>{record.diagnosis}</TableCell>
                        <TableCell>{record.treatment}</TableCell>
                        <TableCell><Chip size="small" label={record.status.replace('_', ' ')} color={statusColor(record.status) as any} /></TableCell>
                        <TableCell><Chip size="small" label={record.referralDecision || (record.referredToHospital ? 'pending' : 'none')} color={referralColor(record.referralDecision) as any} variant="outlined" /></TableCell>
                        <TableCell align="right">
                          <Stack direction="row" spacing={1} justifyContent="flex-end">
                            <Button size="small" onClick={() => { setSelectedPatientId(record.studentId); setView('tracking'); }}>Track</Button>
                            <Button size="small" onClick={() => openDiagnosisEditor(record)}>Edit</Button>
                            {record.referredToHospital && (record.referralDecision ?? 'pending') === 'pending' && <Button size="small" variant="outlined" onClick={() => setView('referrals')}>Review</Button>}
                            <Button size="small" color="success" onClick={() => markFollowUp(record.id)}>Follow-up</Button>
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
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Receive Patient</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <Stack spacing={2}>
            <FormControl fullWidth>
              <InputLabel>Student</InputLabel>
              <Select value={intakeForm.studentId} label="Student" onChange={(e) => setIntakeForm((current) => ({ ...current, studentId: e.target.value }))}>
                {studentSeed.map((student) => <MenuItem key={student.studentId} value={student.studentId}>{student.firstName} {student.lastName}</MenuItem>)}
              </Select>
            </FormControl>
            <TextField label="Symptoms" multiline minRows={3} fullWidth value={intakeForm.symptoms} onChange={(e) => setIntakeForm((current) => ({ ...current, symptoms: e.target.value }))} />
            <TextField label="Initial Diagnosis" fullWidth value={intakeForm.diagnosis} onChange={(e) => setIntakeForm((current) => ({ ...current, diagnosis: e.target.value }))} />
            <TextField label="Treatment" fullWidth value={intakeForm.treatment} onChange={(e) => setIntakeForm((current) => ({ ...current, treatment: e.target.value }))} />
            <TextField label="Medication" fullWidth value={intakeForm.medication} onChange={(e) => setIntakeForm((current) => ({ ...current, medication: e.target.value }))} />
            <FormControl fullWidth>
              <InputLabel>Referral Needed</InputLabel>
              <Select value={intakeForm.referredToHospital ? 'yes' : 'no'} label="Referral Needed" onChange={(e) => setIntakeForm((current) => ({ ...current, referredToHospital: e.target.value === 'yes' }))}>
                <MenuItem value="no">No</MenuItem>
                <MenuItem value="yes">Yes</MenuItem>
              </Select>
            </FormControl>
            <TextField label="Follow-up Date" type="date" fullWidth InputLabelProps={{ shrink: true }} value={intakeForm.followUpDate} onChange={(e) => setIntakeForm((current) => ({ ...current, followUpDate: e.target.value }))} />
            {intakeForm.referredToHospital && <TextField label="Hospital Name" fullWidth value={intakeForm.hospitalName} onChange={(e) => setIntakeForm((current) => ({ ...current, hospitalName: e.target.value }))} />}
            <TextField label="Medical Notes" multiline minRows={3} fullWidth value={intakeForm.medicalNotes} onChange={(e) => setIntakeForm((current) => ({ ...current, medicalNotes: e.target.value }))} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={saveIntake}>Save Record</Button>
        </DialogActions>
      </Dialog>
    </ModuleShell>
  );
};

export default Sickbay;
