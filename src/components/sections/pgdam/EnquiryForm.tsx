'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { ChevronDown } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { ApiRequestError } from '@/lib/api/client';
import { postPgdaEnquiry } from '@/lib/api/enquiries';
import { forgetCampaign, storedCampaign } from '@/lib/utils/campaign';
import { cn } from '@/lib/utils/cn';
import { pgdaEnquirySchema, type PgdaEnquiryInput } from '@/lib/validators/pgda';
import type { PgdaAdmissions } from '@/types/pgda';
import { OffsetButton, TornRect } from './pgda-ui';

const FIELDS = [
  { name: 'name', label: 'Full Name', type: 'text', autoComplete: 'name' },
  { name: 'mobile', label: 'Mobile Number', type: 'tel', autoComplete: 'tel' },
  { name: 'email', label: 'Email Address', type: 'email', autoComplete: 'email' },
] as const;

const CONTROL =
  'h-10 w-full border border-ivory/40 bg-transparent px-2.5 font-display text-[1.0625rem] font-medium outline-none focus:border-yellow focus-visible:shadow-none aria-[invalid=true]:border-yellow lg:text-[max(15px,calc(var(--dp)*18))]';

/** Sits in the gap below its field, so the panel keeps its height. */
function Problem({ id, children }: { id: string; children?: ReactNode }) {
  if (!children) return null;
  return (
    <span id={id} className="absolute left-0 top-full z-10 bg-ink px-1.5 py-[2px] font-display text-[0.75rem] font-semibold leading-none text-ivory">
      {children}
    </span>
  );
}

/** Messages for single fields in the server's answer. */
function fieldProblems(error: ApiRequestError): [keyof PgdaEnquiryInput, string][] {
  const detail = (error.body as { detail?: unknown } | undefined)?.detail;
  if (error.status !== 422 || !Array.isArray(detail)) return [];
  return detail.flatMap(({ loc, msg }: { loc: unknown[]; msg: string }): [keyof PgdaEnquiryInput, string][] => {
    const name = loc.at(-1);
    if (name === 'email') return [[name, 'Enter a valid email address']];
    return name === 'name' || name === 'mobile' || name === 'profile' ? [[name, msg]] : [];
  });
}

interface Props {
  content: PgdaAdmissions['form'];
  phone: PgdaAdmissions['phone'];
  /** In the CMS preview the form is shown, but does not send. */
  preview: boolean;
}

