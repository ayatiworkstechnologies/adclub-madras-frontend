import { API_BASE_PATH } from '@/lib/config/api';
import type { ApiError } from '@/types';


export class ApiRequestError extends Error implements ApiError {
  status: number;
  /** The parsed response, for errors that carry more than a message. */
  body?: unknown;
  constructor(status: number, message: string, body?: unknown) {
    super(message);
    this.status = status;
    this.body = body;
  }
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE_PATH}${path}`, {
    ...init,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(init.headers ?? {}) },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiRequestError(res.status, typeof body.detail === 'string' ? body.detail : 'Something went wrong', body);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}
