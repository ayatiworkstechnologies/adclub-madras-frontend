import { z } from './zod';

/** The backend applies the same rules (`password_problem` in `core/security.py`). */
const password = z
  .string()
  .min(12, 'Use at least 12 characters')
  .max(128, 'Use at most 128 characters')
  .refine((value) => new Set(value).size >= 6, 'Use more different characters');

const repeated = { path: ['repeat'], message: 'The two passwords differ' };

export const setPasswordSchema = z.object({ password, repeat: z.string() }).refine((v) => v.password === v.repeat, repeated);
export type SetPasswordInput = z.infer<typeof setPasswordSchema>;

export const changePasswordSchema = z
  .object({ current: z.string().min(1, 'Enter your current password'), password, repeat: z.string() })
  .refine((v) => v.password === v.repeat, repeated);
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
