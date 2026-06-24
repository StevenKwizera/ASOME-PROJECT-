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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Stack,
} from '@mui/material';
import { Add, Download, Payment } from '@mui/icons-material';
import { formatCurrency, studentSeed } from '../data/adminMockData';
import { PaymentRecord, FeeStructure, Invoice } from '../types';
import { armsStore } from '../data/armsStore';
import RequirePermission from '../components/auth/RequirePermission';
import { usePermission } from '../hooks/usePermission';
import { useAuth } from '../contexts/AuthContext';
import { getLinkedStudent } from '../utils/studentLink';
import { downloadCsv } from '../utils/export';
import { Tabs, Tab } from '@mui/material';

const statusColor = (status: PaymentRecord['status']) => (status === 'paid' ? 'success' : status === 'pending' ? 'warning' : 'error');

const BillingManagement: React.FC = () => {
  const { user } = useAuth();
  const { has } = usePermission();
  const canManage = has('billing:manage');
  const [tab, setTab] = useState(0);
  const [payments, setPayments] = useState<PaymentRecord[]>(armsStore.getPayments());
  const [fees, setFees] = useState<FeeStructure[]>(armsStore.getFees());
  const [invoices, setInvoices] = useState<Invoice[]>(armsStore.getInvoices());
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | PaymentRecord['status']>('all');
  const [studentFilter, setStudentFilter] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<PaymentRecord | null>(null);
  const [form, setForm] = useState({
    studentId: studentSeed[0].studentId,
    category: 'tuition' as PaymentRecord['category'],
    amount: 0,
    dueDate: '',
    description: '',
  });

  const studentPayments = useMemo(() => {
    if (canManage || !user) return payments;
    const linked = getLinkedStudent(user);
    return linked ? payments.filter((p) => p.studentId === linked.id) : [];
  }, [payments, canManage, user]);

  const filteredPayments = useMemo(
    () =>
      studentPayments.filter((payment) => {
        const matchesSearch =
          payment.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          payment.studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
          payment.invoiceNo.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'all' || payment.status === statusFilter;
        const matchesStudent = studentFilter === 'all' || payment.studentId === studentFilter;
        return matchesSearch && matchesStatus && matchesStudent;
      }),
    [studentPayments, searchTerm, statusFilter, studentFilter]
  );

  const saveInvoice = () => {
    const student = studentSeed.find((item) => item.studentId === form.studentId);
    const payload: PaymentRecord = {
      id: `pay-${Date.now()}`,
      studentId: form.studentId,
      studentName: student ? `${student.firstName} ${student.lastName}` : form.studentId,
      category: form.category,
      amount: form.amount,
      dueDate: form.dueDate,
      status: 'pending',
      invoiceNo: `INV-${Date.now().toString().slice(-4)}`,
      description: form.description,
    };
    const next = [payload, ...payments];
    setPayments(next);
    armsStore.setPayments(next);
    setDialogOpen(false);
  };

  const markPaid = (id: string) => {
    const next = payments.map((payment) =>
      payment.id === id
        ? { ...payment, status: 'paid' as const, paidDate: new Date().toISOString().slice(0, 10), method: 'Manual update', receiptNo: `RCP-${Date.now().toString().slice(-6)}` }
        : payment
    );
    setPayments(next);
    armsStore.setPayments(next);
  };

  const generateInvoice = (fee: FeeStructure, studentId: string) => {
    const student = studentSeed.find((s) => s.id === studentId);
    const inv: Invoice = {
      id: `inv-${Date.now()}`,
      studentId,
      studentName: student ? `${student.firstName} ${student.lastName}` : studentId,
      feeStructureId: fee.id,
      amount: fee.amount,
      dueDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
      status: 'sent',
      invoiceNo: `INV-${Date.now().toString().slice(-5)}`,
      createdAt: new Date().toISOString(),
    };
    const invs = [inv, ...invoices];
    setInvoices(invs);
    armsStore.setInvoices(invs);
  };

  const stats = {
    revenue: payments.filter((item) => item.status === 'paid').reduce((sum, item) => sum + item.amount, 0),
    pending: payments.filter((item) => item.status === 'pending').reduce((sum, item) => sum + item.amount, 0),
    overdue: payments.filter((item) => item.status === 'overdue').reduce((sum, item) => sum + item.amount, 0),
    count: payments.length,
  };

  return (
    <RequirePermission anyOf={['billing:manage', 'billing:view']}>
<ModuleShell title="Billing & Payments" subtitle="Fees, invoices, payments, and student balances." breadcrumbs={[{ label: 'Dashboard', path: '/dashboard' }, { label: 'Billing & Payments' }]}>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}><Card><CardContent><Typography variant="h5">{formatCurrency(stats.revenue)}</Typography><Typography variant="body2" color="text.secondary">Collected</Typography></CardContent></Card></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}><Card><CardContent><Typography variant="h5" color="warning.main">{formatCurrency(stats.pending)}</Typography><Typography variant="body2" color="text.secondary">Pending</Typography></CardContent></Card></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}><Card><CardContent><Typography variant="h5" color="error.main">{formatCurrency(stats.overdue)}</Typography><Typography variant="body2" color="text.secondary">Overdue</Typography></CardContent></Card></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}><Card><CardContent><Typography variant="h5" color="info.main">{stats.count}</Typography><Typography variant="body2" color="text.secondary">Invoices</Typography></CardContent></Card></Grid>
      </Grid>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
            <TextField fullWidth placeholder="Search by student or invoice" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            <FormControl sx={{ minWidth: 180 }}>
              <InputLabel>Status</InputLabel>
              <Select value={statusFilter} label="Status" onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}>
                <MenuItem value="all">All statuses</MenuItem>
                <MenuItem value="paid">Paid</MenuItem>
                <MenuItem value="pending">Pending</MenuItem>
                <MenuItem value="overdue">Overdue</MenuItem>
              </Select>
            </FormControl>
            <FormControl sx={{ minWidth: 220 }}>
              <InputLabel>Student</InputLabel>
              <Select value={studentFilter} label="Student" onChange={(e) => setStudentFilter(e.target.value)}>
                <MenuItem value="all">All students</MenuItem>
                {studentSeed.map((student) => (
                  <MenuItem key={student.studentId} value={student.studentId}>{student.firstName} {student.lastName}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>
        </CardContent>
      </Card>

      <TableContainer component={Paper} variant="outlined">
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Invoice</TableCell>
              <TableCell>Student</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Amount</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Due Date</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredPayments.map((payment) => (
              <TableRow key={payment.id} hover>
                <TableCell>
                  <Typography fontWeight={600}>{payment.invoiceNo}</Typography>
                  <Typography variant="body2" color="text.secondary">{payment.description}</Typography>
                </TableCell>
                <TableCell>{payment.studentName}</TableCell>
                <TableCell><Chip size="small" label={payment.category} variant="outlined" /></TableCell>
                <TableCell>{formatCurrency(payment.amount)}</TableCell>
                <TableCell><Chip size="small" label={payment.status} color={statusColor(payment.status) as any} /></TableCell>
                <TableCell>{payment.dueDate}</TableCell>
                <TableCell align="right">
                  <Stack direction="row" spacing={1} justifyContent="flex-end">
                    <Button size="small" onClick={() => setSelectedPayment(payment)}>View</Button>
                    {payment.status !== 'paid' && (
                      <Button size="small" startIcon={<Payment />} onClick={() => markPaid(payment.id)}>
                        Mark Paid
                      </Button>
                    )}
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Generate Invoice</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <Stack spacing={2}>
            <FormControl fullWidth>
              <InputLabel>Student</InputLabel>
              <Select value={form.studentId} label="Student" onChange={(e) => setForm((current) => ({ ...current, studentId: e.target.value }))}>
                {studentSeed.map((student) => (
                  <MenuItem key={student.studentId} value={student.studentId}>{student.firstName} {student.lastName}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>Category</InputLabel>
              <Select value={form.category} label="Category" onChange={(e) => setForm((current) => ({ ...current, category: e.target.value as PaymentRecord['category'] }))}>
                <MenuItem value="tuition">Tuition</MenuItem>
                <MenuItem value="accommodation">Accommodation</MenuItem>
                <MenuItem value="medical">Medical</MenuItem>
                <MenuItem value="other">Other</MenuItem>
              </Select>
            </FormControl>
            <TextField type="number" label="Amount" fullWidth value={form.amount} onChange={(e) => setForm((current) => ({ ...current, amount: Number(e.target.value) }))} />
            <TextField type="date" label="Due Date" InputLabelProps={{ shrink: true }} fullWidth value={form.dueDate} onChange={(e) => setForm((current) => ({ ...current, dueDate: e.target.value }))} />
            <TextField label="Description" fullWidth value={form.description} onChange={(e) => setForm((current) => ({ ...current, description: e.target.value }))} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={saveInvoice}>Generate</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(selectedPayment)} onClose={() => setSelectedPayment(null)} fullWidth maxWidth="sm">
        <DialogTitle>Payment Details</DialogTitle>
        <DialogContent dividers>
          {selectedPayment && (
            <Stack spacing={1.5}>
              <Typography><strong>Invoice:</strong> {selectedPayment.invoiceNo}</Typography>
              <Typography><strong>Student:</strong> {selectedPayment.studentName}</Typography>
              <Typography><strong>Amount:</strong> {formatCurrency(selectedPayment.amount)}</Typography>
              <Typography><strong>Status:</strong> {selectedPayment.status}</Typography>
              <Typography><strong>Method:</strong> {selectedPayment.method || '-'}</Typography>
              <Typography><strong>Paid date:</strong> {selectedPayment.paidDate || '-'}</Typography>
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelectedPayment(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </ModuleShell>
    </RequirePermission>
  );
};

export default BillingManagement;
