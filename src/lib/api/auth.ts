import { api } from './client';
import type { LoginInput } from '@/lib/validators/auth';
import type { CurrentUser } from '@/types';

export const login = (input: LoginInput) => api<CurrentUser>('/auth/login', { method: 'POST', body: JSON.stringify(input) });
export const logout = () => api<void>('/auth/logout', { method: 'POST' });
/** `token` comes from the one-time link a Super Admin handed over. */
export const setPassword = (token: string, password: string) => api<void>('/auth/set-password', { method: 'POST', body: JSON.stringify({ token, password }) });
/** Logs the account out on every other device. */
export const changePassword = (current_password: string, password: string) => api<void>('/auth/change-password', { method: 'POST', body: JSON.stringify({ current_password, password }) });
