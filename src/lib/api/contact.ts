import { api } from './client';
import type { ContactInput } from '@/lib/validators/contact';

/** Sends a Contact form message. `seconds` is how long the form was open, which helps to recognise robots. */
export const postContact = (input: ContactInput & { seconds: number }) =>
  api<unknown>('/enquiries/contact', { method: 'POST', body: JSON.stringify(input) });
