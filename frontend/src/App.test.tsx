import { roleHasPermission } from './data/accessControlStore';
import { canApproveRoomRequests } from './services/roomRequestService';

test('ARMS RBAC smoke check', () => {
  expect(roleHasPermission('admin', 'users:manage')).toBe(true);
  expect(canApproveRoomRequests('monitor')).toBe(true);
  expect(canApproveRoomRequests('student')).toBe(false);
});
