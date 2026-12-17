'use client';

import { useRef, type CSSProperties } from 'react';
import Image from 'next/image';
import { AboutHeading } from '@/components/sections/about/AboutHeading';
import { useHeadingReveal } from '@/components/sections/about/useHeadingReveal';
import { isDraftFile } from '@/lib/cms/media';
import { cn } from '@/lib/utils/cn';
import type { BenefitTone, MembershipBenefit, MembershipBenefitsSection } from '@/types/membership';
import { MEMBERSHIP_HIGHLIGHT } from './UnitedByCreativity';
import { useBenefitsAnimation } from './useMembershipAnimation';

/**
 * Text colours that sit on each bubble artwork, and the text inset that keeps
 * the copy inside the bubble's curves. Insets were measured from the PNG
 * alpha edges (padding % is of the card width): the title starts where the
 * bubble's left edge is at least ~6% in, and clears the tails (ink = tail
 * bottom-left, charcoal = tail top-right, so its copy starts lower).
 */
const TONES: Record<BenefitTone, { title: string; body: string; inset: string }> = {
  ink: { title: 'text-yellow', body: 'text-ivory', inset: 'pl-[11%] pr-[7%] pt-[17%]' },
  green: { title: 'text-ivory', body: 'text-ivory', inset: 'pl-[12%] pr-[8%] pt-[15%]' },
  yellow: { title: 'text-ink', body: 'text-ink', inset: 'pl-[12%] pr-[7%] pt-[17%]' },
  charcoal: { title: 'text-yellow', body: 'text-ivory', inset: 'pl-[12%] pr-[7%] pt-[34%]' },
};

/**
 * Interlocking 2 × 2 cluster from the design, in design px inside a 684 × 500
 * box: the right column sits higher, with a small paper-coloured separation
 * between the upper and lower pairs. Positions are percentages from 640px up,
 * so the cluster scales as one piece.
 */
const CLUSTER = { width: 684, height: 550 } as const;
const SLOTS = [
  { x: 0, y: 13 },
  { x: 342, y: 0 },
  { x: 0, y: 270 },
  { x: 347, y: 235 },
] as const;

/**
 * One benefit bubble. The card is a size container, so every text size is in
 * `cqw` of the card and the layout holds at any card width (phone to 1440).
 */
function BenefitCard({ benefit, index }: { benefit: MembershipBenefit; index: number }) {
  const tone = TONES[benefit.tone];
  const { width, height, src } = benefit.background;
  const slot = SLOTS[index % SLOTS.length];
  const pct = (value: number, of: number) => `${(value / of) * 100}%`;
  return (
    <li
      className="relative sm:absolute sm:left-(--slot-x) sm:top-(--slot-y) sm:w-(--slot-w)"
      style={
        {
          '--slot-x': pct(slot.x, CLUSTER.width),
          '--slot-y': pct(slot.y, CLUSTER.height),
          '--slot-w': pct(width, CLUSTER.width),
          // The first bubble's tail overlaps the top of the third, so it stays on top.
          zIndex: index === 0 ? 1 : undefined,
        } as CSSProperties
      }
    >
      <div data-benefit-card data-anim-hide className="w-full">
        <div
          data-tilt
          className="@container relative w-full bg-[length:100%_100%] bg-center bg-no-repeat transition-[filter] duration-300 [transform-style:preserve-3d] hover:drop-shadow-[0_14px_18px_rgb(0_0_0/0.2)]"
          style={{ backgroundImage: `url(${src})`, aspectRatio: `${width} / ${height}` }}
        >
          <div className={cn('absolute inset-0 flex flex-col [transform:translateZ(30px)]', tone.inset)}>
            <div className="flex items-start justify-between gap-[3cqw]">
              <h3 data-benefit-text className={cn('text-[max(15px,7.2cqw)] leading-[1.12]', tone.title)}>
                {benefit.number} - {benefit.title}
              </h3>
              <Image
                data-benefit-icon
                src={benefit.icon.src}
                alt={benefit.icon.alt}
                width={benefit.icon.width}
                height={benefit.icon.height}
                unoptimized={isDraftFile(benefit.icon.src)}
                className="-mt-[6cqw] h-auto w-[34cqw] shrink-0"
              />
            </div>
            <p
              data-benefit-text
              className={cn('mt-[4cqw] font-display text-[max(11.5px,4.5cqw)] font-medium capitalize leading-[1.35]', tone.body)}
            >
              {benefit.description}
            </p>
          </div>
        </div>
      </div>
    </li>
  );
}

/**
 * "WHY BECOME A MEMBER?" Headline and quote on the left, the four benefit
 * bubbles in their interlocking 2 × 2 cluster on the right (desktop). Below
 * 1024px the headline stacks above the cluster; below 640px the bubbles run in
 * a single column.
 */
export function WhyBecomeMember({ content }: { content: MembershipBenefitsSection }) {
  const ref = useRef<HTMLElement>(null);
  useHeadingReveal(ref);
  useBenefitsAnimation(ref);
  const titleId = `${content.sectionId}-title`;

  return (
    <section
      ref={ref}
      id={content.sectionId}
      data-anim-scope
      aria-labelledby={titleId}
      className="about-frame relative py-12 sm:py-16 lg:grid lg:grid-cols-[1fr_calc(var(--dp)*684)] lg:items-center lg:gap-[calc(var(--dp)*50)] lg:py-[calc(var(--dp)*60)]"
    >
      <Image
        data-benefit-dots
        data-anim-hide
        aria-hidden
        src={content.dots.src}
        alt=""
        width={content.dots.width}
        height={content.dots.height}
        className="pointer-events-none absolute left-3 top-2 h-auto w-14 lg:left-[calc(var(--dp)*22)] lg:top-[calc(var(--dp)*70)] lg:w-[calc(var(--dp)*82)]"
      />

      <div className="relative">
        <AboutHeading id={titleId} text={content.heading} lines={content.headingLines} shape={MEMBERSHIP_HIGHLIGHT} stackBelow="none" />
        <p
          data-benefit-quote
          data-anim-hide
          className="mt-5 max-w-[36rem] font-display text-[1.0625rem] font-medium leading-[1.35] text-[#333] lg:mt-[calc(var(--dp)*24)] lg:max-w-[calc(var(--dp)*560)] lg:text-[max(15px,calc(var(--dp)*19))]"
        >
          {content.quote}
        </p>
      </div>

      <ul
        className="mx-auto mt-10 grid max-w-[24rem] gap-4 sm:relative sm:block sm:aspect-(--cluster) sm:w-full sm:max-w-[42rem] lg:mt-0 lg:max-w-none"
        style={{ '--cluster': `${CLUSTER.width} / ${CLUSTER.height}` } as CSSProperties}
      >
        {content.benefits.map((benefit, i) => (
          <BenefitCard key={benefit.number} benefit={benefit} index={i} />
        ))}
      </ul>
    </section>
  );
}
