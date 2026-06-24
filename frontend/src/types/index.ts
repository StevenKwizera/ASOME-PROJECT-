export type UserRole =
  | 'admin'
  | 'student'
  | 'floor_leader'
  | 'monitor'
  | 'sickbay_staff'
  | 'maintenance_staff'
  | 'finance_officer';

export type UserStatus = 'active' | 'suspended' | 'pending';

export interface User {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  firstName: string;
  lastName: string;
  profileImage?: string;
  canLogin?: boolean;
  status?: UserStatus;
  phone?: string;
  mfaEnabled?: boolean;
  lastLogin?: string;
  assignedFloor?: number;
  assignedResidenceId?: string;
  studentId?: string;
}

export interface Student {
  id: string;
  userId: string;
  studentId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  roomAssignment?: RoomAssignment;
  status: 'active' | 'inactive' | 'checked_out' | 'waiting';
  admissionDate: string;
  program: string;
  year: string;
  gpa?: number;
  emergencyContact?: string;
  emergencyPhone?: string;
}

export interface Residence {
  id: string;
  name: string;
  code: string;
  totalFloors: number;
  totalRooms: number;
  capacity: number;
  currentOccupancy: number;
  restrictions?: string[];
}

export interface Floor {
  id: string;
  residenceId: string;
  floorNumber: number;
  label: string;
  capacity: number;
  currentOccupancy: number;
}

export interface Room {
  id: string;
  residenceId: string;
  floor: number;
  roomNumber: string;
  capacity: number;
  currentOccupancy: number;
  status: 'available' | 'occupied' | 'maintenance' | 'reserved';
  type: 'single' | 'double' | 'triple' | 'quad';
  amenities: string[];
  condition?: 'good' | 'fair' | 'poor';
  restrictions?: string[];
}

export interface RoomAssignment {
  id: string;
  studentId: string;
  roomId: string;
  assignedDate: string;
  status?: 'active' | 'transferred' | 'ended';
  checkInDate?: string;
  checkOutDate?: string;
}

export interface RoomApplication {
  id: string;
  studentId: string;
  studentName: string;
  preferredResidenceId: string;
  preferredRoomId?: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected' | 'assigned';
  requestedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
  assignedRoomId?: string;
  notes?: string;
}

export interface WaitingListEntry {
  id: string;
  studentId: string;
  studentName: string;
  preferredResidenceId: string;
  priority: number;
  addedAt: string;
  status: 'waiting' | 'offered' | 'assigned' | 'cancelled';
}

export interface AllocationHistory {
  id: string;
  studentId: string;
  fromRoomId?: string;
  toRoomId: string;
  action: 'assign' | 'transfer' | 'check_in' | 'check_out';
  performedBy: string;
  performedAt: string;
  notes?: string;
}

export interface MaintenanceRequest {
  id: string;
  studentId: string;
  roomId: string;
  category: 'plumbing' | 'electrical' | 'furniture' | 'cleaning' | 'other';
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'in_progress' | 'completed' | 'rejected';
  submittedDate: string;
  resolvedDate?: string;
  assignedTo?: string;
  notes?: string;
  workOrderId?: string;
}

export interface WorkOrder {
  id: string;
  requestId: string;
  title: string;
  assignedTo: string;
  status: 'open' | 'in_progress' | 'completed';
  createdAt: string;
  completedAt?: string;
}

export interface PermissionRequest {
  id: string;
  studentId: string;
  type: 'leave' | 'movement' | 'late_entry' | 'overnight';
  startDate: string;
  endDate: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  approvedBy?: string;
  approvedDate?: string;
  rejectionReason?: string;
}

export interface PolicyViolation {
  id: string;
  studentId: string;
  type: string;
  description: string;
  date: string;
  status: 'open' | 'resolved' | 'escalated';
  actionTaken?: string;
}

export interface SickbayRecord {
  id: string;
  studentId: string;
  visitDate: string;
  symptoms: string;
  diagnosis: string;
  treatment: string;
  medication?: string;
  referredToHospital: boolean;
  hospitalName?: string;
  treatedBy: string;
  followUpDate?: string;
  status: 'treated' | 'referred' | 'under_observation';
  referralDecision?: 'pending' | 'approved' | 'rejected';
  referralDecisionBy?: string;
  referralDecisionDate?: string;
  medicalNotes?: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  markedBy: string;
  markedTime: string;
  notes?: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  type: 'general' | 'urgent' | 'maintenance' | 'policy' | 'event';
  targetAudience: UserRole | 'all';
  postedBy: string;
  postedDate: string;
  expiryDate?: string;
  isActive: boolean;
}

export interface FeeStructure {
  id: string;
  name: string;
  category: 'accommodation' | 'tuition' | 'medical' | 'other';
  amount: number;
  billingCycle: 'semester' | 'monthly' | 'annual';
  active: boolean;
}

export interface Invoice {
  id: string;
  studentId: string;
  studentName: string;
  feeStructureId: string;
  amount: number;
  dueDate: string;
  status: 'draft' | 'sent' | 'paid' | 'overdue';
  invoiceNo: string;
  createdAt: string;
}

export interface PaymentRecord {
  id: string;
  studentId: string;
  studentName: string;
  invoiceId?: string;
  category: 'tuition' | 'accommodation' | 'medical' | 'other';
  amount: number;
  dueDate: string;
  paidDate?: string;
  method?: string;
  status: 'paid' | 'pending' | 'overdue';
  invoiceNo: string;
  description: string;
  receiptNo?: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
  read: boolean;
  createdAt: string;
  actionUrl?: string;
}

export interface MessageTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  channel: 'in_app' | 'email' | 'sms';
}

export interface CommunicationLog {
  id: string;
  channel: string;
  recipient: string;
  subject: string;
  sentAt: string;
  sentBy: string;
}

export type MessageAudience =
  | 'all_users'
  | 'all_students'
  | 'all_staff'
  | 'by_role'
  | 'selected_users';

export interface DirectMessage {
  id: string;
  fromUserId: string;
  fromUserName: string;
  fromRole: UserRole;
  audience: MessageAudience;
  toUserIds: string[];
  toRoles: UserRole[];
  subject: string;
  body: string;
  readBy: string[];
  createdAt: string;
  priority: 'normal' | 'urgent';
}

export interface AuditLogEntry {
  id: string;
  userId: string;
  userName: string;
  action: string;
  module: string;
  details: string;
  ipAddress?: string;
  timestamp: string;
  severity: 'info' | 'warning' | 'critical';
}

export interface LoginActivity {
  id: string;
  userId: string;
  email: string;
  success: boolean;
  timestamp: string;
  ipAddress?: string;
  userAgent?: string;
}

export interface DashboardStats {
  totalStudents: number;
  totalRooms: number;
  occupiedRooms: number;
  availableRooms: number;
  occupancyRate: number;
  pendingMaintenance: number;
  pendingPermissions: number;
  sickbayVisitsToday: number;
  attendanceRate: number;
  outstandingBalance: number;
}

export interface SystemSetting {
  id: string;
  label: string;
  description: string;
  value: string | boolean | number;
  type: 'toggle' | 'text' | 'select' | 'number';
  options?: string[];
}

export interface SessionInfo {
  id: string;
  device: string;
  location: string;
  lastActive: string;
  current: boolean;
}

export interface PasswordResetToken {
  email: string;
  token: string;
  expiresAt: string;
}
