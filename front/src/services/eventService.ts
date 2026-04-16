import { requestJson } from './api';
import keycloak from '../keycloak';

export interface EventDTO {
  id?: string;
  name: string;
  description: string;
  type: string;
  dateDebut: string;
  dateFin: string;
  lieu: string;
  capaciteMax: number;
  prix: number;
}

export interface Event extends EventDTO {
  id: string;
  enrolled?: number;
  image?: string;
}

interface RawEvent {
  id?: string | number;
  name?: string;
  description?: string;
  type?: string;
  dateDebut?: string;
  dateFin?: string;
  lieu?: string;
  capaciteMax?: number;
  prix?: number;
  enrolled?: number;
  image?: string;
  date_debut?: string;
  date_fin?: string;
  capacite_max?: number;
  [key: string]: unknown;
}

function normalizeEvent(raw: RawEvent): Event {
  return {
    id: String(raw.id ?? ''),
    name: String(raw.name ?? ''),
    description: String(raw.description ?? ''),
    type: String(raw.type ?? ''),
    dateDebut: raw.dateDebut ?? raw.date_debut ?? '',
    dateFin: raw.dateFin ?? raw.date_fin ?? '',
    lieu: String(raw.lieu ?? ''),
    capaciteMax: Number(raw.capaciteMax ?? raw.capacite_max ?? 0),
    prix: Number(raw.prix ?? 0),
    enrolled: Number(raw.enrolled ?? 0),
    image: raw.image as string | undefined,
  };
}

export const eventService = {
  async getAll(): Promise<Event[]> {
    const url = `${import.meta.env.VITE_GATEWAY_TARGET_URL ?? 'http://localhost:8085'}/events/findAllEvent`;
    console.log('[EventService] Fetching events from:', url);
    console.log('[EventService] Token available:', Boolean(keycloak.token));

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...(keycloak.token ? { Authorization: `Bearer ${keycloak.token}` } : {}),
        },
      });

      console.log('[EventService] Response status:', response.status);
      const text = await response.text();
      console.log('[EventService] Raw response:', text);

      if (!text.trim()) {
        console.warn('[EventService] Empty response body');
        return [];
      }

      const rawData = JSON.parse(text);
      console.log('[EventService] Parsed data:', rawData);

      let items: RawEvent[] = [];

      if (Array.isArray(rawData)) {
        items = rawData as RawEvent[];
      } else if (rawData && typeof rawData === 'object') {
        const possibleArrays = Object.values(rawData).filter(v => Array.isArray(v));
        if (possibleArrays.length > 0) {
          items = possibleArrays[0] as RawEvent[];
        }
      }

      console.log('[EventService] Normalized items:', items);

      const events = items.map(normalizeEvent);
      console.log('[EventService] Final events:', events);

      return events;
    } catch (error) {
      console.error('[EventService] Error fetching events:', error);
      return [];
    }
  },

  async getById(id: string): Promise<Event | null> {
    return requestJson<Event>(`/events/findEvent/${id}`, {}, keycloak.token);
  },

  async create(event: EventDTO): Promise<Event | null> {
    return requestJson<Event>('/events/addEvent', {
      method: 'POST',
      body: JSON.stringify(event),
    }, keycloak.token);
  },

  async update(event: EventDTO & { id: string }): Promise<Event | null> {
    return requestJson<Event>('/events/updateEvent', {
      method: 'PUT',
      body: JSON.stringify(event),
    }, keycloak.token);
  },

  async delete(id: string): Promise<void> {
    await requestJson(`/events/deleteEvent/${id}`, { method: 'DELETE' }, keycloak.token);
  },
};