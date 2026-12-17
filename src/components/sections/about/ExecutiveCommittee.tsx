'use client';

import { useRef, useState, type ReactNode } from 'react';
import type { HighlightShape } from '@/components/brand/OutlineHighlightWord';
import { MEDIA, gsap, useGSAP } from '@/components/animations/gsap';
import type { CommitteeMember, CommitteeYear, ExecutiveCommitteeSection } from '@/types/about';
import { AboutHeading } from './AboutHeading';
import { dp, fs } from './design-units';
import { CREATIVE_HIGHLIGHT } from './legacy-artwork';
import { TermSelect } from './TermSelect';
import { useHeadingReveal } from './useHeadingReveal';

/** Yellow block behind "EE" (artboard 931–1039 × 1280–1417), anchored to the 96px word. */
const COMMITTEE_SHAPE: HighlightShape = { ...CREATIVE_HIGHLIGHT, right: -0.19, top: -0.32 };

const two = (n: number) => String(n).padStart(2, '0');
const termLabel = (id: string) => id.replace('-', ' - ');

/**
 * Executive Committee (artboard 1440 × 1241): paper header with the centred
 * headline, sub-copy and the term select, then the grained green panel listing
 * the chosen term's office bearers, members, ex officio, co-opted members and
 * advisors. Empty groups are skipped and the running numbers close up.
 */