/** The enquiry form on the green panel. */
export function EnquiryForm({ content, phone, preview }: Props) {
  const [sent, setSent] = useState(false);
  const [problem, setProblem] = useState('');
  const opened = useRef(0);
  const thanks = useRef<HTMLDivElement>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<PgdaEnquiryInput>({ resolver: zodResolver(pgdaEnquirySchema), defaultValues: { name: '', mobile: '', email: '', profile: '', website: '' } });

  useEffect(() => {
    opened.current = Date.now();
  }, []);
  // The fields are gone, so the keyboard focus moves to the message.
  useEffect(() => {
    if (sent) thanks.current?.focus({ preventScroll: true });
  }, [sent]);

  const submit = async (input: PgdaEnquiryInput) => {
    setProblem('');
    if (preview) return setProblem('The form does not send from the preview.');
    try {
      await postPgdaEnquiry({ ...input, ...storedCampaign(), seconds: (Date.now() - opened.current) / 1000 });
      forgetCampaign();
      setSent(true);
    } catch (e) {
      const found = e instanceof ApiRequestError ? fieldProblems(e) : [];
      found.forEach(([name, message], i) => setError(name, { message }, { shouldFocus: i === 0 }));
      if (found.length === 0) setProblem(e instanceof ApiRequestError && e.status === 429 ? e.message : 'Your enquiry was not sent. Try again, or call us.');
    }
  };

  const wiring = (name: keyof PgdaEnquiryInput) => ({
    'aria-required': true,
    'aria-invalid': !!errors[name],
    'aria-describedby': errors[name] ? `pgda-${name}-problem` : undefined,
  });

  return (
    // `post` keeps the details out of the address if the form is sent before the page is ready.
    <form
      method="post"
      noValidate
      onSubmit={(e) => void handleSubmit(submit)(e)}
      aria-labelledby="pgda-form-title"
      data-pg-reveal="up"
      data-anim-hide
      className="mx-auto mt-12 flex w-[min(100%-2.5rem,24rem)] flex-col items-center lg:absolute lg:left-[calc(var(--dp)*880)] lg:top-[calc(var(--dp)*140)] lg:mt-0 lg:w-[calc(var(--dp)*315)]"
    >
      <h3 id="pgda-form-title" className="font-display text-[1.1rem] font-bold italic uppercase leading-none tracking-[0.01em] text-ink lg:text-[max(14px,calc(var(--dp)*17))]">{content.title}</h3>
      <div className="relative isolate mt-4 flex w-full flex-col gap-6 px-[14%] py-6 lg:mt-[calc(var(--dp)*20)] lg:h-[calc(var(--dp)*280)] lg:max-xl:h-auto lg:max-xl:min-h-[calc(var(--dp)*280)] lg:gap-[calc(var(--dp)*24)] lg:py-[calc(var(--dp)*22)]">
        <TornRect fill="#168961" edge="md" />
        {sent ? (
          <div ref={thanks} role="status" tabIndex={-1} className="grid min-h-[14.5rem] flex-1 content-center gap-3 text-center font-display text-ivory outline-none focus-visible:shadow-none focus-visible:outline-none lg:min-h-0">
            <p className="text-[1.5rem] font-bold leading-tight text-yellow lg:text-[max(20px,calc(var(--dp)*28))]">Thank you.</p>
            <p className="text-[1.0625rem] font-medium leading-snug lg:text-[max(15px,calc(var(--dp)*18))]">
              We have received your enquiry. For anything urgent, call{' '}
              <a href={phone.href} className="whitespace-nowrap font-bold underline underline-offset-4">
                {phone.label}
              </a>
              .
            </p>
          </div>
        ) : (
          <>
            {FIELDS.map((f) => (
              <label key={f.name} className="relative block">
                <span className="sr-only">{f.label}</span>
                <input type={f.type} autoComplete={f.autoComplete} placeholder={f.label} {...register(f.name)} {...wiring(f.name)} className={cn(CONTROL, 'text-ivory placeholder:text-ivory/80')} />
                <Problem id={`pgda-${f.name}-problem`}>{errors[f.name]?.message}</Problem>
              </label>
            ))}
            <label className="relative block">
              <span className="sr-only">{content.profileLabel}</span>
              <select {...register('profile')} {...wiring('profile')} className={cn(CONTROL, 'appearance-none truncate pr-9 text-ivory/90')}>
                <option value="" disabled>{content.profileLabel}</option>
                {content.profiles.map((p, i) => <option key={i} value={p} className="text-ink">{p}</option>)}
              </select>
              <ChevronDown aria-hidden size={18} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ivory" />
              <Problem id="pgda-profile-problem">{errors.profile?.message}</Problem>
            </label>
            {/* For robots. People never see it, and neither do screen readers. */}
            <div aria-hidden className="absolute size-0 overflow-hidden opacity-0">
              <input type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
            </div>
          </>
        )}
      </div>
      {!sent && (
        <OffsetButton type="submit" disabled={isSubmitting} className="mt-5 h-10 px-8 disabled:cursor-wait disabled:opacity-60 lg:mt-[calc(var(--dp)*20)]">
          {isSubmitting ? 'Sending…' : content.submit}
        </OffsetButton>
      )}
      {problem && (
        <p role="alert" className="mt-2 text-center font-display text-[0.875rem] font-bold leading-[1.05] text-ink">
          {problem}
        </p>
      )}
    </form>
  );
}
