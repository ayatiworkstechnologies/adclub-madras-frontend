import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { isDraftFile } from '@/lib/cms/media';
import { cn } from '@/lib/utils/cn';
import type { PgdaPageSections } from '@/types/pgda';
import { CurriculumList } from './CurriculumList';
import { EnquiryForm } from './EnquiryForm';
import { FacultyCard } from './FacultyCard';
import { FacultyCarousel } from './FacultyCarousel';
import { PgdaMotion } from './PgdaMotion';
import { PillarAccordion } from './PillarAccordion';
import { BODY, OffsetButton, PgdaHeading, TornDefs, TornRect, TornShape, starburstPath } from './pgda-ui';

/**
 * PGDA programme page (approved design, 1440 × 5980), for visitors and for the CMS preview.
 * Sections without content are left out.
 *
 * From 1024px every section reproduces its artboard band with `--dp` (one
 * design pixel, capped at 1px); below that the same parts stack in reading
 * order. Torn edges use the shared SVG noise filters in <TornDefs />.
 */

const GREEN = '#168961';
const CARD = '#1b1b1b';

/* ---------------- Artwork paths (design px) ---------------- */
const STARBURST = starburstPath(13, 50, 27);
const BRUSH_BAND =
  'M0 70C220 40 470 10 720 6C930 2 1120 22 1260 70C1340 96 1400 130 1440 158L1440 300C1380 282 1290 262 1180 256C960 245 720 262 480 278C300 290 140 296 0 300Z';

type Content = Required<PgdaPageSections>;

export function PgdamDesign({ content, preview = false }: { content: PgdaPageSections; preview?: boolean }) {
  return (
    <PgdaMotion className="paper-tile @container relative overflow-x-clip text-ink [--dp:calc(min(100cqw,1440px)/1440)]">
      <TornDefs />
      {content.hero && <Hero content={content.hero} />}
      {content.stats && <Stats stats={content.stats} />}
      {content.about && <About content={content.about} />}
      {content.industry && <Industry content={content.industry} />}
      {content.batch && <Batch content={content.batch} />}
      {content.execution && <Execution content={content.execution} />}
      {content.curriculum && <Curriculum content={content.curriculum} />}
      {content.faculty && <Faculty content={content.faculty} />}
      {content.audience && <Audience content={content.audience} />}
      {content.admissions && <Admissions content={content.admissions} preview={preview} />}
    </PgdaMotion>
  );
}

/* ================= HERO (artboard y 80–608) ================= */
function Hero({ content: h }: { content: Content['hero'] }) {
  return (
    <section aria-labelledby="pgda-hero-title" className="about-frame relative pb-12 pt-10 lg:h-[calc(var(--dp)*528)] lg:p-0">
      <div className="relative z-10 lg:absolute lg:left-[clamp(20px,5.556vw,80px)] lg:top-[calc(var(--dp)*56)] lg:w-[calc(var(--dp)*620)]">
        <PgdaHeading as="h1" id="pgda-hero-title" text={h.heading} lines={h.lines} />
        <p data-pg-reveal="up" data-anim-hide className={cn(BODY, 'mt-5 max-w-[36rem] lg:mt-[calc(var(--dp)*16)] lg:max-w-[calc(var(--dp)*560)]')}>{h.intro}</p>
        <div data-pg-reveal="stagger" data-anim-hide className="mt-7 flex flex-wrap gap-x-8 gap-y-5 lg:mt-[calc(var(--dp)*26)]">
          {h.primaryCta && (
            <OffsetButton href={h.primaryCta.href}>
              {h.primaryCta.label}
              <ArrowUpRight aria-hidden size={18} strokeWidth={2.2} />
            </OffsetButton>
          )}
          {h.secondaryCta && (
            <OffsetButton href={h.secondaryCta.href} tone="ink">
              {h.secondaryCta.label}
              <ArrowUpRight aria-hidden size={18} strokeWidth={2.2} />
            </OffsetButton>
          )}
        </div>
      </div>

      {/* Ogilvy print. Always visible: its drop-in is CSS only (no scroll trigger, no hidden state) and the file is served as is. */}
      <div aria-hidden className="relative mx-auto mt-10 aspect-[600/440] w-[min(100%,34rem)] lg:absolute lg:left-[calc(var(--dp)*685)] lg:top-[calc(var(--dp)*24)] lg:mt-0 lg:w-[calc(var(--dp)*690)]">
        <div className="absolute left-[42%] top-[6%] w-[53%] rotate-[-4.4deg] p-[1.2%] motion-safe:animate-[pgda-print-drop_0.9s_cubic-bezier(0.34,1.4,0.64,1)]">
          <Image src={h.portrait.src} alt={h.portrait.alt} width={h.portrait.width} height={h.portrait.height} preload unoptimized className="block h-auto w-full" />
        </div>
      </div>
    </section>
  );
}

