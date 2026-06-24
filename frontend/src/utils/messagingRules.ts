import { MessageAudience, User, UserRole } from '../types';
import { loadDemoUsers } from '../data/demoUsers';

const STAFF_ROLES: UserRole[] = [
  'admin',
  'floor_leader',
  'monitor',
  'sickbay_staff',
  'maintenance_staff',
  'finance_officer',
];

export const AUDIENCE_LABELS: Record<MessageAudience, string> = {
  all_users: 'All system users',
  all_students: 'All students',
  all_staff: 'All staff (non-students)',
  by_role: 'Specific role(s)',
  selected_users: 'Selected individuals',
};

export const getAvailableAudiences = (sender: User): MessageAudience[] => {
  switch (sender.role) {
    case 'admin':
      return ['all_users', 'all_students', 'all_staff', 'by_role', 'selected_users'];
    case 'monitor':
      return ['all_students', 'by_role', 'selected_users'];
    case 'floor_leader':
      return ['all_students', 'selected_users'];
    case 'finance_officer':
      return ['all_students', 'selected_users'];
    case 'sickbay_staff':
    case 'maintenance_staff':
      return ['selected_users'];
    case 'student':
      return ['selected_users'];
    default:
      return ['selected_users'];
  }
};

export const getSelectableRoles = (sender: User): UserRole[] => {
  const all: UserRole[] = ['admin', 'student', 'floor_leader', 'monitor', 'sickbay_staff', 'maintenance_staff', 'finance_officer'];
  switch (sender.role) {
    case 'admin':
      return all;
    case 'monitor':
      return ['student', 'floor_leader', 'sickbay_staff', 'maintenance_staff', 'finance_officer'];
    case 'floor_leader':
      return ['student', 'monitor', 'admin'];
    default:
      return [];
  }
};

/** Users this sender is allowed to message individually. */
export const getMessageContacts = (sender: User): User[] => {
  const users = loadDemoUsers().filter((u) => u.id !== sender.id && u.status !== 'suspended' && u.canLogin !== false);

  switch (sender.role) {
    case 'admin':
      return users;
    case 'monitor':
      return users.filter((u) => u.role !== 'admin' || u.id !== sender.id);
    case 'floor_leader':
      return users.filter((u) =>
        ['student', 'monitor', 'admin', 'sickbay_staff', 'maintenance_staff'].includes(u.role)
      );
    case 'finance_officer':
      return users.filter((u) => ['student', 'admin', 'monitor'].includes(u.role));
    case 'sickbay_staff':
      return users.filter((u) => ['student', 'floor_leader', 'monitor', 'admin'].includes(u.role));
    case 'maintenance_staff':
      return users.filter((u) => ['admin', 'monitor', 'floor_leader'].includes(u.role));
    case 'student':
      return users.filter((u) =>
        ['admin', 'floor_leader', 'monitor', 'sickbay_staff', 'finance_officer'].includes(u.role)
      );
    default:
      return [];
  }
};

export const resolveRecipientIds = (
  audience: MessageAudience,
  toUserIds: string[],
  toRoles: UserRole[]
): string[] => {
  const users = loadDemoUsers().filter((u) => u.canLogin !== false && u.status !== 'suspended');

  switch (audience) {
    case 'all_users':
      return users.map((u) => u.id);
    case 'all_students':
      return users.filter((u) => u.role === 'student').map((u) => u.id);
    case 'all_staff':
      return users.filter((u) => STAFF_ROLES.includes(u.role)).map((u) => u.id);
    case 'by_role':
      return users.filter((u) => toRoles.includes(u.role)).map((u) => u.id);
    case 'selected_users':
      return toUserIds;
    default:
      return [];
  }
};

export const canReceiveMessage = (recipient: User, sender: User, audience: MessageAudience, toUserIds: string[], toRoles: UserRole[]): boolean => {
  const ids = resolveRecipientIds(audience, toUserIds, toRoles);
  if (!ids.includes(recipient.id)) return false;

  if (sender.role === 'admin') return true;

  if (recipient.role === 'student' && audience === 'selected_users') {
    return getMessageContacts(sender).some((c) => c.id === recipient.id);
  }

  const allowedAudiences = getAvailableAudiences(sender);
  if (!allowedAudiences.includes(audience)) return false;

  if (audience === 'selected_users') {
    return getMessageContacts(sender).some((c) => c.id === recipient.id);
  }

  return true;
};

export const formatAudienceLabel = (audience: MessageAudience, toRoles: UserRole[], recipientCount: number): string => {
  if (audience === 'by_role') return toRoles.map((r) => r.replace(/_/g, ' ')).join(', ') || 'Role';
  if (audience === 'selected_users') return `${recipientCount} recipient(s)`;
  return AUDIENCE_LABELS[audience];
};
