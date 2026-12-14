import type { JobPostInput } from '@/lib/validators/careers';

const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

/** Sends a "Post a Job" submission (multipart, with the company logo) to the backend. */
export async function postJob(input: JobPostInput) {
  const body = new FormData();
  for (const [key, value] of Object.entries(input)) {
    if (key === 'logo') body.append('logo', (value as FileList)[0]);
    else body.append(key, String(value ?? ''));
  }
  const res = await fetch(`${BASE}/careers/jobs`, { method: 'POST', body, credentials: 'include' });
  if (!res.ok) throw new Error(`Job submission failed (${res.status})`);
  return res.json().catch(() => ({}));
}