/* ================= STATS BAND (y 608–785) ================= */
function Stats({ stats }: { stats: Content['stats'] }) {
  return (
    <section aria-label="PGDA at a glance" className="bg-[#168961] py-10 lg:h-[calc(var(--dp)*177)] lg:py-0">
      <ul data-pg-reveal="stagger" data-anim-hide className="about-frame grid h-full grid-cols-2 gap-y-8 lg:grid-cols-4 lg:items-center">
        {stats.map((s, i) => (
          <li key={i} className="mx-auto w-full max-w-[13.5rem] text-center">
            <p data-pg-count className="font-poster text-[2.5rem] leading-none text-yellow lg:text-[calc(var(--dp)*48)]">{s.value}</p>
            <p className="mt-3 border-t border-ivory/30 pt-3 font-display text-[0.95rem] font-medium leading-tight text-ivory lg:text-[max(13px,calc(var(--dp)*16))]">{s.label}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ================= ABOUT (y 785–1520) ================= */
function About({ content: a }: { content: Content['about'] }) {
  return (
    <section id="about" aria-labelledby="pgda-about-title" className="relative scroll-mt-20 py-14 lg:h-[calc(var(--dp)*735)] lg:py-0">
      {/* Yellow torn sheet with the club mark (bleeds off the left edge) */}
      <div className="relative mb-6 h-[16rem] max-w-[40rem] sm:h-[20rem] lg:absolute lg:left-0 lg:top-[calc(var(--dp)*165)] lg:mb-0 lg:h-[calc(var(--dp)*340)] lg:w-[calc(var(--dp)*655)] lg:max-w-none">
        {/* The blob's rounded left end is pushed off-screen so the sheet bleeds off the page edge. */}
        <div aria-hidden data-pg-reveal="wipe" data-anim-hide className="absolute -bottom-[10%] top-0 left-[-31%] w-[131%]">
          <Image src="/images/pgda/vector.png" alt="" fill sizes="(min-width: 1024px) 60vw, 130vw" className="object-fill" />
        </div>
        <Logo aria-hidden data-pg-reveal="pop" data-anim-hide className="absolute left-[14%] top-[20%] w-[76%] text-ink" />
      </div>
      <p data-pg-reveal="up" data-anim-hide className="about-frame mt-2 flex items-center justify-center font-hand text-[1.5rem] font-medium leading-[1] sm:text-[1.7rem] lg:absolute lg:left-[calc(var(--dp)*160)] lg:top-[calc(var(--dp)*478)] lg:mt-0 lg:justify-start lg:p-0 lg:text-[calc(var(--dp)*36)]">
        {/* Mascot "holds" the dash: no gap, spans both lines, second line tucks under its feet. */}
        <Image src="/images/pgda/crown.png" alt="" width={67} height={86} className="relative z-10 h-auto w-[2.4rem] shrink-0 sm:w-[2.7rem] lg:w-[calc(var(--dp)*62)]" />
        <span className="-ml-[0.15em]">
          <span className="block pl-[0.4em]">{a.note[0]}</span>
          <span className="block">{a.note[1]}</span>
        </span>
      </p>

      <div className="about-frame mt-10 lg:absolute lg:left-[calc(var(--dp)*685)] lg:top-[calc(var(--dp)*82)] lg:mt-0 lg:w-[calc(var(--dp)*680)] lg:p-0">
        <PgdaHeading id="pgda-about-title" text={a.heading} lines={a.lines} />
        <div data-pg-reveal="up" data-anim-hide className={cn(BODY, 'mt-5 lg:mt-[calc(var(--dp)*18)]')}>
          {a.body.map((p, i) => <p key={i}>{p}</p>)}
        </div>
        <ul data-pg-reveal="stagger" data-anim-hide className="mt-7 grid gap-x-10 gap-y-6 border-t border-ink/20 pt-7 sm:grid-cols-2 lg:mt-[calc(var(--dp)*22)] lg:gap-x-[calc(var(--dp)*40)] lg:gap-y-[calc(var(--dp)*28)] lg:pt-[calc(var(--dp)*28)]">
          {a.features.map((f, i) => (
            <li key={i} className="flex gap-3.5">
              <Image src={f.icon} alt="" width={40} height={40} unoptimized={isDraftFile(f.icon)} className="size-10 shrink-0 bg-yellow" />
              <div>
                <h3 className="font-display text-[1.0625rem] font-bold not-italic normal-case leading-tight text-ink">{f.title}</h3>
                <p className="mt-1.5 font-display text-[0.9375rem] font-medium leading-snug text-[#444]">{f.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ================= LEARN WITH THE INDUSTRY (y 1520–2110) ================= */
function Industry({ content: s }: { content: Content['industry'] }) {
  return (
    <section aria-labelledby="pgda-industry-title" className="relative isolate py-14 lg:h-[calc(var(--dp)*590)] lg:py-0">
      <TornShape reveal="wipe" d={BRUSH_BAND} viewBox="0 0 1440 300" fill={GREEN} edge="md" className="absolute left-0 top-8 -z-10 h-[23rem] w-full sm:h-[20rem] lg:top-[calc(var(--dp)*160)] lg:h-[calc(var(--dp)*310)]" />
      <div className="about-frame relative lg:absolute lg:left-[clamp(20px,5.556vw,80px)] lg:top-[calc(var(--dp)*160)] lg:w-[calc(var(--dp)*620)] lg:p-0">
        <PgdaHeading id="pgda-industry-title" text={s.heading} lines={s.lines} />
        <p data-pg-reveal="up" data-anim-hide className={cn(BODY, 'mt-8 max-w-[36rem] lg:mt-[calc(var(--dp)*22)] lg:max-w-[calc(var(--dp)*600)]')}>{s.body}</p>
      </div>
      <figure data-pg-reveal="drop" data-anim-hide className="relative mx-auto mt-12 w-[min(90%,30rem)] lg:absolute lg:left-[calc(var(--dp)*905)] lg:top-[calc(var(--dp)*108)] lg:mt-0 lg:w-[calc(var(--dp)*452)]">
        <div className="rotate-[-3.6deg] bg-[#fdf9ec] p-[3.2%] shadow-[0_22px_30px_-14px_rgba(23,23,23,0.5)]">
          <Image src={s.image.src} alt={s.image.alt} width={s.image.width} height={s.image.height} unoptimized={isDraftFile(s.image.src)} className="block h-auto w-full" />
        </div>
        <span aria-hidden className="absolute -right-[6%] top-[12%] h-[7%] w-[22%] rotate-[28deg] bg-yellow/80" />
        <span aria-hidden className="absolute -bottom-[10%] -left-[7%] h-[7%] w-[30%] rotate-[38deg] bg-yellow/80" />
      </figure>
    </section>
  );
}

/* ================= WHAT MAKES THE 29TH BATCH DIFFERENT (y 2110–2990) ================= */
function Batch({ content: b }: { content: Content['batch'] }) {
  return (
    <section aria-labelledby="pgda-batch-title" className={cn('py-14 lg:pt-[calc(var(--dp)*34)]', b.pillars.length > 0 && 'lg:h-[calc(var(--dp)*880)] lg:pb-0')}>
      <div className="about-frame flex justify-center text-center">
        <PgdaHeading id="pgda-batch-title" text={b.heading} lines={b.lines} />
      </div>

      <ul data-pg-reveal="stagger" data-anim-hide className="mx-auto mt-10 grid max-w-[calc(var(--dp)*1284)] gap-6 px-5 sm:grid-cols-2 lg:mt-[calc(var(--dp)*58)] lg:grid-cols-4 lg:gap-[calc(var(--dp)*44)] lg:px-0">
        {b.facts.map((f, i) => (
          <li key={i} className="relative isolate overflow-hidden px-6 pb-6 pt-6 text-center lg:h-[calc(var(--dp)*222)] lg:px-[calc(var(--dp)*22)] lg:pt-[calc(var(--dp)*22)]" style={{ background: CARD }}>
            <span aria-hidden className="absolute -right-1/4 top-0 -z-10 h-[160%] w-2/3 rotate-[28deg] bg-white/[0.035]" />
            <p data-pg-count className="relative isolate mx-auto inline-block px-6 py-3 font-display text-[2.6rem] font-normal leading-none text-ivory lg:w-[calc(var(--dp)*214)] lg:py-[calc(var(--dp)*14)] lg:text-[calc(var(--dp)*44)]">
              <TornRect fill={GREEN} edge="sm" />
              {f.value}
            </p>
            <h3 className="mt-5 font-display text-[1.1rem] font-bold not-italic uppercase leading-tight text-yellow lg:mt-[calc(var(--dp)*26)] lg:text-[max(15px,calc(var(--dp)*18))]">{f.title}</h3>
            <p className="mx-auto mt-3 max-w-[16rem] font-display text-[0.95rem] font-medium leading-snug text-ivory lg:text-[max(13px,calc(var(--dp)*15))]">{f.text}</p>
          </li>
        ))}
      </ul>

      {b.pillars.length > 0 && <PillarAccordion pillars={b.pillars} />}
    </section>
  );
}

/* ================= THEORY IS MEANINGLESS (y 2990–3380) ================= */
function Execution({ content: e }: { content: Content['execution'] }) {
  return (
    <section aria-labelledby="pgda-execution-title" className="relative py-14 lg:h-[calc(var(--dp)*390)] lg:py-0">
      <div data-pg-reveal="pop" data-anim-hide className="relative mx-auto w-[min(90%,28rem)] lg:absolute lg:left-[calc(var(--dp)*88)] lg:top-[calc(var(--dp)*58)] lg:w-[calc(var(--dp)*464)]">
        <Image src={e.image.src} alt={e.image.alt} width={e.image.width} height={e.image.height} unoptimized={isDraftFile(e.image.src)} className="block h-auto w-full" />
      </div>
      <div className="about-frame mt-10 lg:absolute lg:left-[calc(var(--dp)*650)] lg:top-[calc(var(--dp)*84)] lg:mt-0 lg:w-[calc(var(--dp)*720)] lg:p-0">
        <PgdaHeading id="pgda-execution-title" text={e.heading} lines={e.lines} />
        <p data-pg-reveal="up" data-anim-hide className={cn(BODY, 'mt-5 max-w-[38rem] lg:mt-[calc(var(--dp)*18)] lg:max-w-[calc(var(--dp)*600)]')}>{e.body}</p>
      </div>
    </section>
  );
}

/* ================= CURRICULUM (y 3380–4220) ================= */
function Curriculum({ content: c }: { content: Content['curriculum'] }) {
  return (
    <section id="curriculum" aria-labelledby="pgda-curriculum-title" className="relative scroll-mt-20 py-14 lg:pb-[calc(var(--dp)*30)] lg:pt-0">
      {/* Heading + leaf band (395 at 1440); the module list flows below it and grows as modules open. */}
      <div className="relative lg:h-[calc(var(--dp)*395)]">
      {/* Green torn leaf ("ellipse") running off the right edge, carrying the hand-written note. */}
      <div className="relative ml-auto h-[11rem] w-[min(100%,26rem)] overflow-hidden lg:absolute lg:right-0 lg:top-[calc(var(--dp)*30)] lg:h-[calc(var(--dp)*340)] lg:w-[calc(var(--dp)*440)] lg:overflow-visible">
        <div data-pg-reveal="wipe-left" data-anim-hide className="absolute left-0 top-0 h-full w-[218%]">
          <Image src="/images/pgda/ellipse.png" alt="" fill sizes="(min-width: 1024px) 70vw, 100vw" className="object-fill" />
        </div>
        <p className="absolute left-[24%] top-[38%] w-[62%] font-hand text-[1.2rem] font-medium leading-[1.25] text-ivory lg:text-[calc(var(--dp)*21)]">{c.note}</p>
      </div>
      <div className="about-frame mt-8 lg:absolute lg:left-[clamp(20px,5.556vw,80px)] lg:top-[calc(var(--dp)*62)] lg:mt-0 lg:w-[calc(var(--dp)*820)] lg:p-0">
        <PgdaHeading id="pgda-curriculum-title" text={c.heading} lines={c.lines} />
        <p data-pg-reveal="up" data-anim-hide className={cn(BODY, 'mt-5 max-w-[48rem] lg:mt-[calc(var(--dp)*20)] lg:max-w-[calc(var(--dp)*790)]')}>{c.body}</p>
      </div>
      </div>
      <CurriculumList modules={c.modules} />
    </section>
  );
}

/* ================= FACULTY (y 4220–5010) ================= */
function Faculty({ content: f }: { content: Content['faculty'] }) {
  return (
    <section id="faculty" aria-labelledby="pgda-faculty-title" className="relative scroll-mt-20 pt-14 lg:pt-[calc(var(--dp)*84)]">
      <div className="about-frame flex flex-col items-center text-center">
        <PgdaHeading id="pgda-faculty-title" text={f.heading} lines={f.lines} />
        <p data-pg-reveal="up" data-anim-hide className={cn(BODY, 'mt-5 max-w-[46rem] lg:mt-[calc(var(--dp)*26)] lg:max-w-[calc(var(--dp)*760)]')}>{f.body}</p>
      </div>

      {/* Ink band with torn yellow edges carrying the faculty cards */}
      <div data-pg-reveal="band" data-anim-hide className="relative isolate mt-12 py-12 lg:mt-[calc(var(--dp)*44)] lg:py-[calc(var(--dp)*50)]">
        <div aria-hidden className="absolute inset-x-0 -inset-y-1 -z-10">
          <TornRect fill="var(--yellow)" edge="sm" />
        </div>
        <TornRect fill="#171717" edge="sm" />
        <div className="relative overflow-hidden [--slide-gap:100vw] md:[--slide-gap:34rem] lg:[--slide-gap:calc(var(--dp)*515)]">
          <FacultyCarousel label="Faculty and mentors" slides={f.people.map((p) => <FacultyCard key={p.id} person={p} />)} />
        </div>
      </div>
    </section>
  );
}

/* ================= WHO SHOULD ATTEND (y 5010–5430) ================= */
/* Below 1280px the copy stops shrinking with the artboard, so Audience and Admissions get a minimum height. The extra 35px under 1280px leaves room for the longest allowed audience text. */
function Audience({ content: a }: { content: Content['audience'] }) {
  const third = a.groups.at(2);
  return (
    <section id="who-should-attend" aria-labelledby="pgda-audience-title" className="relative scroll-mt-20 py-14 lg:h-[max(calc(var(--dp)*420),365px)] lg:max-xl:h-[max(calc(var(--dp)*420),400px)] lg:py-0">
      <div className="about-frame lg:absolute lg:left-[clamp(20px,5.556vw,80px)] lg:top-[calc(var(--dp)*160)] lg:w-[calc(var(--dp)*600)] lg:p-0">
        <PgdaHeading id="pgda-audience-title" text={a.heading} lines={a.lines} />
        <p data-pg-reveal="up" data-anim-hide className={cn(BODY, 'mt-5 lg:mt-[calc(var(--dp)*16)]')}>{a.body}</p>
      </div>

      <div className="mt-10 lg:absolute lg:left-[calc(var(--dp)*720)] lg:right-0 lg:top-[calc(var(--dp)*85)] lg:mt-0">
        <ul data-pg-reveal="stagger" data-anim-hide className="grid sm:grid-cols-2">
          {a.groups.slice(0, 2).map((g, i) => <AudienceItem key={i} group={g} />)}
        </ul>
        {third && (
          <ul data-pg-reveal="stagger" data-anim-hide className="mt-6 grid lg:mt-[calc(var(--dp)*36)]">
            <AudienceItem group={third} />
          </ul>
        )}
      </div>
    </section>
  );
}

function AudienceItem({ group }: { group: Content['audience']['groups'][number] }) {
  return (
    <li className="text-center">
      <h3 className="relative isolate flex min-h-[4rem] items-center justify-center px-6 font-display text-[1.1rem] font-bold italic uppercase leading-tight text-ink lg:h-[calc(var(--dp)*64)] lg:px-[calc(var(--dp)*20)] lg:text-[max(14px,calc(var(--dp)*17))]">
        <TornRect fill="#e2b80a" edge="md" />
        <span className="max-w-[16rem] lg:max-w-[calc(var(--dp)*220)]">{group.title}</span>
      </h3>
      <p className="mx-auto mt-4 max-w-[17rem] px-4 font-display text-[0.95rem] font-medium leading-snug text-[#333] lg:mt-[calc(var(--dp)*16)] lg:max-w-[calc(var(--dp)*230)] lg:text-[max(13px,calc(var(--dp)*15))]">{group.text}</p>
    </li>
  );
}

/* ================= ADMISSIONS (y 5430–5980) ================= */
function Admissions({ content: a, preview }: { content: Content['admissions']; preview: boolean }) {
  return (
    <section id="admissions" aria-labelledby="pgda-admissions-title" className="relative scroll-mt-20 pb-16 pt-10 lg:h-[max(calc(var(--dp)*574),480px)] lg:p-0">
      {/* One trigger for the column: its last lines sit too close to the page end to reach their own start line. */}
      <div data-pg-group className="about-frame lg:absolute lg:left-[clamp(20px,5.556vw,80px)] lg:top-[calc(var(--dp)*172)] lg:w-[calc(var(--dp)*580)] lg:p-0">
        <PgdaHeading id="pgda-admissions-title" text={a.heading} lines={a.lines} className="lg:text-[calc(var(--dp)*66)]! lg:leading-[1.27]! lg:tracking-[-0.04em]!" />
        <p data-pg-reveal="up" data-anim-hide className={cn(BODY, 'mt-5 lg:mt-[calc(var(--dp)*22)] lg:text-[max(15px,calc(var(--dp)*18))]!')}>{a.body}</p>
        <p data-pg-reveal="up" data-anim-hide className="mt-6 flex items-center gap-2 font-display text-[1rem] font-bold tracking-[0.05em] text-[#333] lg:mt-[calc(var(--dp)*20)]">
          {a.enquiryLabel}
          <span aria-hidden className="h-px min-w-0 flex-1 bg-ink/40 lg:w-[10.5rem] lg:flex-none" />
        </p>
        <div data-pg-reveal="up" data-anim-hide className="mt-4">
          <OffsetButton href={a.phone.href} className="h-10 px-8">{a.phone.label}</OffsetButton>
        </div>
      </div>

      <EnquiryForm content={a.form} phone={a.phone} preview={preview} />
    </section>
  );
}
