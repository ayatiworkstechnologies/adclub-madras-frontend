'use client';

import { forwardRef } from 'react';

interface MenuButtonProps {
  open: boolean;
  labels: { open: string; close: string };
  controls: string;
  onToggle: () => void;
}

/**
 * The dark "Menu" button from the design: ink fill, ivory label, parchment
 * frame with a hard offset. Label rolls to "Close" and the icon morphs to an X
 * (driven by the header's GSAP timeline via the data attributes).
 */
export const MenuButton = forwardRef<HTMLButtonElement, MenuButtonProps>(function MenuButton(
  { open, labels, controls, onToggle },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      aria-expanded={open}
      aria-controls={controls}
      aria-label={open ? 'Close menu' : 'Open menu'}
      onClick={onToggle}
      className="group relative flex h-9 items-center gap-3 border-2 border-parchment bg-ink pl-4 pr-4 font-display text-[15px] font-semibold leading-none text-ivory shadow-[-3px_3px_0_0_var(--parchment)] transition-shadow duration-300 hover:shadow-[-5px_5px_0_0_var(--parchment)] md:h-10 md:gap-[27px] md:pl-[17px] md:pr-[19px] md:text-base"
    >
      <span data-magnetic-inner className="flex items-center gap-3 md:gap-[27px]">
        {/* Label roll: both labels share one grid cell so the width never jumps. */}
        <span className="grid overflow-hidden" aria-hidden>
          <span data-menu-label="open" className="col-start-1 row-start-1 block">
            {labels.open}
          </span>
          <span
            data-menu-label="close"
            className="col-start-1 row-start-1 block"
            style={{ transform: 'translateY(110%)' }}
          >
            {labels.close}
          </span>
        </span>
        <span className="relative block h-[14px] w-5" aria-hidden>
          <span data-menu-line="top" className="absolute left-0 top-0 h-0.5 w-5 rounded-full bg-current" />
          <span data-menu-line="mid" className="absolute left-0 top-[6px] h-0.5 w-[13px] origin-left rounded-full bg-current transition-[width] duration-300 group-hover:w-5" />
          <span data-menu-line="bot" className="absolute left-0 top-3 h-0.5 w-5 rounded-full bg-current" />
        </span>
      </span>
    </button>
  );
});
