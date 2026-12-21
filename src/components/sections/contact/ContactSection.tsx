'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, MapPin, Phone, ReceiptText } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { AboutHeading } from '@/components/sections/about/AboutHeading';
import { useHeadingReveal } from '@/components/sections/about/useHeadingReveal';
import { MEMBERSHIP_HIGHLIGHT } from '@/components/sections/membership/UnitedByCreativity';
import { GREEN_FIELD, GREEN_FORM_GRID, GreenField, GreenFormPanel, GreenSubmit } from '@/components/ui/GreenForm';
import { ApiRequestError } from '@/lib/api/client';
import { postContact } from '@/lib/api/contact';
import { contactSchema, type ContactInput } from '@/lib/validators/contact';
import type { ContactSection as ContactSectionContent } from '@/types/contact';

/**
 * "CONTACT US": the green enquiry form beside the secretariat office card,
 * then the map. Stacks below 1024px, form first.
 */
export function ContactSection({ content }: { content: ContactSectionContent }) {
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

      <div className="mt-10 grid items-stretch gap-10 lg:mt-[calc(var(--dp)*50)] lg:grid-cols-[1.65fr_1fr] lg:gap-[calc(var(--dp)*40)]">
        <ContactForm content={content.form} />
        {content.office && <OfficeCard office={content.office} />}
      </div>

      <div className="mt-12 border-2 border-ink shadow-hard lg:mt-[calc(var(--dp)*64)]">
        <iframe
          src={content.mapEmbedUrl}
          title={content.mapTitle}
          loading="lazy"
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
          className="block h-[22rem] w-full grayscale-[35%] lg:h-[calc(var(--dp)*440)]"
        />
      </div>
    </section>
  );
}

/** How long the form has been open; robots are quicker than people. */
const secondsSince = (start: number) => (Date.now() - start) / 1000;

const FIELDS = ['name', 'company', 'email', 'phone', 'message'] as const;

/** Messages for single fields in the server's answer. */
function fieldProblems(error: ApiRequestError): [(typeof FIELDS)[number], string][] {
  const detail = (error.body as { detail?: unknown } | undefined)?.detail;
  if (error.status !== 422 || !Array.isArray(detail)) return [];
  return detail.flatMap(({ loc, msg }: { loc: unknown[]; msg: string }): [(typeof FIELDS)[number], string][] => {
    const name = FIELDS.find((field) => field === loc.at(-1));
    if (!name) return [];
    return [[name, name === 'email' ? 'Enter a valid email address' : msg]];
  });
}

function ContactForm({ content }: { content: ContactSectionContent['form'] }) {
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [problem, setProblem] = useState(content.errorMessage);
  const opened = useRef(0);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput>({ resolver: zodResolver(contactSchema), defaultValues: { company: '', website: '' } });
  const f = content.fields;

  useEffect(() => {
    opened.current = Date.now();
  }, []);

  const onSubmit = async (data: ContactInput) => {
    setStatus('idle');
    try {
      await postContact({ ...data, seconds: secondsSince(opened.current) });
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
    <GreenFormPanel>
      <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} noValidate className={GREEN_FORM_GRID}>
        <GreenField label={f.name.label} required error={errors.name?.message}>
          {(p) => <input {...p} autoComplete="name" placeholder={f.name.placeholder} {...register('name')} className={GREEN_FIELD} />}
        </GreenField>
        <GreenField label={f.company.label}>
          {(p) => <input {...p} autoComplete="organization" placeholder={f.company.placeholder} {...register('company')} className={GREEN_FIELD} />}
        </GreenField>
        <GreenField label={f.email.label} required error={errors.email?.message}>
          {(p) => <input {...p} type="email" autoComplete="email" placeholder={f.email.placeholder} {...register('email')} className={GREEN_FIELD} />}
        </GreenField>
        <GreenField label={f.phone.label} required error={errors.phone?.message}>
          {(p) => <input {...p} type="tel" autoComplete="tel" placeholder={f.phone.placeholder} {...register('phone')} className={GREEN_FIELD} />}
        </GreenField>
        <GreenField label={f.message.label} required error={errors.message?.message} className="sm:col-span-2">
          {(p) => <textarea {...p} rows={3} placeholder={f.message.placeholder} {...register('message')} className={cn(GREEN_FIELD, 'resize-y')} />}
        </GreenField>
        {/* For robots. People never see it, and neither do screen readers. */}
        <div aria-hidden className="absolute size-0 overflow-hidden opacity-0">
          <input type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
        </div>
        <GreenSubmit label={content.submitLabel} submitting={isSubmitting} status={status} successMessage={content.successMessage} errorMessage={problem} />
      </form>
    </GreenFormPanel>
  );
}

function OfficeCard({ office }: { office: NonNullable<ContactSectionContent['office']> }) {
  return (
    <aside className="relative">
      {/* Ink corner bracket, as on the Gallery and Press grids. */}
      <span aria-hidden className="pointer-events-none absolute -right-3 -top-3 size-16 border-r-[1.5px] border-t-[1.5px] border-ink lg:-right-[calc(var(--dp)*16)] lg:-top-[calc(var(--dp)*16)] lg:size-[calc(var(--dp)*84)]" />
      <div className="relative h-full border-2 border-ink bg-ivory/70 p-6 text-ink shadow-hard lg:p-[calc(var(--dp)*36)]">
        <h3 className="font-poster text-[1.8rem] font-normal not-italic uppercase leading-none lg:text-[calc(var(--dp)*34)]">{office.name}</h3>
        <dl className="mt-6 space-y-5 font-display text-[0.975rem] leading-snug lg:mt-[calc(var(--dp)*28)] lg:space-y-[calc(var(--dp)*24)] lg:text-[max(14px,calc(var(--dp)*16))]">
          <Row icon={<MapPin aria-hidden size={18} />} term="Address">
            <address className="not-italic">
              {office.addressLines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </address>
          </Row>
          <Row icon={<Phone aria-hidden size={18} />} term="Phone">
            {office.phones.map((phone, i) => (
              <span key={phone}>
                {i > 0 && ', '}
                <a href={`tel:${phone.replace(/[^\d+]/g, '')}`} className="link-underline">
                  {phone}
                </a>
              </span>
            ))}
          </Row>
          <Row icon={<Mail aria-hidden size={18} />} term="Email">
            {office.emails.map((email) => (
              <a key={email} href={`mailto:${email}`} className="link-underline flex min-h-6 w-fit items-center break-all">
                {email}
              </a>
            ))}
          </Row>
          {office.pan && (
            <Row icon={<ReceiptText aria-hidden size={18} />} term="PAN No">
              {office.pan}
            </Row>
          )}
          {office.gst && (
            <Row icon={<ReceiptText aria-hidden size={18} />} term="GST No">
              {office.gst}
            </Row>
          )}
        </dl>
      </div>
    </aside>
  );
}

function Row({ icon, term, children }: { icon: ReactNode; term: string; children: ReactNode }) {
  return (
    // A list row holds only its term and value; the icon sits in the term, in the left margin.
    <div className="relative min-w-0 pl-[3.25rem]">
      <dt className="font-bold uppercase text-[#168961]">
        <span className="absolute left-0 top-0 mt-0.5 grid size-9 place-items-center rounded-full border-2 border-ink bg-yellow">{icon}</span>
        {term}
      </dt>
      <dd className="mt-1 font-medium">{children}</dd>
    </div>
  );
}
