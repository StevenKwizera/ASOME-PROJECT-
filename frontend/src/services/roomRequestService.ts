import { RoomApplication } from '../types';
import { armsStore } from '../data/armsStore';
import { User } from '../types';
import {
  assignRoomApplication,
  approveRoomApplication,
  checkApiHealth,
  rejectRoomApplication,
  submitRoomApplication,
} from './apiClient';
import { database } from './database';

export const getRoomApplications = (): RoomApplication[] => armsStore.getRoomApplications();

export const submitStudentRoomRequest = async (
  student: { studentId: string; firstName: string; lastName: string },
  preferredResidenceId: string,
  reason: string,
  preferredRoomId?: string
): Promise<RoomApplication> => {
  const payload = {
    studentId: student.studentId,
    studentName: `${student.firstName} ${student.lastName}`,
    preferredResidenceId,
    preferredRoomId,
    reason,
  };

  const apiUp = await checkApiHealth();
  if (apiUp) {
    const created = await submitRoomApplication(payload);
    const apps = [created, ...armsStore.getRoomApplications().filter((a) => a.id !== created.id)];
    armsStore.setRoomApplications(apps);
    database.syncToApi();
    return created;
  }

  const application: RoomApplication = {
    id: `app-${Date.now()}`,
    ...payload,
    status: 'pending',
    requestedAt: new Date().toISOString(),
  };
  armsStore.setRoomApplications([application, ...armsStore.getRoomApplications()]);
  return application;
};

export const approveRequest = async (application: RoomApplication, reviewer: User) => {
  const name = `${reviewer.firstName} ${reviewer.lastName}`;
  if (await checkApiHealth()) {
    const updated = await approveRoomApplication(application.id, name);
    syncApplication(updated);
    return updated;
  }
  const updated = { ...application, status: 'approved' as const, reviewedBy: name, reviewedAt: new Date().toISOString() };
  syncApplication(updated);
  return updated;
};

export const rejectRequest = async (application: RoomApplication, reviewer: User, notes?: string) => {
  const name = `${reviewer.firstName} ${reviewer.lastName}`;
  if (await checkApiHealth()) {
    const updated = await rejectRoomApplication(application.id, name, notes);
    syncApplication(updated);
    return updated;
  }
  const updated = { ...application, status: 'rejected' as const, reviewedBy: name, reviewedAt: new Date().toISOString(), notes };
  syncApplication(updated);
  return updated;
};

export const assignRequest = async (application: RoomApplication, reviewer: User, roomId?: string) => {
  const name = `${reviewer.firstName} ${reviewer.lastName}`;
  if (await checkApiHealth()) {
    const updated = await assignRoomApplication(application.id, name, roomId);
    syncApplication(updated);
    database.refresh();
    return updated;
  }
  const updated = { ...application, status: 'assigned' as const, reviewedBy: name, reviewedAt: new Date().toISOString(), assignedRoomId: roomId };
  syncApplication(updated);
  return updated;
};

const syncApplication = (updated: RoomApplication) => {
  armsStore.setRoomApplications(armsStore.getRoomApplications().map((a) => (a.id === updated.id ? updated : a)));
};

/** Residence Monitor or Administrator approves room requests (allocation:manage). */
export const canApproveRoomRequests = (role: User['role']) => role === 'admin' || role === 'monitor';
