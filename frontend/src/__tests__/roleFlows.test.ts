import { canApproveRoomRequests } from '../services/roomRequestService';
import { getAvailableAudiences, getMessageContacts } from '../utils/messagingRules';
import { roleHasPermission } from '../data/accessControlStore';
import { defaultDemoUsers } from '../data/demoUsers';
import { buildReportSection, defaultReportDateRange } from '../utils/reportEngine';

describe('ARMS role flows', () => {
  const admin = defaultDemoUsers.find((u) => u.role === 'admin')!;
  const student = defaultDemoUsers.find((u) => u.role === 'student')!;
  const monitor = defaultDemoUsers.find((u) => u.role === 'monitor')!;
  const floorLeader = defaultDemoUsers.find((u) => u.role === 'floor_leader')!;

  test('student cannot manage allocation', () => {
    expect(roleHasPermission(student.role, 'allocation:manage')).toBe(false);
  });

  test('monitor and admin can approve room requests', () => {
    expect(canApproveRoomRequests(monitor.role)).toBe(true);
    expect(canApproveRoomRequests(admin.role)).toBe(true);
    expect(canApproveRoomRequests(floorLeader.role)).toBe(false);
    expect(canApproveRoomRequests(student.role)).toBe(false);
  });

  test('admin can message all students; student cannot message all students', () => {
    expect(getAvailableAudiences(admin)).toContain('all_students');
    expect(getAvailableAudiences(student)).not.toContain('all_students');
    expect(getAvailableAudiences(student)).toEqual(['selected_users']);
  });

  test('student contacts are staff only', () => {
    const contacts = getMessageContacts(student);
    expect(contacts.every((c) => c.role !== 'student')).toBe(true);
    expect(contacts.some((c) => c.role === 'admin' || c.role === 'monitor')).toBe(true);
  });

  test('reports respect date range', () => {
    const range = { from: '2099-01-01', to: '2099-12-31' };
    const section = buildReportSection('attendance-summary', range);
    expect(section.rows.length).toBe(0);
    expect(section.summary).toContain('2099-01-01');
  });

  test('admin has reports permission', () => {
    expect(roleHasPermission(admin.role, 'reports:generate')).toBe(true);
  });

  test('default report date range is valid', () => {
    const range = defaultReportDateRange();
    expect(range.from <= range.to).toBe(true);
  });
});
