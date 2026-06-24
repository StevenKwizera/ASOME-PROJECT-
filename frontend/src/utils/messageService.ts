import { DirectMessage, MessageAudience, NotificationItem, User, UserRole } from '../types';
import { armsStore } from '../data/armsStore';
import { loadDemoUsers } from '../data/demoUsers';
import { canReceiveMessage, formatAudienceLabel, getMessageContacts, resolveRecipientIds } from './messagingRules';
import { checkApiHealth, sendEmailNotification, sendSmsNotification } from '../services/apiClient';

export const getInboxMessages = (user: User): DirectMessage[] => {
  const messages = armsStore.getMessages();
  return messages
    .filter((msg) => {
      if (msg.fromUserId === user.id) return false;
      const recipients = resolveRecipientIds(msg.audience, msg.toUserIds, msg.toRoles);
      return recipients.includes(user.id);
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const getSentMessages = (user: User): DirectMessage[] =>
  armsStore
    .getMessages()
    .filter((m) => m.fromUserId === user.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

export const getUnreadMessageCount = (user: User): number =>
  getInboxMessages(user).filter((m) => !m.readBy.includes(user.id)).length;

export const markMessageRead = (messageId: string, userId: string) => {
  const messages = armsStore.getMessages();
  const next = messages.map((m) =>
    m.id === messageId && !m.readBy.includes(userId) ? { ...m, readBy: [...m.readBy, userId] } : m
  );
  armsStore.setMessages(next);
};

export interface SendMessageInput {
  audience: MessageAudience;
  toUserIds: string[];
  toRoles: UserRole[];
  subject: string;
  body: string;
  priority: 'normal' | 'urgent';
}

export const sendDirectMessage = async (sender: User, input: SendMessageInput): Promise<DirectMessage | null> => {
  const recipients = resolveRecipientIds(input.audience, input.toUserIds, input.toRoles).filter((id) => id !== sender.id);
  if (!recipients.length) return null;

  const allUsers = loadDemoUsers();
  const valid = recipients.filter((id) => {
    const recipient = allUsers.find((u) => u.id === id);
    return recipient && canReceiveMessage(recipient, sender, input.audience, input.toUserIds, input.toRoles);
  });
  if (!valid.length) return null;

  const message: DirectMessage = {
    id: `msg-${Date.now()}`,
    fromUserId: sender.id,
    fromUserName: `${sender.firstName} ${sender.lastName}`.trim(),
    fromRole: sender.role,
    audience: input.audience,
    toUserIds: input.audience === 'selected_users' ? valid : [],
    toRoles: input.audience === 'by_role' ? input.toRoles : [],
    subject: input.subject.trim(),
    body: input.body.trim(),
    readBy: [],
    createdAt: new Date().toISOString(),
    priority: input.priority,
  };

  armsStore.setMessages([message, ...armsStore.getMessages()]);

  const label = formatAudienceLabel(input.audience, input.toRoles, valid.length);
  const comms = armsStore.getComms();
  armsStore.setComms([
    {
      id: `c-${Date.now()}`,
      channel: 'in_app',
      recipient: label,
      subject: input.subject,
      sentAt: message.createdAt,
      sentBy: message.fromUserName,
    },
    ...comms,
  ]);

  const notifications = armsStore.getNotifications();
  const newNotifs: NotificationItem[] = valid.map((userId) => ({
    id: `n-${Date.now()}-${userId}`,
    userId,
    title: input.priority === 'urgent' ? `Urgent: ${input.subject}` : input.subject,
    message: `${message.fromUserName}: ${input.body.slice(0, 120)}${input.body.length > 120 ? '…' : ''}`,
    type: input.priority === 'urgent' ? 'warning' : 'info',
    read: false,
    createdAt: message.createdAt,
    actionUrl: '/notifications',
  }));
  armsStore.setNotifications([...newNotifs, ...notifications]);

  if (await checkApiHealth()) {
    const users = loadDemoUsers();
    valid.forEach((userId) => {
      const recipient = users.find((u) => u.id === userId);
      if (!recipient?.email) return;
      sendEmailNotification(recipient.email, input.subject, input.body, { messageId: message.id }).catch(() => undefined);
      if (recipient.phone && input.priority === 'urgent') {
        sendSmsNotification(recipient.phone, `ARMS: ${input.subject}`, { messageId: message.id }).catch(() => undefined);
      }
    });
  }

  return message;
};

export { getMessageContacts };
