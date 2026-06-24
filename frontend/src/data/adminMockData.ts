import { Announcement, AttendanceRecord, MaintenanceRequest, PermissionRequest, Room, Residence, RoomApplication, SickbayRecord, Student } from '../types';

export type { RoomApplication };

export interface PaymentRecord {
  id: string;
  studentId: string;
  studentName: string;
  category: 'tuition' | 'accommodation' | 'medical' | 'other';
  amount: number;
  dueDate: string;
  paidDate?: string;
  method?: string;
  status: 'paid' | 'pending' | 'overdue';
  invoiceNo: string;
  description: string;
}

export interface SystemSetting {
  id: string;
  label: string;
  description: string;
  value: string | boolean | number;
  type: 'toggle' | 'text' | 'select' | 'number';
  options?: string[];
}

export const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);

export const residenceSeed: Residence[] = [
  { id: 'res-1', name: 'ASOME Male Residence', code: 'MRA', totalFloors: 6, totalRooms: 60, capacity: 120, currentOccupancy: 110 },
  { id: 'res-2', name: 'ASOME Female Residence', code: 'FRB', totalFloors: 6, totalRooms: 60, capacity: 120, currentOccupancy: 110 },
];

const createResidenceRooms = (residenceId: string, prefix: string, floorLabel: string[]) =>
  Array.from({ length: 60 }, (_, index) => {
    const floor = Math.floor(index / 10);
    const roomOnFloor = index % 10 + 1;
    const roomNumber = `${prefix}${floor + 1}${roomOnFloor.toString().padStart(2, '0')}`;
    const occupied = index < 55;

    return {
      id: `${residenceId}-room-${index + 1}`,
      residenceId,
      floor: floor + 1,
      roomNumber,
      capacity: 2,
      currentOccupancy: occupied ? 2 : 0,
      status: occupied ? 'occupied' : 'available',
      type: 'double',
      amenities: ['wifi', 'bathroom', 'power'],
    } satisfies Room;
  });

export const roomSeed: Room[] = [
  ...createResidenceRooms('res-1', 'M', ['Basement', 'Ground', 'First', 'Second', 'Third', 'Fourth']),
  ...createResidenceRooms('res-2', 'F', ['Basement', 'Ground', 'First', 'Second', 'Third', 'Fourth']),
] as Room[];

export const roomApplicationSeed: RoomApplication[] = [
  {
    id: 'app-1',
    studentId: 'MD/0006/21',
    studentName: 'USABYIMBABAZI Grace',
    preferredResidenceId: 'res-2',
    preferredRoomId: 'res-2-room-56',
    reason: 'Need a quieter room close to the nursing block.',
    status: 'pending',
    requestedAt: '2026-04-02T09:20:00',
  },
  {
    id: 'app-2',
    studentId: 'MD/0003/21',
    studentName: 'ALAFI Samuel Jino Pere',
    preferredResidenceId: 'res-1',
    preferredRoomId: 'res-1-room-56',
    reason: 'Room swap request due to noise issues.',
    status: 'approved',
    requestedAt: '2026-04-01T11:10:00',
    reviewedBy: 'Floor Leader Aline',
    reviewedAt: '2026-04-01T14:30:00',
  },
];

type StudentSeedInput = {
  id: string;
  fullName: string;
  roomId?: string;
  assignedDate?: string;
};

const buildStudent = ({ id, fullName, roomId, assignedDate }: StudentSeedInput): Student => {
  const [firstName, ...lastNameParts] = fullName.split(' ');
  const cleanId = id.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const digits = id.replace(/\D/g, '');

  return {
    id,
    userId: `user-${cleanId}`,
    studentId: id,
    firstName,
    lastName: lastNameParts.join(' '),
    email: `${cleanId}@asome.edu`,
    phone: `+250788${digits.slice(-6).padStart(6, '0')}`,
    roomAssignment: roomId
      ? {
          id: `assign-${cleanId}`,
          studentId: id,
          roomId,
          assignedDate: assignedDate || '2025-02-15',
        }
      : undefined,
    status: 'active',
    admissionDate: '2021-09-01',
    program: 'Medicine',
    year: '6',
    gpa: 3.6,
    emergencyContact: '',
    emergencyPhone: '',
  };
};

