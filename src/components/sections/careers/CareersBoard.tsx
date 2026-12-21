'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowUpRight, BriefcaseBusiness, Building2, MapPin, Upload } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { AboutHeading } from '@/components/sections/about/AboutHeading';
import { useHeadingReveal } from '@/components/sections/about/useHeadingReveal';
import { MEMBERSHIP_HIGHLIGHT } from '@/components/sections/membership/UnitedByCreativity';
import { GREEN_FIELD, GREEN_FORM_GRID, GreenField, GreenFormPanel, GreenSubmit } from '@/components/ui/GreenForm';
import { postJob } from '@/lib/api/careers';
import { ApiRequestError } from '@/lib/api/client';
import { isDraftFile } from '@/lib/cms/media';
import { jobPostSchema, type JobPostInput } from '@/lib/validators/careers';
import type { CareersSection, JobPosting } from '@/types/careers';

/**
 * Careers: heading and intro, then the "Latest Jobs" board. Listings are entered by the club's
 * staff in the CMS. Below it, the public "Post a Job" form (green panel): staff receive its
 * submissions under Enquiries, and nothing goes on the board by itself.
 */
export function CareersBoard({ content }: { content: CareersSection }) {
  const ref = useRef<HTMLElement>(null);
  useHeadingReveal(ref);
  const titleId = `${content.sectionId}-title`;

  return (
    <section
      ref={ref}
      id={content.sectionId}
      data-anim-scope
      aria-labelledby={titleId}
      className="about-frame pb-16 pt-12 lg:pb-[calc(var(--dp)*100)] lg:pt-[calc(var(--dp)*90)]"
    >
      <AboutHeading id={titleId} text={content.heading} lines={content.headingLines} shape={MEMBERSHIP_HIGHLIGHT} stackBelow="none" />
      <p data-heading-extra data-anim-hide className="mt-4 max-w-[46rem] font-display text-[1rem] font-medium leading-snug text-[#333] lg:mt-[calc(var(--dp)*14)] lg:max-w-[calc(var(--dp)*820)] lg:text-[max(14px,calc(var(--dp)*18))]">
        {content.description}
      </p>

      <div className="mt-10 space-y-12 lg:mt-[calc(var(--dp)*56)] lg:space-y-[calc(var(--dp)*72)]">
        <JobsBoard content={content.jobs} />
        <PostJobForm content={content.form} />
      </div>
    </section>
  );
}

function JobsBoard({ content }: { content: CareersSection['jobs'] }) {
  return (
    <div className="relative">
      {/* Ink corner bracket, as on the Gallery and Press grids. */}
      <span aria-hidden className="pointer-events-none absolute -left-3 -top-3 size-16 border-l-[1.5px] border-t-[1.5px] border-ink lg:-left-[calc(var(--dp)*16)] lg:-top-[calc(var(--dp)*16)] lg:size-[calc(var(--dp)*84)]" />
      <div className="relative border-2 border-ink bg-ivory/70 p-6 text-ink shadow-hard lg:p-[calc(var(--dp)*32)]">
        <div className="flex items-center gap-4 border-b border-ink/20 pb-5">
          <span className="grid size-12 shrink-0 place-items-center rounded-full border-2 border-ink bg-yellow text-ink">
            <BriefcaseBusiness aria-hidden size={22} />
          </span>
          <div>
            <h3 className="font-poster text-[1.8rem] font-normal not-italic uppercase leading-none text-ink lg:text-[calc(var(--dp)*34)]">{content.title}</h3>
            <p className="mt-1.5 font-display text-[0.875rem] font-medium text-[#333]">{content.subtitle}</p>
          </div>
        </div>

        {content.items.length ? (
          <ul className="mt-6 grid gap-5 md:grid-cols-2">
            {content.items.map((job) => (
              <JobCard key={job.id} job={job} applyLabel={content.applyLabel} />
            ))}
          </ul>
        ) : (
          <div className="mt-6 border border-dashed border-ink/35 px-5 py-10 text-center">
            <Building2 aria-hidden size={32} className="mx-auto text-green" />
            <p className="mt-3 font-display text-[1.1rem] font-bold uppercase">{content.emptyTitle}</p>
            <p className="mt-2 font-display text-[0.9rem] font-medium leading-snug text-[#333]">{content.emptyText}</p>
          </div>
        )}
      </div>
    </div>
  );
}

