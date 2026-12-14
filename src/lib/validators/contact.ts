import { z } from 'zod';

/** Contact form: name, company, email, contact number and message (company is optional). */
export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name'),
  company: z.string().trim(),
  email: z.email('Enter a valid email address'),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d][\d\s-]{6,}$/, 'Enter a valid contact number'),
  message: z.string().trim().min(10, 'Message must be at least 10 characters'),
});
export type ContactInput = z.infer<typeof contactSchema>;