export const studentSeed: Student[] = [
  buildStudent({ id: 'MD/0001/21', fullName: 'GUTU Garemewu Biru', roomId: 'res-1-room-1', assignedDate: '2025-02-15' }),
  buildStudent({ id: 'MD/0002/21', fullName: 'ZANGA Maurel Bradley', roomId: 'res-1-room-2', assignedDate: '2025-02-11' }),
  buildStudent({ id: 'MD/0003/21', fullName: 'ALAFI Samuel Jino Pere', roomId: 'res-2-room-1', assignedDate: '2025-02-18' }),
  buildStudent({ id: 'MD/0004/21', fullName: 'ROLANDE Ufoymungu Uchuki', roomId: 'res-2-room-2', assignedDate: '2025-02-08' }),
  buildStudent({ id: 'MD/0006/21', fullName: 'MONICA D Suku', roomId: 'res-2-room-3', assignedDate: '2025-02-20' }),
  buildStudent({ id: 'MD/0007/21', fullName: 'NSABANGA Kabeya Phily', roomId: 'res-1-room-3', assignedDate: '2025-02-20' }),
  buildStudent({ id: 'MD/0008/21', fullName: 'UWONKUNDA Christella' }),
  buildStudent({ id: 'MD/0009/21', fullName: 'IVY Jelagat' }),
  buildStudent({ id: 'MD/0010/21', fullName: 'MUKUNZI Ruyumbu Dickson' }),
  buildStudent({ id: 'MD/0011/21', fullName: 'OBISI Nelson Kombo' }),
  buildStudent({ id: 'MD/0013/21', fullName: 'ISHIMWE Hakizuwera Espoir' }),
  buildStudent({ id: 'MD/0014/21', fullName: 'BYIRINGIRO Jean De Dieu' }),
  buildStudent({ id: 'MD/0015/21', fullName: 'USABYIMBABAZI Grace' }),
  buildStudent({ id: 'MD/0016/21', fullName: 'NIYOGISUBIZO Bosco' }),
  buildStudent({ id: 'MD/0017/21', fullName: 'ISHIMWE David' }),
  buildStudent({ id: 'MD/0018/21', fullName: 'AHIMANA Joel' }),
  buildStudent({ id: 'MD/0019/21', fullName: 'KAMANZI Bright Humphrey' }),
  buildStudent({ id: 'MD/0020/21', fullName: 'MAZIMPAKA Benoit' }),
  buildStudent({ id: 'MD/0021/21', fullName: 'MPANO Herve Raymond' }),
  buildStudent({ id: 'MD/0022/21', fullName: 'MUGISHA Ambrose' }),
  buildStudent({ id: 'MD/0023/21', fullName: 'NAYEBARE Brian' }),
  buildStudent({ id: 'MD/0024/21', fullName: 'NDAMUKUNDA Hubert' }),
  buildStudent({ id: 'MD/0025/21', fullName: 'NIYONSHIMA Ange' }),
  buildStudent({ id: 'MD/0026/21', fullName: 'NYIRANZABAHIMANA Angelique' }),
  buildStudent({ id: 'MD/0027/21', fullName: 'RUKIZANGABO Janvier Cedrick' }),
  buildStudent({ id: 'MD/0028/21', fullName: 'SHYAKA Fiacre' }),
  buildStudent({ id: 'MD/0029/21', fullName: 'UMULISA Manzi Odile' }),
  buildStudent({ id: 'MD/0030/21', fullName: 'UWIZERA Jonathan' }),
  buildStudent({ id: 'MD/0031/21', fullName: 'AMIZERO Divine' }),
  buildStudent({ id: 'MD/0032/21', fullName: 'IRADUKUNDA Steven' }),
  buildStudent({ id: 'MD/0034/21', fullName: 'IRIHO Subira' }),
  buildStudent({ id: 'MD/0035/21', fullName: 'ELIZABETH Kirabo Ssekidde' }),
  buildStudent({ id: 'MD/0036/21', fullName: 'MUHIZI Maxime Ruhaya' }),
];