export function ExecutiveCommittee({ content }: { content: ExecutiveCommitteeSection }) {
  const root = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const titleId = `${content.sectionId}-title`;
  const [yearId, setYearId] = useState(() => content.defaultYearId);
  const term = content.years.find((y) => y.id === yearId) ?? content.years.at(0);


  useHeadingReveal(root);

  // Soft cross-fade of the roster when the term changes (not on first paint).
  const firstRender = useRef(true);
  useGSAP(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    const mm = gsap.matchMedia();
    mm.add(MEDIA.motion, () => { gsap.fromTo('[data-committee-roster]', { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power2.out' }); });
    return () => mm.revert();
  }, { scope: panel, dependencies: [yearId] });

  return (
    <section ref={root} id={content.sectionId} data-anim-scope aria-labelledby={titleId} className="scroll-mt-32 overflow-x-clip outline-none lg:pb-[calc(var(--dp)*51)]">
      {/* Paper header: 246 tall at 1440 */}
      <div className="about-frame relative flex flex-col items-center gap-3 pb-8 pt-8 sm:gap-4 sm:pb-12 sm:pt-12 lg:block lg:h-[calc(var(--dp)*246)] lg:p-0">
        <AboutHeading
          id={titleId}
          text={content.heading}
          lines={content.headingLines}
          shape={COMMITTEE_SHAPE}
          stackBelow="md"
          className="text-center max-md:[&>span]:flex max-md:[&>span]:flex-col max-md:[&>span]:items-center lg:absolute lg:left-[calc(50%-var(--dp)*9)] lg:top-[calc(var(--dp)*81)] lg:-translate-x-1/2"
        />
        <p
          data-heading-extra
          data-anim-hide
          className="text-center font-display font-normal leading-none text-[#333] lg:absolute lg:left-[calc(50%-var(--dp)*16)] lg:top-[calc(var(--dp)*187)] lg:-translate-x-1/2 lg:whitespace-nowrap"
          style={{ fontSize: fs(20, 17) }}
        >
          {content.subheading}
        </p>
        {term && (
        <TermSelect
          label="Committee term"
          options={content.years.map((y) => ({ id: y.id, label: termLabel(y.term) }))}
          value={term.id}
          onChange={setYearId}
          className="mt-2 lg:absolute lg:right-[calc(clamp(20px,5.556vw,80px)-var(--dp)*15)] lg:top-[calc(var(--dp)*157)] lg:mt-0"
        />
        )}
      </div>

      {/* Green roster panel */}
      {/* Figma: #168961 under a 25% black grain, which renders as the brand green. */}
      <div ref={panel} className="bg-green">
        <div data-committee-roster className="about-frame pb-8 pt-6 text-ivory sm:pb-12 sm:pt-8 lg:pb-[calc(var(--dp)*27)] lg:pt-[calc(var(--dp)*30)]">
          {term ? <Roster term={term} /> : <NoMembers>The committee list is not available at the moment.</NoMembers>}
        </div>
      </div>
    </section>
  );
}

function Roster({ term }: { term: CommitteeYear }) {
  const [lead, ...bearers] = term.officeBearers;
  const groups: { key: string; render: (n: string) => ReactNode }[] = [];

  if (term.officeBearers.length) {
    groups.push({
      key: 'bearers',
      render: (n) => (
        <Group number={n} title={`Executive Committee Members ${term.term}`}>
          <div className="bg-yellow text-ink" style={{ padding: `${fs(11, 11)} ${fs(30.8, 16)} ${fs(13, 13)}`, minHeight: dp(75) }}>
            <p className="font-display font-medium uppercase leading-none" style={{ fontSize: fs(15, 13) }}>{lead.role}</p>
            <p className="font-display font-bold leading-none tracking-[0.028em]" style={{ fontSize: fs(25, 20), marginTop: fs(11, 8) }}>{lead.name}</p>
            {lead.detail && <Detail className="text-ink/70">{lead.detail}</Detail>}
          </div>
          {bearers.length > 0 && (
            <ul className="grid gap-[max(12px,calc(var(--dp)*20))] md:grid-cols-2" style={{ marginTop: fs(32, 12) }}>
              {bearers.map((bearer, i) => (
                <li key={i} className="bg-ivory text-ink" style={{ padding: `${fs(5, 5)} ${fs(14, 14)} ${fs(9, 9)}`, minHeight: dp(61) }}>
                  <p className="font-display font-medium uppercase leading-none text-[#168961]" style={{ fontSize: fs(18, 15) }}>{bearer.role}</p>
                  <p className="font-display font-bold leading-none tracking-[0.04em]" style={{ fontSize: fs(16, 14), marginTop: fs(13, 8) }}>{bearer.name}</p>
                  {bearer.detail && <Detail className="text-ink/65">{bearer.detail}</Detail>}
                </li>
              ))}
            </ul>
          )}
        </Group>
      ),
    });
  }
  if (term.members.length) groups.push({ key: 'members', render: (n) => <Group number={n} title="Executive Committee Members"><MemberGrid members={term.members} /></Group> });
  if (term.exOfficio.length) {
    groups.push({
      key: 'ex-officio',
      render: (n) => (
        <div className="bg-yellow text-ink" style={{ padding: `${fs(12, 12)} ${fs(20, 16)} ${fs(13, 13)} ${fs(20.6, 16)}`, minHeight: dp(76) }}>
          <GroupLabel number={n} title="Ex Officio" tone="ink" />
          <ul className="flex flex-wrap gap-x-10 gap-y-2" style={{ marginTop: fs(14, 10) }}>
            {term.exOfficio.map((member, i) => (
              <li key={i}>
                <p className="font-display font-bold leading-none tracking-[0.028em]" style={{ fontSize: fs(25, 20) }}>{member.name}</p>
                {member.detail && <Detail className="text-ink/70">{member.detail}</Detail>}
              </li>
            ))}
          </ul>
        </div>
      ),
    });
  }
  if (term.coOpted.length) groups.push({ key: 'co-opted', render: (n) => <Group number={n} title="Co-opted Members"><MemberGrid members={term.coOpted} /></Group> });
  if (term.advisors.length) groups.push({ key: 'advisors', render: (n) => <Group number={n} title="Advisors"><MemberGrid members={term.advisors} /></Group> });

  if (groups.length === 0) return <NoMembers>No committee members are listed for this term.</NoMembers>;

  return (
    <div className="flex flex-col gap-[max(28px,calc(var(--dp)*40))]">
      {groups.map((group, index) => <div key={group.key}>{group.render(two(index + 1))}</div>)}
    </div>
  );
}

function NoMembers({ children }: { children: string }) {
  return (
    <p className="text-center font-display font-medium leading-tight" style={{ fontSize: fs(20, 17), paddingBlock: fs(40, 24) }}>
      {children}
    </p>
  );
}

function Group({ number, title, children }: { number: string; title: string; children: ReactNode }) {
  return (
    <section aria-label={title}>
      <GroupLabel number={number} title={title} tone="ivory" />
      <div style={{ marginTop: `max(20px, ${dp(33.5)})` }}>{children}</div>
    </section>
  );
}

function GroupLabel({ number, title, tone }: { number: string; title: string; tone: 'ivory' | 'ink' }) {
  return (
    <h3 className={`flex items-center gap-[max(8px,calc(var(--dp)*11.4))] font-display font-medium not-italic uppercase leading-none tracking-normal ${tone === 'ink' ? 'text-ink' : 'text-ivory'}`} style={{ fontSize: fs(16, 13) }}>
      <span className="shrink-0">{number} / {title}</span>
      <span aria-hidden className={`h-px flex-1 ${tone === 'ink' ? 'bg-ink' : 'bg-ivory'}`} />
    </h3>
  );
}

function MemberGrid({ members }: { members: CommitteeMember[] }) {
  return (
    <ol className="grid gap-x-[max(24px,calc(var(--dp)*76))] gap-y-0 min-[480px]:grid-cols-2 min-[480px]:gap-y-[max(16px,calc(var(--dp)*32))] md:grid-cols-3 lg:grid-cols-4">
      {members.map((member, index) => (
        <li key={`${member.name}-${index}`} className="border-b border-ivory/30" style={{ paddingTop: fs(10, 8), paddingBottom: fs(11, 10), minHeight: dp(39) }}>
          <p className="flex items-baseline gap-[0.35em] font-display font-medium leading-none" style={{ fontSize: fs(18, 16) }}>
            <span className="text-yellow tabular-nums">{two(index + 1)}</span>
            <span>{member.name}</span>
          </p>
          {member.detail && <Detail className="text-ivory/70">{member.detail}</Detail>}
        </li>
      ))}
    </ol>
  );
}

function Detail({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={`mt-1.5 font-display font-normal leading-snug ${className ?? ''}`} style={{ fontSize: fs(14, 13) }}>{children}</p>;
}