function JobCard({ job, applyLabel }: { job: JobPosting; applyLabel: string }) {
  return (
    <li className="border border-ink/25 bg-ivory p-5 text-ink">
      <div className="flex items-start gap-4">
        {job.logo && <Image src={job.logo.src} alt={job.logo.alt} width={48} height={48} unoptimized={isDraftFile(job.logo.src)} className="size-12 shrink-0 border border-ink/15 object-contain" />}
        <div className="min-w-0">
          <p className="w-fit bg-ink px-1.5 py-1 font-display text-[0.625rem] font-bold uppercase leading-none text-ivory">{job.jobType}</p>
          <h4 className="mt-2 font-display text-[1.1rem] font-bold not-italic normal-case leading-snug">{job.title}</h4>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-display text-[0.8rem] font-medium text-ink/70">
            {job.website ? (
              <a href={job.website} target="_blank" rel="noopener noreferrer" className="hover:underline">
                {job.companyName}
              </a>
            ) : (
              <span>{job.companyName}</span>
            )}
            <span className="inline-flex items-center gap-1">
              <MapPin aria-hidden size={13} />
              {job.location}
            </span>
          </p>
        </div>
      </div>
      <p className="mt-3 line-clamp-3 font-display text-[0.875rem] leading-snug text-[#333]">{job.description}</p>
      <a
        href={`mailto:${job.applicationEmail}?subject=${encodeURIComponent(`Application: ${job.title}`)}`}
        className="group mt-4 inline-flex items-center gap-3 border-2 border-ink bg-yellow px-4 py-2 font-display text-[0.85rem] font-bold leading-none shadow-hard-sm transition-transform hover:-translate-y-0.5"
      >
        {applyLabel}
        <ArrowUpRight aria-hidden size={15} strokeWidth={2.2} />
      </a>
    </li>
  );
}

/** How long the form has been open; robots are quicker than people. */
const secondsSince = (start: number) => (Date.now() - start) / 1000;

const FIELDS = Object.keys(jobPostSchema.shape) as (keyof JobPostInput)[];

/** Messages for single fields in the server's answer. */
function fieldProblems(error: ApiRequestError): [keyof JobPostInput, string][] {
  const detail = (error.body as { detail?: unknown } | undefined)?.detail;
  if (error.status !== 422 || !Array.isArray(detail)) return [];
  return detail.flatMap(({ loc, msg }: { loc: unknown[]; msg: string }): [keyof JobPostInput, string][] => {
    const name = FIELDS.find((field) => field === loc.at(-1));
    return name ? [[name, name.includes('email') ? 'Enter a valid email address' : msg]] : [];
  });
}

