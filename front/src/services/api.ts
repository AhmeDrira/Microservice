const RAW_API_BASE = import.meta.env.VITE_GATEWAY_TARGET_URL ?? 'http://localhost:8085';
const DEBUG_API = import.meta.env.DEV;

export const API_BASE = RAW_API_BASE.replace(/\/$/, '');

function buildHeaders(token?: string, includeJson = false): Record<string, string> {
  const headers: Record<string, string> = {};

  if (includeJson) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
}

async function parseJson<T>(response: Response): Promise<T | null> {
  const text = (await response.text().catch(() => '')).trim();

  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

async function toErrorMessage(response: Response): Promise<string> {
  const payload = await parseJson<{ message?: string | string[] }>(response.clone());

  if (Array.isArray(payload?.message)) {
    return payload.message.join(', ');
  }

  if (typeof payload?.message === 'string' && payload.message.trim()) {
    return payload.message;
  }

  const fallback = (await response.text().catch(() => '')).trim();
  return fallback || `Request failed with status ${response.status}`;
}

export async function requestJson<T>(
  path: string,
  options: RequestInit = {},
  token?: string,
): Promise<T | null> {
  const method = options.method ?? 'GET';
  const bodyExists = options.body !== undefined;

  if (DEBUG_API) {
    console.log(`[API] ${method} ${API_BASE}${path}`, {
      hasToken: Boolean(token),
      body: bodyExists ? options.body : undefined,
    });
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      ...buildHeaders(token, bodyExists),
      ...(options.headers ?? {}),
    },
  });

  if (!response.ok) {
    if (DEBUG_API) {
      console.error(`[API] ${method} ${path} failed`, {
        status: response.status,
        statusText: response.statusText,
      });
    }
    throw new Error(await toErrorMessage(response));
  }

  if (DEBUG_API) {
    console.log(`[API] ${method} ${path} succeeded`, { status: response.status });
  }

  return parseJson<T>(response);
}
