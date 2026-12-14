import { z } from 'zod';

const optionalUrl = (message: string) => z.union([z.literal(''), z.url(message)]);

/** "Post a Job" form: same fields and required rules as the current site's form. */
export const jobPostSchema = z.object({
  email: z.email('Company Email is required'),
  job_title: z.string().trim().min(1, 'Job Title is required'),
  location: z.string().trim().min(1, 'Location is required'),
  phoneNo: z.string().trim().min(1, 'Mobile No is required'),
  application_email: z.email('Application Email is required'),
  company_name: z.string().trim().min(1, 'Company Name is required'),
  job_type: z.enum(['Full Time', 'Part Time', 'Internship'], { error: 'Job Type is required' }),
  description: z.string().trim().min(1, 'Description is required'),
  website: optionalUrl('Invalid URL'),
  tagline: z.string(),
  video: optionalUrl('Invalid video URL'),
  twitter_username: z.string(),
  logo: z.custom<FileList>((v) => typeof FileList !== 'undefined' && v instanceof FileList && v.length > 0, 'Logo is required'),
});
export type JobPostInput = z.infer<typeof jobPostSchema>;
