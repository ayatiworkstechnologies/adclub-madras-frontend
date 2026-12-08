import type { PhoneContact } from '@/types/about';
import { PHONE_FRAME, PHONE_ICON } from './legacy-artwork';

const { bleed } = PHONE_FRAME;

/**
 * Charcoal telephone button in its hand-drawn yellow frame (the design's
 * Secretariat buttons). Hover: the fill warms to brand green and the handset
 * rings (small tilt). Press: the button sinks into its frame.
 */
export function PhoneButton({ phone }: { phone: PhoneContact }) {
  return (
    <span className="relative isolate inline-flex">
      <svg
        aria-hidden
        focusable="false"
        viewBox={PHONE_FRAME.viewBox}
        preserveAspectRatio="none"
        className="pointer-events-none absolute -z-10 overflow-visible"
        style={{
          left: -bleed.left,
          top: -bleed.top,
          width: `calc(100% + ${bleed.left + bleed.right}px)`,
          height: `calc(100% + ${bleed.top + bleed.bottom}px)`,
        }}
      >
        <path d={PHONE_FRAME.d} fill="var(--yellow)" />
      </svg>
      <a
        href={`tel:${phone.dial}`}
        aria-label={`Call ${phone.label}`}
        className="group/phone relative inline-flex h-11 items-center gap-3.5 bg-ink pl-2.5 pr-2.5 font-display text-lg font-semibold italic leading-none tracking-[-0.01em] text-ivory transition-[background-color,translate] duration-300 ease-(--ease-out-expo) hover:bg-green focus-visible:bg-green active:translate-x-[-1px] active:translate-y-[2px] active:duration-100"
      >
        <svg
          aria-hidden
          focusable="false"
          viewBox="0 0 24 24"
          className="size-6 shrink-0 origin-[30%_70%] transition-transform duration-300 ease-(--ease-out-expo) group-hover/phone:-rotate-12 group-hover/phone:translate-x-0.5 group-focus-visible/phone:-rotate-12"
        >
          <path d={PHONE_ICON} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span>{phone.label}</span>
      </a>
    </span>
  );
}
