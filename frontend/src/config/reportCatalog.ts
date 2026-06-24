export type ReportCategory =
  | 'residence'
  | 'students'
  | 'finance'
  | 'operations'
  | 'health'
  | 'compliance';

export interface ReportDefinition {
  id: string;
  title: string;
  description: string;
  category: ReportCategory;
}

export const REPORT_CATEGORIES: Record<ReportCategory, string> = {
  residence: 'Residence & Occupancy',
  students: 'Students & Allocation',
  finance: 'Finance & Billing',
  operations: 'Operations & Maintenance',
  health: 'Health & Welfare',
  compliance: 'Compliance & Security',
};

export const REPORT_CATALOG: ReportDefinition[] = [
  { id: 'occupancy-summary', title: 'Occupancy Summary', description: 'Occupied, available, and maintenance rooms by residence.', category: 'residence' },
  { id: 'room-availability', title: 'Room Availability List', description: 'All rooms with status, floor, and capacity.', category: 'residence' },
  { id: 'residence-capacity', title: 'Residence Capacity Report', description: 'Capacity vs current occupancy per block.', category: 'residence' },
  { id: 'student-directory', title: 'Student Directory', description: 'Full student list with program, year, and status.', category: 'students' },
  { id: 'student-allocation', title: 'Room Allocation Report', description: 'Students mapped to assigned rooms.', category: 'students' },
  { id: 'waiting-list', title: 'Waiting List Report', description: 'Students awaiting room assignment.', category: 'students' },
  { id: 'payment-collection', title: 'Payment Collection Report', description: 'All payments with invoice and status.', category: 'finance' },
  { id: 'outstanding-invoices', title: 'Outstanding Invoices', description: 'Pending and overdue balances only.', category: 'finance' },
  { id: 'revenue-summary', title: 'Revenue Summary', description: 'Totals grouped by payment category.', category: 'finance' },
  { id: 'maintenance-requests', title: 'Maintenance Requests', description: 'All maintenance tickets and priorities.', category: 'operations' },
  { id: 'maintenance-backlog', title: 'Open Maintenance Backlog', description: 'Pending and in-progress work orders.', category: 'operations' },
  { id: 'attendance-summary', title: 'Attendance Summary', description: 'Daily attendance records and rates.', category: 'operations' },
  { id: 'attendance-absentee', title: 'Absentee Report', description: 'Students marked absent or late.', category: 'operations' },
  { id: 'permission-requests', title: 'Permission & Leave Requests', description: 'Leave, movement, and overnight requests.', category: 'operations' },
  { id: 'sickbay-visits', title: 'Sickbay Visit Register', description: 'Medical visits, diagnosis, and referrals.', category: 'health' },
  { id: 'announcements-log', title: 'Announcements Log', description: 'Published notices and target audiences.', category: 'compliance' },
  { id: 'policy-violations', title: 'Policy Violations', description: 'Disciplinary and policy breach records.', category: 'compliance' },
  { id: 'audit-activity', title: 'Security Audit Activity', description: 'Recent system audit and login events.', category: 'compliance' },
  { id: 'comprehensive', title: 'Comprehensive Operations Report', description: 'Executive summary across all modules.', category: 'compliance' },
];
