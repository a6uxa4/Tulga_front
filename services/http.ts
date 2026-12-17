import type { FieldError } from '@/types';

export class ApiClientError extends Error {
  readonly status: number;
  readonly details?: FieldError[];

  constructor(message: string, status: number, details?: FieldError[]) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

type ErrorBody = { message?: string; details?: FieldError[] };

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  if (init?.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const response = await fetch(path, { ...init, headers, credentials: 'include' });
  const contentType = response.headers.get('content-type') ?? '';
  const body: unknown = contentType.includes('application/json') ? await response.json() : null;
  if (!response.ok) {
    const errorBody = (body ?? {}) as ErrorBody;
    throw new ApiClientError(errorBody.message || 'Не удалось выполнить запрос', response.status, errorBody.details);
  }
  return body as T;
}

export async function serverGet<T>(path: string): Promise<T> {
  const base = process.env.API_INTERNAL_URL || 'http://127.0.0.1:4000';
  const response = await fetch(`${base}${path}`, { cache: 'no-store' });
  if (!response.ok) throw new Error(String(response.status));
  return (await response.json()) as T;
}

export async function serverGetSafe<T>(path: string, fallback: T): Promise<T> {
  try {
    return await serverGet<T>(path);
  } catch {
    return fallback;
  }
}
