'use client';

import { useRef } from 'react';
import { ArrowCta } from '@/components/ui/ArrowCta';
import { AboutHeading } from '@/components/sections/about/AboutHeading';
import { useHeadingReveal } from '@/components/sections/about/useHeadingReveal';
import type { MembershipFeesSection, MembershipTier } from '@/types/membership';
import { MEMBERSHIP_HIGHLIGHT } from './UnitedByCreativity';
import { useFeesAnimation } from './useMembershipAnimation';

const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`;
const totalWithGst = (tier: MembershipTier) => Math.round((tier.fee * (100 + tier.gstRate)) / 100);

/** One fee ticket. The ticket is a size container, so its type scales with the card (`cqw`) at every breakpoint. */
function Ticket({ tier, ticket }: { tier: MembershipTier; ticket: MembershipFeesSection['ticket'] }) {
  const total = totalWithGst(tier);
  return (
    <li data-ticket data-anim-hide className="group">
      <div
        className="@container relative flex w-full flex-col items-center justify-center bg-[length:100%_100%] bg-center bg-no-repeat px-[12%] text-center transition-transform duration-500 ease-(--ease-out-expo) group-hover:-translate-y-2 group-hover:-rotate-1"
        style={{ backgroundImage: `url(${ticket.src})`, aspectRatio: `${ticket.width} / ${ticket.height}` }}
      >
        <h3 data-ticket-row className="whitespace-nowrap font-poster text-[max(15px,7.4cqw)] font-normal not-italic leading-none text-ivory">
          <span className="text-yellow">{tier.highlight}</span> {tier.label}
        </h3>
        <span aria-hidden data-ticket-line className="mt-[6cqw] block w-full border-t-[1.5px] border-dashed border-ivory/70" />
        <p data-ticket-row className="mt-[5cqw] font-display text-[max(13px,5.2cqw)] font-medium leading-none text-ivory">
          {rupees(tier.fee)} + {tier.gstRate}% GST
        </p>
        <p className="mt-[3.5cqw] font-display text-[max(19px,7.8cqw)] font-bold leading-none text-yellow">
          <span className="sr-only">Total payable: </span>
          <span data-count={total}>{rupees(total)}</span>
        </p>
      </div>
      {tier.eligibility && (
        <p className="mx-auto mt-3 max-w-[90%] whitespace-pre-line text-center font-display text-[0.95rem] font-medium leading-snug text-[#333] lg:mt-[calc(var(--dp)*14)] lg:text-[max(13px,calc(var(--dp)*15))]">
          {tier.eligibility}
        </p>
      )}
    </li>
  );
}

/**
 * "ANNUAL MEMBERSHIP FEES." Centred headline, the fee period, three ticket
 * cards (one column on phones, three from 768px) and the Join Now button.
 */
export function MembershipFees({ content }: { content: MembershipFeesSection }) {
  const ref = useRef<HTMLElement>(null);
  useHeadingReveal(ref);
  useFeesAnimation(ref);
  const titleId = `${content.sectionId}-title`;

  return (
    <section
      ref={ref}
      id={content.sectionId}
      data-anim-scope
      aria-labelledby={titleId}
      className="about-frame relative pb-16 pt-12 sm:pb-20 lg:pb-[calc(var(--dp)*110)] lg:pt-[calc(var(--dp)*80)]"
    >
      <div className="text-center">
        <AboutHeading
          id={titleId}
          text={content.heading}
          lines={content.headingLines}
          shape={MEMBERSHIP_HIGHLIGHT}
          className="text-center max-sm:[&>span]:whitespace-normal"
          outlineClassName="max-lg:mx-auto"
        />
        <p data-fees-period data-anim-hide className="mt-2 font-display text-base font-medium uppercase tracking-[0.02em] text-[#333] lg:text-[max(13px,calc(var(--dp)*15))]">
          {content.period}
        </p>
      </div>

      <ul className="mx-auto mt-9 grid max-w-[26rem] gap-6 md:max-w-none md:grid-cols-3 md:gap-5 lg:mt-[calc(var(--dp)*48)] lg:max-w-[calc(var(--dp)*1250)] lg:gap-[calc(var(--dp)*44)]">
        {content.tiers.map((tier) => (
          <Ticket key={tier.id} tier={tier} ticket={content.ticket} />
        ))}
      </ul>

      <div data-fees-cta data-anim-hide className="mt-10 flex justify-center lg:mt-[calc(var(--dp)*46)]">
        <ArrowCta cta={content.cta} frame="offset" press />
      </div>
    </section>
  );
}
