import axios from 'axios';
import { ArmsDatabase } from './database';
import { RoomApplication } from '../types';

export const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5001';

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

export const checkApiHealth = async (): Promise<boolean> => {
  try {
    const { data } = await api.get('/api/health');
    return Boolean(data?.ok);
  } catch {
    return false;
  }
};

export const fetchDatabase = async (): Promise<ArmsDatabase | null> => {
  try {
    const { data } = await api.get<ArmsDatabase>('/api/db');
    return data;
  } catch {
    return null;
  }
};

export const pushDatabase = async (db: ArmsDatabase): Promise<boolean> => {
  try {
    await api.put('/api/db', db);
    return true;
  } catch {
    return false;
  }
};

export const submitRoomApplication = async (payload: {
  studentId: string;
  studentName: string;
  preferredResidenceId: string;
  preferredRoomId?: string;
  reason: string;
}) => {
  const { data } = await api.post<RoomApplication>('/api/room-applications', payload);
  return data;
};

export const approveRoomApplication = async (id: string, reviewedBy: string, notes?: string) => {
  const { data } = await api.patch<RoomApplication>(`/api/room-applications/${id}/approve`, { reviewedBy, notes });
  return data;
};

export const rejectRoomApplication = async (id: string, reviewedBy: string, notes?: string) => {
  const { data } = await api.patch<RoomApplication>(`/api/room-applications/${id}/reject`, { reviewedBy, notes });
  return data;
};

export const assignRoomApplication = async (id: string, reviewedBy: string, roomId?: string) => {
  const { data } = await api.patch<RoomApplication>(`/api/room-applications/${id}/assign`, { reviewedBy, roomId });
  return data;
};

export const sendEmailNotification = async (to: string, subject: string, body: string, meta?: Record<string, string>) => {
  const { data } = await api.post('/api/notify/email', { to, subject, body, meta });
  return data;
};

export const sendSmsNotification = async (to: string, message: string, meta?: Record<string, string>) => {
  const { data } = await api.post('/api/notify/sms', { to, message, meta });
  return data;
};
