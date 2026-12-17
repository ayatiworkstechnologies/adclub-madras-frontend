import { API_BASE_PATH } from '@/lib/config/api';
import type { JobPostInput } from '@/lib/validators/careers';


/** Sends a "Post a Job" submission (multipart, with the company logo) to the backend. */
export async function postJob(input: JobPostInput) {
  const body = new FormData();
  for (const [key, value] of Object.entries(input)) {
    if (key === 'logo') body.append('logo', (value as FileList)[0]);
    else body.append(key, String(value ?? ''));
  }
  const res = await fetch(`${API_BASE_PATH}/careers/jobs`, { method: 'POST', body, credentials: 'include' });
  if (!res.ok) throw new Error(`Job submission failed (${res.status})`);
  return res.json().catch(() => ({}));
}
