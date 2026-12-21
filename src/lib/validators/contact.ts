import { z } from './zod';

/** Contact form: name, company, email, contact number and message (company is optional). The server checks the same rules again. */
export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Enter your name')
    .max(80, 'Use at most 80 characters')
    .regex(/^(?!.*(https?:|www\.|[<>])).*\p{L}/iu, 'Enter your name'),
  company: z.string().trim().max(120, 'Use at most 120 characters'),
  email: z.string().trim().pipe(z.email('Enter a valid email address').max(255, 'Use at most 255 characters')),
  phone: z
    .string()
    .trim()
    .refine((value) => /^\+?\d{7,15}$/.test(value.replace(/[\s().-]/g, '')), 'Enter a valid contact number'),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(2000, 'Use at most 2000 characters'),
  /** Hidden from people. Robots fill it in. */
  website: z.string(),
});
export type ContactInput = z.infer<typeof contactSchema>;
