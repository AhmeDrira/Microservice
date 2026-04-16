import { API_BASE, requestJson } from './api';

export interface CreateOrderPayload {
  userId: string;
  totalPrice: number;
  status: 'PENDING';
}

export interface Order {
  id: number;
  userId: string;
  totalPrice: number;
  status: string;
  createdAt?: string;
  updatedAt?: string;
  orderItems?: Array<{ quantity?: number }>;
  orderItemList?: Array<{ quantity?: number }>;
  user?: { id?: string | number };
  itemsCount?: number;
  orderId?: number | string;
}

function tryParseJsonString(value: unknown): unknown {
  if (typeof value !== 'string') {
    return value;
  }

  const trimmed = value.trim();
  if (!trimmed.startsWith('{') && !trimmed.startsWith('[')) {
    return value;
  }

  try {
    return JSON.parse(trimmed) as unknown;
  } catch {
    return value;
  }
}

function collectArrays(input: unknown, bucket: unknown[][], depth = 0): void {
  if (depth > 6 || input == null) {
    return;
  }

  const normalized = tryParseJsonString(input);

  if (Array.isArray(normalized)) {
    bucket.push(normalized);
    for (const item of normalized) {
      collectArrays(item, bucket, depth + 1);
    }
    return;
  }

  if (typeof normalized === 'object') {
    for (const value of Object.values(normalized as Record<string, unknown>)) {
      collectArrays(value, bucket, depth + 1);
    }
  }
}

function looksLikeOrderRow(value: unknown): boolean {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const row = value as Record<string, unknown>;
  return Boolean(
    row.id !== undefined ||
    row.orderId !== undefined ||
    row.totalPrice !== undefined ||
    row.status ||
    row.userId ||
    row.user,
  );
}

function normalizeOrder(order: Partial<Order>): Order {
  const explicitCount = Number(order.itemsCount ?? 0);
  const orderItems = Array.isArray(order.orderItems)
    ? order.orderItems
    : Array.isArray(order.orderItemList)
      ? order.orderItemList
      : [];
  const derivedCount = orderItems.length;

  const parsedId = Number(order.id ?? order.orderId ?? 0);

  return {
    id: Number.isFinite(parsedId) ? parsedId : 0,
    userId: String(order.userId ?? order.user?.id ?? ''),
    totalPrice: Number(order.totalPrice ?? 0),
    status: String(order.status ?? 'PENDING'),
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    orderItems,
    itemsCount: explicitCount > 0 ? explicitCount : derivedCount,
  };
}

function unwrapOrder(payload: unknown): Partial<Order> | null {
  const normalized = tryParseJsonString(payload);

  if (!normalized || typeof normalized !== 'object') {
    return null;
  }

  const source = normalized as Record<string, unknown>;
  if (source.data && typeof source.data === 'object') {
    return source.data as Partial<Order>;
  }

  return source as Partial<Order>;
}

function unwrapOrders(payload: unknown): Partial<Order>[] {
  const arrays: unknown[][] = [];
  collectArrays(payload, arrays);

  const bestMatch = arrays.find((arr) => arr.some((item) => looksLikeOrderRow(item)));
  if (bestMatch) {
    return bestMatch as Partial<Order>[];
  }

  const firstArray = arrays.find((arr) => arr.length > 0);
  return (firstArray ?? []) as Partial<Order>[];
}

function buildAuthHeaders(token?: string): Record<string, string> {
  const headers: Record<string, string> = {};

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
}

export const orderService = {
  async create(order: CreateOrderPayload, token?: string): Promise<Order | null> {
    const payload = await requestJson<unknown>(
      '/orders',
      {
        method: 'POST',
        body: JSON.stringify(order),
      },
      token,
    );

    const normalizedPayload = unwrapOrder(payload);
    return normalizedPayload ? normalizeOrder(normalizedPayload) : null;
  },

  async getByUser(userId: string, token?: string): Promise<Order[]> {
    console.log('[OrderService] Fetching orders for:', userId);

    try {
      const url = `${API_BASE}/orders/user/${encodeURIComponent(userId)}?_ts=${Date.now()}`;
      const response = await fetch(url, {
        method: 'GET',
        cache: 'no-store',
        headers: buildAuthHeaders(token),
      });

      if (!response.ok) {
        console.error('[OrderService] HTTP error:', response.status);
        return [];
      }

      const rawText = await response.text().catch(() => '');
      console.log('[OrderService] Raw response text:', rawText);

      const trimmed = rawText.trim();
      if (!trimmed || trimmed === 'null') {
        console.warn('[OrderService] Empty/null raw payload, returning []');
        return [];
      }

      let data: unknown = null;
      try {
        data = JSON.parse(trimmed);
      } catch (error) {
        console.error('[OrderService] JSON parse failed:', error);
        return [];
      }

      console.log('[OrderService] Data received:', data);

      if (!data || !Array.isArray(data)) {
        console.warn('[OrderService] Invalid data, returning []');
        return [];
      }

      return data.map((order) => normalizeOrder(order as Partial<Order>));
    } catch (error) {
      console.error('[OrderService] Fetch failed:', error);
      return [];
    }
  },

  async getById(id: number, token?: string): Promise<Order | null> {
    const payload = await requestJson<unknown>(`/orders/${id}`, { method: 'GET' }, token);
    const normalizedPayload = unwrapOrder(payload);
    return normalizedPayload ? normalizeOrder(normalizedPayload) : null;
  },
};
