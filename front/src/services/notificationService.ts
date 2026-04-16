import { requestJson } from './api';

export interface Notification {
  id: number;
  title: string;
  message: string;
  isRead: boolean;
  createdAt?: string;
}

type RawNotification = Partial<Notification> & {
  notificationId?: number | string;
  is_read?: boolean;
  description?: string;
  content?: string;
};

function normalizeNotification(item: RawNotification): Notification {
  const parsedId = Number(item.id ?? item.notificationId ?? 0);

  return {
    id: Number.isFinite(parsedId) ? parsedId : 0,
    title: String(item.title ?? 'Notification'),
    message: String(item.message ?? item.description ?? item.content ?? ''),
    isRead: Boolean(item.isRead ?? item.is_read ?? false),
    createdAt: item.createdAt,
  };
}

function unwrapNotifications(payload: unknown): RawNotification[] {
  if (Array.isArray(payload)) {
    return payload as RawNotification[];
  }

  if (payload && typeof payload === 'object') {
    const source = payload as Record<string, unknown>;
    const candidates = [source.content, source.data, source.items, source.notifications];

    for (const candidate of candidates) {
      if (Array.isArray(candidate)) {
        return candidate as RawNotification[];
      }
    }
  }

  return [];
}

export const notificationService = {
  async getByUser(userId: string, token?: string): Promise<Notification[]> {
    const payload = await requestJson<unknown>(`/api/notifications/user/${encodeURIComponent(userId)}`, { method: 'GET' }, token);
    return unwrapNotifications(payload)
      .map((item) => normalizeNotification(item))
      .filter((item) => item.id > 0);
  },
};
