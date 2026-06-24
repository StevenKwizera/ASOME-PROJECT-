import { Student, User } from '../types';
import { armsStore } from '../data/armsStore';

const EMAIL_STUDENT_MAP: Record<string, string> = {
  'princen@asome.health': 'MD/0001/21',
};

export const getLinkedStudent = (user: User | null): Student | null => {
  if (!user) return null;
  const students = armsStore.getStudents();
  if (user.studentId) {
    return students.find((s) => s.id === user.studentId || s.studentId === user.studentId) ?? null;
  }
  const mappedId = EMAIL_STUDENT_MAP[user.email.toLowerCase()];
  if (mappedId) return students.find((s) => s.id === mappedId) ?? null;
  const slug = user.email.split('@')[0].toLowerCase();
  return students.find((s) => s.email.toLowerCase().includes(slug)) ?? null;
};
