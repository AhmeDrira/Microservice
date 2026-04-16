import { API_BASE, requestJson } from './api';

export type ProductStatus = 'ACTIVE' | 'INACTIVE';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stockQuantity: number;
  category: string;
  status: ProductStatus;
  sellerName: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductPayload {
  name: string;
  description: string;
  price: number;
  stockQuantity: number;
  category: string;
  status: ProductStatus;
  sellerName: string;
}

type RawProduct = Partial<Product> & {
  stock_quantity?: number;
  seller_name?: string;
  productId?: number | string;
  product_id?: number | string;
};

function buildAuthHeaders(token?: string): Record<string, string> {
  const headers: Record<string, string> = {};

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
}

function normalizeStatus(status: unknown): ProductStatus {
  const normalized = String(status ?? '').trim().toUpperCase();
  return normalized === 'INACTIVE' ? 'INACTIVE' : 'ACTIVE';
}

function normalizeProduct(product: RawProduct): Product {
  return {
    id: String(product.id ?? product.productId ?? product.product_id ?? ''),
    name: String(product.name ?? ''),
    description: String(product.description ?? ''),
    price: Number(product.price ?? 0),
    stockQuantity: Number(product.stockQuantity ?? product.stock_quantity ?? 0),
    category: String(product.category ?? ''),
    status: normalizeStatus(product.status),
    sellerName: String(product.sellerName ?? product.seller_name ?? ''),
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
  };
}

function extractProductsFromBrokenJson(rawText: string): Product[] {
  const chunks = rawText.split('{"id":').slice(1);
  const dedup = new Map<string, Product>();

  for (const chunk of chunks) {
    // Keep parsing window small to avoid regex scanning huge recursive payloads.
    const head = chunk.slice(0, 1200);

    const idMatch = head.match(/^\s*(\d+)/);
    const nameMatch = head.match(/"name":"([^"]*)"/);
    const descriptionMatch = head.match(/"description":"([^"]*)"/);
    const priceMatch = head.match(/"price":(-?\d+(?:\.\d+)?)/);
    const stockMatch = head.match(/"stockQuantity":(\d+)/);
    const statusMatch = head.match(/"status":"([^"]*)"/);
    const sellerMatch = head.match(/"sellerName":"([^"]*)"/);

    if (!idMatch || !nameMatch) {
      continue;
    }

    const id = idMatch[1];
    if (dedup.has(id)) {
      continue;
    }

    dedup.set(id, {
      id,
      name: nameMatch[1],
      description: descriptionMatch?.[1] ?? '',
      price: Number(priceMatch?.[1] ?? 0),
      stockQuantity: Number(stockMatch?.[1] ?? 0),
      status: normalizeStatus(statusMatch?.[1]),
      sellerName: sellerMatch?.[1] ?? '',
      category: '',
    });
  }

  return Array.from(dedup.values());
}

export const productService = {
  async getAll(token?: string): Promise<Product[]> {
    console.log('[ProductService] Fetching products...');

    try {
      const url = `${API_BASE}/products?_ts=${Date.now()}`;
      const response = await fetch(url, {
        method: 'GET',
        cache: 'no-store',
        headers: buildAuthHeaders(token),
      });

      if (!response.ok) {
        console.error('[ProductService] HTTP error:', response.status);
        return [];
      }

      const rawText = await response.text().catch(() => '');
      console.log('[ProductService] Raw response text:', rawText);

      const trimmed = rawText.trim();
      if (!trimmed || trimmed === 'null') {
        console.warn('[ProductService] Empty/null raw payload, returning []');
        return [];
      }

      let data: unknown = null;
      try {
        data = JSON.parse(trimmed);
      } catch (error) {
        console.error('[ProductService] JSON parse failed:', error);
        const recovered = extractProductsFromBrokenJson(trimmed);
        console.warn('[ProductService] Recovered products from malformed JSON:', recovered);
        return recovered;
      }

      console.log('[ProductService] Data received:', data);

      if (!data || !Array.isArray(data)) {
        console.warn('[ProductService] Invalid data, returning []');
        return [];
      }

      return data
        .map((product) => normalizeProduct(product as RawProduct))
        .filter((product) => Boolean(product.id) && Boolean(product.name));
    } catch (error) {
      console.error('[ProductService] Fetch failed:', error);
      return [];
    }
  },

  async getById(id: number | string, token?: string): Promise<Product | null> {
    const payload = await requestJson<RawProduct>(`/products/${encodeURIComponent(String(id))}`, { method: 'GET' }, token);
    return payload ? normalizeProduct(payload) : null;
  },

  async create(product: ProductPayload, token?: string): Promise<Product | null> {
    const payload = await requestJson<RawProduct>(
      '/products',
      {
        method: 'POST',
        body: JSON.stringify(product),
      },
      token,
    );

    return payload ? normalizeProduct(payload) : null;
  },

  async update(id: number | string, product: ProductPayload, token?: string): Promise<Product | null> {
    const payload = await requestJson<RawProduct>(
      `/products/${encodeURIComponent(String(id))}`,
      {
        method: 'PUT',
        body: JSON.stringify(product),
      },
      token,
    );

    return payload ? normalizeProduct(payload) : null;
  },

  async delete(id: number | string, token?: string): Promise<void> {
    await requestJson<void>(`/products/${encodeURIComponent(String(id))}`, { method: 'DELETE' }, token);
  },
};
