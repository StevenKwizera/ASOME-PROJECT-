import {
  Announcement,
  AttendanceRecord,
  FeeStructure,
  Floor,
  Invoice,
  MaintenanceRequest,
  MessageTemplate,
  NotificationItem,
  PaymentRecord,
  PermissionRequest,
  PolicyViolation,
  Room,
  SickbayRecord,
  Student,
  WaitingListEntry,
  AllocationHistory,
  WorkOrder,
  Residence,
  CommunicationLog,
  DirectMessage,
  RoomApplication,
} from '../types';
import { database } from '../services/database';

export { buildFloorsFromResidences } from './armsStoreHelpers';

export type PasswordResetEntry = { email: string; token: string; expiresAt: string };

const LEGACY_KEYS = [
  'arms-students', 'arms-rooms', 'arms-maintenance', 'arms-permissions',
  'arms-attendance', 'arms-announcements', 'arms-payments', 'arms-sickbay',
];

const migrateLegacyStorage = () => {
  if (typeof window === 'undefined') return;
  const hasLegacy = LEGACY_KEYS.some((k) => window.localStorage.getItem(k));
  if (!hasLegacy) return;
  try {
    const map: Record<string, 'students' | 'rooms' | 'maintenance' | 'permissions' | 'attendance' | 'announcements' | 'payments' | 'sickbay'> = {
      'arms-students': 'students',
      'arms-rooms': 'rooms',
      'arms-maintenance': 'maintenance',
      'arms-permissions': 'permissions',
      'arms-attendance': 'attendance',
      'arms-announcements': 'announcements',
      'arms-payments': 'payments',
      'arms-sickbay': 'sickbay',
    };
    Object.entries(map).forEach(([legacyKey, collection]) => {
      const raw = window.localStorage.getItem(legacyKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          database.set(collection, parsed);
        }
      }
    });
  } catch {
    // keep seeded database
  }
};

migrateLegacyStorage();

export const armsStore = {
  getStudents: () => database.get('students'),
  setStudents: (d: Student[]) => database.set('students', d),
  getRooms: () => database.get('rooms'),
  setRooms: (d: Room[]) => database.set('rooms', d),
  getResidences: () => database.get('residences'),
  setResidences: (d: Residence[]) => database.set('residences', d),
  getFloors: () => database.get('floors'),
  setFloors: (d: Floor[]) => database.set('floors', d),
  getMaintenance: () => database.get('maintenance'),
  setMaintenance: (d: MaintenanceRequest[]) => database.set('maintenance', d),
  getWorkOrders: () => database.get('workOrders'),
  setWorkOrders: (d: WorkOrder[]) => database.set('workOrders', d),
  getPermissions: () => database.get('permissions'),
  setPermissions: (d: PermissionRequest[]) => database.set('permissions', d),
  getViolations: () => database.get('violations'),
  setViolations: (d: PolicyViolation[]) => database.set('violations', d),
  getSickbay: () => database.get('sickbay'),
  setSickbay: (d: SickbayRecord[]) => database.set('sickbay', d),
  getAttendance: () => database.get('attendance'),
  setAttendance: (d: AttendanceRecord[]) => database.set('attendance', d),
  getAnnouncements: () => database.get('announcements'),
  setAnnouncements: (d: Announcement[]) => database.set('announcements', d),
  getPayments: () => database.get('payments'),
  setPayments: (d: PaymentRecord[]) => database.set('payments', d),
  getFees: () => database.get('fees'),
  setFees: (d: FeeStructure[]) => database.set('fees', d),
  getInvoices: () => database.get('invoices'),
  setInvoices: (d: Invoice[]) => database.set('invoices', d),
  getNotifications: () => database.get('notifications'),
  setNotifications: (d: NotificationItem[]) => database.set('notifications', d),
  getTemplates: () => database.get('templates'),
  setTemplates: (d: MessageTemplate[]) => database.set('templates', d),
  getComms: () => database.get('comms'),
  setComms: (d: CommunicationLog[]) => database.set('comms', d),
  getMessages: () => database.get('messages') ?? [],
  setMessages: (d: DirectMessage[]) => database.set('messages', d),
  getWaitingList: () => database.get('waitingList'),
  setWaitingList: (d: WaitingListEntry[]) => database.set('waitingList', d),
  getAllocationHistory: () => database.get('allocationHistory'),
  setAllocationHistory: (d: AllocationHistory[]) => database.set('allocationHistory', d),
  getRoomApplications: () => database.get('roomApplications') ?? [],
  setRoomApplications: (d: RoomApplication[]) => database.set('roomApplications', d),
  getPasswordResets: (): PasswordResetEntry[] => {
    if (typeof window === 'undefined') return [];
    const raw = window.localStorage.getItem('arms-password-resets');
    return raw ? (JSON.parse(raw) as PasswordResetEntry[]) : [];
  },
  setPasswordResets: (d: PasswordResetEntry[]) => {
    if (typeof window !== 'undefined') window.localStorage.setItem('arms-password-resets', JSON.stringify(d));
  },
  getMfaPending: () => (typeof window !== 'undefined' ? window.sessionStorage.getItem('arms-mfa-pending') : null),
  setMfaPending: (userId: string | null) => {
    if (typeof window === 'undefined') return;
    if (userId) window.sessionStorage.setItem('arms-mfa-pending', userId);
    else window.sessionStorage.removeItem('arms-mfa-pending');
  },
};