export const paymentSeed: PaymentRecord[] = [
  {
    id: 'pay-1',
    studentId: 'MD/0001/21',
    studentName: 'GUTU Garemewu Biru',
    category: 'tuition',
    amount: 1200000,
    dueDate: '2026-04-15',
    paidDate: '2026-04-08',
    method: 'Bank Transfer',
    status: 'paid',
    invoiceNo: 'INV-2401',
    description: 'Semester tuition fee',
  },
  {
    id: 'pay-2',
    studentId: 'MD/0002/21',
    studentName: 'ZANGA Maurel Bradley',
    category: 'accommodation',
    amount: 450000,
    dueDate: '2026-04-20',
    status: 'pending',
    invoiceNo: 'INV-2402',
    description: 'Hostel accommodation fee',
  },
  {
    id: 'pay-3',
    studentId: 'MD/0003/21',
    studentName: 'ALAFI Samuel Jino Pere',
    category: 'other',
    amount: 85000,
    dueDate: '2026-03-15',
    status: 'overdue',
    invoiceNo: 'INV-2403',
    description: 'Library fee',
  },
  {
    id: 'pay-4',
    studentId: 'MD/0004/21',
    studentName: 'ROLANDE Ufoymungu Uchuki',
    category: 'tuition',
    amount: 250000,
    dueDate: '2026-04-25',
    status: 'pending',
    invoiceNo: 'INV-2404',
    description: 'Top-up payment',
  },
  {
    id: 'pay-5',
    studentId: 'MD/0006/21',
    studentName: 'MONICA D Suku',
    category: 'accommodation',
    amount: 180000,
    dueDate: '2026-04-10',
    paidDate: '2026-04-05',
    method: 'Mobile Money',
    status: 'paid',
    invoiceNo: 'INV-2405',
    description: 'Residential fee',
  },
];

export const maintenanceSeed: MaintenanceRequest[] = [
  { id: 'm-1', studentId: 'MD/0001/21', roomId: 'res-1-room-1', category: 'plumbing', description: 'Leaking faucet in bathroom sink', priority: 'medium', status: 'pending', submittedDate: '2026-04-01T10:30:00' },
  { id: 'm-2', studentId: 'MD/0002/21', roomId: 'res-1-room-2', category: 'electrical', description: 'Lamp not working', priority: 'low', status: 'in_progress', submittedDate: '2026-04-02T09:15:00', assignedTo: 'Maintenance Team A' },
  { id: 'm-3', studentId: 'MD/0003/21', roomId: 'res-2-room-1', category: 'furniture', description: 'Broken chair leg', priority: 'high', status: 'completed', submittedDate: '2026-03-30T14:00:00', resolvedDate: '2026-04-01T15:30:00', assignedTo: 'Maintenance Team B' },
  { id: 'm-4', studentId: 'MD/0004/21', roomId: 'res-2-room-2', category: 'cleaning', description: 'Room needs deep cleaning', priority: 'medium', status: 'pending', submittedDate: '2026-04-02T16:45:00' },
  { id: 'm-5', studentId: 'MD/0006/21', roomId: 'res-2-room-3', category: 'other', description: 'Window pane cracked', priority: 'urgent', status: 'pending', submittedDate: '2026-04-02T11:20:00' },
];

export const permissionSeed: PermissionRequest[] = [
  { id: 'p-1', studentId: 'MD/0001/21', type: 'leave', startDate: '2026-04-05', endDate: '2026-04-07', reason: 'Family emergency', status: 'approved', approvedBy: 'Floor Leader GUTU', approvedDate: '2026-04-02T10:30:00' },
  { id: 'p-2', studentId: 'MD/0002/21', type: 'movement', startDate: '2026-04-03', endDate: '2026-04-03', reason: 'Library study group', status: 'pending' },
  { id: 'p-3', studentId: 'MD/0003/21', type: 'overnight', startDate: '2026-04-09', endDate: '2026-04-10', reason: 'University conference', status: 'rejected', approvedBy: 'Monitor Aline', approvedDate: '2026-04-01T14:15:00', rejectionReason: 'Insufficient notice period.' },
  { id: 'p-4', studentId: 'MD/0004/21', type: 'late_entry', startDate: '2026-04-06', endDate: '2026-04-06', reason: 'Part-time job ends late', status: 'approved', approvedBy: 'Floor Leader GUTU', approvedDate: '2026-04-03T09:00:00' },
];

