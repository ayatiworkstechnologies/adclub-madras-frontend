import { api } from './client';
import type { LoginInput } from '@/lib/validators/auth';
import type { CurrentUser } from '@/types';

export const login = (input: LoginInput) => api<CurrentUser>('/auth/login', { method: 'POST', body: JSON.stringify(input) });
export const logout = () => api<void>('/auth/logout', { method: 'POST' });
