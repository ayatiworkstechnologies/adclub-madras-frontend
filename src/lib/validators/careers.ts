import { z } from './zod';

const optionalUrl = (message: string) => z.union([z.literal(''), z.url({ protocol: /^https?$/, error: message }).max(300, message)]);
const line = (required: string, max: number) => z.string().trim().min(1, required).max(max, `Use ${max} characters or fewer`);

const MAX_LOGO_MB = 5;
const isFiles = (v: unknown): v is FileList => typeof FileList !== 'undefined' && v instanceof FileList;

/** "Post a Job" form: same fields and required rules as the current site's form. */
export const jobPostSchema = z.object({
  email: z.email('Company Email is required'),
  job_title: line('Job Title is required', 60),
  location: line('Location is required', 60),
  phoneNo: z.string().trim().min(1, 'Mobile No is required'),
  application_email: z.email('Application Email is required'),
  company_name: line('Company Name is required', 80),
  job_type: z.enum(['Full Time', 'Part Time', 'Internship'], { error: 'Job Type is required' }),
  description: line('Description is required', 4000),
  website: optionalUrl('Invalid URL'),
  tagline: z.string().max(150, 'Use 150 characters or fewer'),
  video: optionalUrl('Invalid video URL'),
  twitter_username: z.string().max(50, 'Use 50 characters or fewer'),
  /** For robots: people never see this field. */
  fax: z.string(),
  logo: z
    .custom<FileList>((v) => isFiles(v) && v.length > 0, { error: 'Logo is required', abort: true })
    .refine((v) => ['image/png', 'image/jpeg', 'image/webp'].includes(v[0].type), { error: 'Choose a PNG, JPEG or WebP logo', abort: true })
    .refine((v) => v[0].size <= MAX_LOGO_MB * 1024 * 1024, `Choose a logo of ${MAX_LOGO_MB} MB or less`),
});
export type JobPostInput = z.infer<typeof jobPostSchema>;