export const sickbaySeed: SickbayRecord[] = [
  { id: 's-1', studentId: 'MD/0001/21', visitDate: '2026-04-01', symptoms: 'Headache and fever', diagnosis: 'Viral infection', treatment: 'Paracetamol and rest', medication: 'Paracetamol 500mg', referredToHospital: false, treatedBy: 'Nurse Aline', status: 'treated', medicalNotes: 'Advised rest and fluids.' },
  { id: 's-2', studentId: 'MD/0002/21', visitDate: '2026-04-02', symptoms: 'Stomach pain', diagnosis: 'Food poisoning', treatment: 'Hydration and monitoring', referredToHospital: true, hospitalName: 'Kigali University Hospital', treatedBy: 'Dr. Eric', followUpDate: '2026-04-04', status: 'referred', referralDecision: 'pending', medicalNotes: 'Waiting for hospital referral approval.' },
  { id: 's-3', studentId: 'MD/0003/21', visitDate: '2026-04-03', symptoms: 'Sprained ankle', diagnosis: 'Minor ankle sprain', treatment: 'Compression and rest', medication: 'Pain relief gel', referredToHospital: false, treatedBy: 'Nurse Aline', status: 'under_observation', medicalNotes: 'Monitor swelling for 48 hours.' },
];

export const attendanceSeed: AttendanceRecord[] = [
  { id: 'a-1', studentId: 'MD/0001/21', date: '2026-04-01', status: 'present', markedBy: 'Floor Leader', markedTime: '18:02', notes: 'On time' },
  { id: 'a-2', studentId: 'MD/0002/21', date: '2026-04-01', status: 'late', markedBy: 'Floor Leader', markedTime: '18:10', notes: 'Arrived 10 minutes late' },
  { id: 'a-3', studentId: 'MD/0003/21', date: '2026-04-01', status: 'absent', markedBy: 'Monitor', markedTime: '18:15' },
  { id: 'a-4', studentId: 'MD/0004/21', date: '2026-04-01', status: 'present', markedBy: 'Monitor', markedTime: '18:01' },
  { id: 'a-5', studentId: 'MD/0006/21', date: '2026-04-01', status: 'excused', markedBy: 'Admin', markedTime: '18:05', notes: 'Approved leave' },
];

export const announcementSeed: Announcement[] = [
  { id: 'n-1', title: 'Semester fee deadline', content: 'All students must clear tuition and accommodation fees by April 20.', type: 'urgent', targetAudience: 'all', postedBy: 'Student Life Department', postedDate: '2026-04-01', expiryDate: '2026-04-20', isActive: true },
  { id: 'n-2', title: 'Water outage on Block B', content: 'Maintenance will shut water supply for repairs from 6 PM to 8 PM.', type: 'maintenance', targetAudience: 'student', postedBy: 'Residence Admin', postedDate: '2026-04-02', expiryDate: '2026-04-03', isActive: true },
  { id: 'n-3', title: 'Attendance reminder', content: 'All floor leaders should submit evening attendance by 7 PM.', type: 'policy', targetAudience: 'floor_leader', postedBy: 'Admin', postedDate: '2026-04-02', isActive: true },
];

export const systemSettingsSeed: SystemSetting[] = [
  { id: 'set-1', label: 'Auto approve movement requests', description: 'Allow routine movement requests to be auto-approved after policy checks.', value: false, type: 'toggle' },
  { id: 'set-2', label: 'Default payment currency', description: 'Currency used for invoices and payment reports.', value: 'USD', type: 'select', options: ['USD', 'RWF'] },
  { id: 'set-3', label: 'Late attendance threshold', description: 'Minutes allowed before a student is marked late.', value: 10, type: 'number' },
  { id: 'set-4', label: 'Default notification channel', description: 'Primary channel for announcements and alerts.', value: 'In-app', type: 'select', options: ['In-app', 'Email', 'SMS'] },
  { id: 'set-5', label: 'Maintenance escalation email', description: 'Email receiving urgent maintenance escalations.', value: 'maintenance@asome.edu', type: 'text' },
];
