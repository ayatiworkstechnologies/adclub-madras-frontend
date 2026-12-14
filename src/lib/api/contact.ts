import { api } from './client';
import type { ContactInput } from '@/lib/validators/contact';

/** Sends a contact enquiry to the backend. */
export const postContact = (input: ContactInput) => api<unknown>('/contact', { method: 'POST', body: JSON.stringify(input) });
