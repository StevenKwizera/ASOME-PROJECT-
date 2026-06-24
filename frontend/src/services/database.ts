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
import {
  announcementSeed,
  attendanceSeed,
  maintenanceSeed,
  paymentSeed,
  permissionSeed,
  residenceSeed,
  roomApplicationSeed,
  roomSeed,
  sickbaySeed,
  studentSeed,
} from '../data/adminMockData';
import { checkApiHealth, fetchDatabase, pushDatabase } from './apiClient';
import { buildFloorsFromResidences } from '../data/armsStoreHelpers';

export const DB_KEY = 'arms-database-v1';
export const DB_VERSION = 2;

export interface ArmsDatabase {
  version: number;
  students: Student[];
  rooms: Room[];
  residences: Residence[];
  floors: Floor[];
  maintenance: MaintenanceRequest[];
  workOrders: WorkOrder[];
  permissions: PermissionRequest[];
  violations: PolicyViolation[];
  sickbay: SickbayRecord[];
  attendance: AttendanceRecord[];
  announcements: Announcement[];
  payments: PaymentRecord[];
  fees: FeeStructure[];
  invoices: Invoice[];
  notifications: NotificationItem[];
  templates: MessageTemplate[];
  comms: CommunicationLog[];
  messages: DirectMessage[];
  waitingList: WaitingListEntry[];
  allocationHistory: AllocationHistory[];
  roomApplications: RoomApplication[];
}

const defaultFees: FeeStructure[] = [
  { id: 'fee-1', name: 'Semester Accommodation', category: 'accommodation', amount: 450000, billingCycle: 'semester', active: true },
  { id: 'fee-2', name: 'Medical Levy', category: 'medical', amount: 85000, billingCycle: 'semester', active: true },
  { id: 'fee-3', name: 'Residence Utilities', category: 'other', amount: 120000, billingCycle: 'semester', active: true },
];

const defaultNotifications: NotificationItem[] = [
  { id: 'n-1', userId: 'all', title: 'New maintenance request', message: 'Room 201 reported a plumbing issue.', type: 'warning', read: false, createdAt: new Date().toISOString(), actionUrl: '/maintenance' },
  { id: 'n-2', userId: 'all', title: 'Payment reminder', message: 'Two invoices are pending approval.', type: 'info', read: false, createdAt: new Date().toISOString(), actionUrl: '/billing' },
];

const defaultWaiting: WaitingListEntry[] = [
  { id: 'wl-1', studentId: 'MD/0008/21', studentName: 'UWONKUNDA Christella', preferredResidenceId: 'res-2', priority: 1, addedAt: '2026-04-01', status: 'waiting' },
  { id: 'wl-2', studentId: 'MD/0009/21', studentName: 'IVY Jelagat', preferredResidenceId: 'res-1', priority: 2, addedAt: '2026-04-02', status: 'waiting' },
];

const defaultTemplates: MessageTemplate[] = [
  { id: 'tpl-1', name: 'Payment Reminder', subject: 'Payment due', body: 'Dear {{name}}, your residence fee is due on {{date}}.', channel: 'in_app' },
  { id: 'tpl-2', name: 'Maintenance Update', subject: 'Work order update', body: 'Your maintenance request {{id}} status: {{status}}.', channel: 'email' },
];

const seedDatabase = (): ArmsDatabase => ({
  version: DB_VERSION,
  students: studentSeed,
  rooms: roomSeed,
  residences: residenceSeed,
  floors: buildFloorsFromResidences(residenceSeed),
  maintenance: maintenanceSeed,
  workOrders: [],
  permissions: permissionSeed,
  violations: [{ id: 'v-1', studentId: 'MD/0003/21', type: 'Curfew', description: 'Returned after 11 PM without approval.', date: '2026-04-01', status: 'open' }],
  sickbay: sickbaySeed,
  attendance: attendanceSeed,
  announcements: announcementSeed,
  payments: paymentSeed as PaymentRecord[],
  fees: defaultFees,
  invoices: [],
  notifications: defaultNotifications,
  templates: defaultTemplates,
  comms: [],
  messages: [],
  waitingList: defaultWaiting,
  allocationHistory: [],
  roomApplications: roomApplicationSeed,
});

type Listener = () => void;

class DatabaseService {
  private cache: ArmsDatabase | null = null;
  private listeners = new Set<Listener>();
  private apiOnline = false;

  async initAsync(): Promise<ArmsDatabase> {
    if (typeof window !== 'undefined') {
      this.apiOnline = await checkApiHealth();
      if (this.apiOnline) {
        const remote = await fetchDatabase();
        if (remote && remote.students?.length) {
          const merged = { ...seedDatabase(), ...remote, version: DB_VERSION };
          this.cache = merged;
          window.localStorage.setItem(DB_KEY, JSON.stringify(merged));
          this.listeners.forEach((l) => l());
          return merged;
        }
        const local = this.init();
        await pushDatabase(local);
        return local;
      }
    }
    return this.init();
  }

  isApiOnline() {
    return this.apiOnline;
  }

  async syncToApi() {
    if (!this.apiOnline || typeof window === 'undefined') return;
    await pushDatabase(this.getDb());
  }

  init(): ArmsDatabase {
    if (typeof window === 'undefined') {
      this.cache = seedDatabase();
      return this.cache;
    }
    try {
      const raw = window.localStorage.getItem(DB_KEY);
      if (!raw) {
        const seeded = seedDatabase();
        this.persist(seeded);
        this.cache = seeded;
        return seeded;
      }
      const parsed = JSON.parse(raw) as ArmsDatabase;
      if (!parsed.version || parsed.version < DB_VERSION) {
        const merged = { ...seedDatabase(), ...parsed, version: DB_VERSION };
        this.persist(merged);
        this.cache = merged;
        return merged;
      }
      this.cache = parsed;
      return parsed;
    } catch {
      const seeded = seedDatabase();
      this.persist(seeded);
      this.cache = seeded;
      return seeded;
    }
  }

  private persist(db: ArmsDatabase) {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(DB_KEY, JSON.stringify(db));
      if (this.apiOnline) {
        pushDatabase(db).catch(() => undefined);
      }
    }
    this.cache = db;
    this.listeners.forEach((l) => l());
  }

  getDb(): ArmsDatabase {
    return this.cache ?? this.init();
  }

  get<K extends keyof ArmsDatabase>(collection: K): ArmsDatabase[K] {
    return this.getDb()[collection];
  }

  set<K extends keyof ArmsDatabase>(collection: K, value: ArmsDatabase[K]) {
    const db = { ...this.getDb(), [collection]: value };
    this.persist(db);
  }

  subscribe(listener: Listener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  async refresh() {
    this.cache = null;
    await this.initAsync();
    this.listeners.forEach((l) => l());
  }

  reset() {
    const seeded = seedDatabase();
    this.persist(seeded);
  }
}

export const database = new DatabaseService();
database.init();