function PostJobForm({ content }: { content: CareersSection['form'] }) {
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [problem, setProblem] = useState(content.errorMessage);
  const opened = useRef(0);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<JobPostInput>({
    resolver: zodResolver(jobPostSchema),
    defaultValues: { website: '', tagline: '', video: '', twitter_username: '', fax: '' },
  });
  const logo = useWatch({ control, name: 'logo' });
  const logoName = logo && logo.length ? logo[0].name : '';

  useEffect(() => {
    opened.current = Date.now();
  }, []);

  const onSubmit = async (data: JobPostInput) => {
    setStatus('idle');
    try {
      await postJob(data, secondsSince(opened.current));
      setStatus('success');
      reset();
    } catch (e) {
      const found = e instanceof ApiRequestError ? fieldProblems(e) : [];
      found.forEach(([name, message], i) => setError(name, { message }, { shouldFocus: i === 0 }));
      setProblem(e instanceof ApiRequestError && e.status === 429 ? e.message : content.errorMessage);
      setStatus(found.length ? 'idle' : 'error');
    }
  };

  return (
    <GreenFormPanel title={content.title} subtitle={content.subtitle}>
      <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} noValidate className={cn(GREEN_FORM_GRID, 'mt-8 lg:mt-[calc(var(--dp)*40)]')}>
        <GreenField label="Your Email" required error={errors.email?.message}>
          {(p) => <input {...p} type="email" autoComplete="email" placeholder="Enter Your Email" {...register('email')} className={GREEN_FIELD} />}
        </GreenField>
        <GreenField label="Job Title" required error={errors.job_title?.message}>
          {(p) => <input {...p} placeholder="Enter Job Title" {...register('job_title')} className={GREEN_FIELD} />}
        </GreenField>
        <GreenField label="Location" required error={errors.location?.message}>
          {(p) => <input {...p} placeholder="Enter Location" {...register('location')} className={GREEN_FIELD} />}
        </GreenField>
        <GreenField label="Mobile No" required error={errors.phoneNo?.message}>
          {(p) => <input {...p} type="tel" autoComplete="tel" placeholder="Enter Your Mobile Number" {...register('phoneNo')} className={GREEN_FIELD} />}
        </GreenField>
        <GreenField label="Application Email" required error={errors.application_email?.message}>
          {(p) => <input {...p} type="email" placeholder="Enter Application Email" {...register('application_email')} className={GREEN_FIELD} />}
        </GreenField>
        <GreenField label="Company Name" required error={errors.company_name?.message}>
          {(p) => <input {...p} autoComplete="organization" placeholder="Enter Your Company Name" {...register('company_name')} className={GREEN_FIELD} />}
        </GreenField>
        <GreenField label="Job Type" required error={errors.job_type?.message} className="sm:col-span-2">
          {(p) => (
            <select {...p} defaultValue="" {...register('job_type')} className={cn(GREEN_FIELD, 'appearance-none')}>
              <option value="" disabled className="text-ink">
                -- Select --
              </option>
              {content.jobTypes.map((type) => (
                <option key={type} value={type} className="text-ink">
                  {type}
                </option>
              ))}
            </select>
          )}
        </GreenField>
        <GreenField label="Description" required error={errors.description?.message} className="sm:col-span-2">
          {(p) => <textarea {...p} rows={3} placeholder="Enter Job Description" {...register('description')} className={cn(GREEN_FIELD, 'resize-y')} />}
        </GreenField>
        <GreenField label="Website" error={errors.website?.message}>
          {(p) => <input {...p} type="url" placeholder="Enter Website URL" {...register('website')} className={GREEN_FIELD} />}
        </GreenField>
        <GreenField label="Tagline" error={errors.tagline?.message}>
          {(p) => <input {...p} placeholder="Enter Tagline" {...register('tagline')} className={GREEN_FIELD} />}
        </GreenField>
        <GreenField label="Video URL" error={errors.video?.message}>
          {(p) => <input {...p} type="url" placeholder="Enter Video URL" {...register('video')} className={GREEN_FIELD} />}
        </GreenField>
        <GreenField label="Twitter Username" error={errors.twitter_username?.message}>
          {(p) => <input {...p} placeholder="Enter Twitter Username" {...register('twitter_username')} className={GREEN_FIELD} />}
        </GreenField>
        <GreenField label="Company Logo" required error={errors.logo?.message as string | undefined} className="sm:col-span-2">
          {(p) => (
            <label className={cn(GREEN_FIELD, 'flex cursor-pointer items-center gap-3 focus-within:border-yellow')}>
              <Upload aria-hidden size={18} className="shrink-0 text-yellow" />
              <span className={cn('truncate', !logoName && 'text-ivory/85')}>{logoName || 'Upload company logo'}</span>
              <input {...p} type="file" accept="image/png,image/jpeg,image/webp" {...register('logo')} className="sr-only" />
            </label>
          )}
        </GreenField>

        {/* For robots. People never see it, and neither do screen readers. */}
        <div aria-hidden className="absolute size-0 overflow-hidden opacity-0">
          <input type="text" tabIndex={-1} autoComplete="off" {...register('fax')} />
        </div>
        <GreenSubmit label={content.submitLabel} submitting={isSubmitting} status={status} successMessage={content.successMessage} errorMessage={problem} />
      </form>
    </GreenFormPanel>
  );
}
