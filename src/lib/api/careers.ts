import { API_BASE_PATH } from '@/lib/config/api';
import type { JobPostInput } from '@/lib/validators/careers';
import { ApiRequestError } from './client';

/**
 * Sends a "Post a Job" submission (multipart, with the company logo). Staff read it under
 * Enquiries. `seconds` is how long the form was open, which helps to recognise robots.
 */
export async function postJob({ logo, ...fields }: JobPostInput, seconds: number) {
  const body = new FormData();
  for (const [key, value] of Object.entries(fields)) body.append(key, value);
  body.append('seconds', String(seconds));
  body.append('logo', logo[0]);
  const res = await fetch(`${API_BASE_PATH}/enquiries/job`, { method: 'POST', body, credentials: 'include' });
  if (!res.ok) {
    const answer = await res.json().catch(() => ({}));
    throw new ApiRequestError(res.status, typeof answer.detail === 'string' ? answer.detail : 'Something went wrong', answer);
  }
}
