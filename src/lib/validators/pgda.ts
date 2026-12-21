import { z } from './zod';

/** PGDA enquiry. The server checks the same rules again. */
export const pgdaEnquirySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Enter your full name')
    .max(80, 'Use at most 80 characters')
    .regex(/^(?!.*(https?:|www\.|[<>])).*\p{L}/iu, 'Enter your full name'),
  mobile: z.string().refine((value) => /^(\+[1-9]\d{7,14}|0?\d{10})$/.test(value.replace(/[\s().-]/g, '')), 'Enter a valid mobile number'),
  email: z.string().trim().pipe(z.email('Enter a valid email address').max(255, 'Use at most 255 characters')),
  profile: z.string().min(1, 'Choose your profile'),
  /** Hidden from people. Robots fill it in. */
  website: z.string(),
});
export type PgdaEnquiryInput = z.infer<typeof pgdaEnquirySchema>;
