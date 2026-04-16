import { requestJson } from './api';
import keycloak from '../keycloak';

export interface Registration {
  id: string;
  eventId: string;
  studentId: string;
  eventName?: string;
  eventDate?: string;
  eventLieu?: string;
  registeredAt?: string;
}

export const registrationService = {
  async register(eventId: string, studentId: string): Promise<Registration | null> {
    return requestJson<Registration>(
      `/registrations/register?eventId=${encodeURIComponent(eventId)}&studentId=${encodeURIComponent(studentId)}`,
      { method: 'POST' },
      keycloak.token
    );
  },

  async getStudentRegistrations(studentId: string): Promise<Registration[]> {
    return requestJson<Registration[]>(`/registrations/student/${encodeURIComponent(studentId)}`, {}, keycloak.token) ?? [];
  },

  async cancel(registrationId: string): Promise<void> {
    await requestJson(`/registrations/${encodeURIComponent(registrationId)}`, { method: 'DELETE' }, keycloak.token);
  },
};