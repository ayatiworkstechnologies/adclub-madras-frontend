'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { dp, fs } from './design-units';

export interface TermOption {
  id: string;
  label: string;
}

/**
 * Black term picker on its yellow offset frame (142 × 52 at 1440), with a
 * styled list instead of the browser's native popup: ink panel, yellow
 * highlight, thin yellow scrollbar. Follows the WAI-ARIA "select-only
 * combobox" pattern: ↑/↓/Home/End move, Enter/Space pick, Esc/Tab close,
 * typing a digit jumps to the first matching year.
 */
export function TermSelect({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: TermOption[];
  value: string;
  onChange: (id: string) => void;
  /** Accessible name, e.g. "Committee term". */
  label: string;
  className?: string;
}) {
  const uid = useId();
  const listId = `${uid}-list`;
  const optionId = (i: number) => `${uid}-opt-${i}`;
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const selectedIndex = Math.max(0, options.findIndex((o) => o.id === value));
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(selectedIndex);

  const openList = (at = selectedIndex) => {
    setActive(at);
    setOpen(true);
  };
  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) buttonRef.current?.focus();
  };
  const choose = (i: number) => {
    const option = options[i];
    if (option && option.id !== value) onChange(option.id);
    close();
  };

  // Close on outside press.
  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  // Keep the highlighted option in view inside the list (never scrolls the page).
  useEffect(() => {
    if (!open) return;
    const list = listRef.current;
    const item = list?.children[active] as HTMLElement | undefined;
    if (!list || !item) return;
    const top = item.offsetTop;
    const bottom = top + item.offsetHeight;
    if (top < list.scrollTop) list.scrollTop = top;
    else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight;
  }, [open, active]);

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const last = options.length - 1;
    const move = (i: number) => {
      event.preventDefault();
      if (!open) openList(Math.min(last, Math.max(0, i)));
      else setActive(Math.min(last, Math.max(0, i)));
    };
    switch (event.key) {
      case 'ArrowDown': return move(open ? active + 1 : selectedIndex);
      case 'ArrowUp': return move(open ? active - 1 : selectedIndex);
      case 'Home': return move(0);
      case 'End': return move(last);
      case 'PageDown': return move(active + 5);
      case 'PageUp': return move(active - 5);
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (open) choose(active);
        else openList();
        return;
      case 'Escape':
        if (open) { event.preventDefault(); close(); }
        return;
      case 'Tab':
        if (open) close(false);
        return;
      default:
        if (/^\d$/.test(event.key)) {
          const from = open ? active + 1 : selectedIndex + 1;
          const order = [...options.keys()].map((k) => (k + from) % options.length);
          const hit = order.find((i) => options[i].label.replace(/\D/g, '').includes(event.key));
          if (hit !== undefined) move(hit);
        }
    }
  };

  return (
    <div
      ref={rootRef}
      data-heading-extra
      data-anim-hide
      className={cn('relative z-30 shrink-0', className)}
      style={{ width: `max(132px, ${dp(142)})`, height: `max(46px, ${dp(52)})` }}
    >
      <span aria-hidden className="absolute bg-[#ffd400]" style={{ top: dp(-2.2), right: dp(-3), bottom: dp(-5.3), left: dp(-6) }} />
      <button
        ref={buttonRef}
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? optionId(active) : undefined}
        onClick={() => (open ? close() : openList())}
        onKeyDown={onKeyDown}
        className="relative flex size-full cursor-pointer items-center justify-between bg-ink font-display font-semibold italic leading-none text-white outline-none focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-yellow"
        style={{ fontSize: fs(18, 16), paddingLeft: `max(12px, ${dp(14.2)})`, paddingRight: `max(12px, ${dp(14)})` }}
      >
        <span>{options[selectedIndex]?.label}</span>
        <ChevronDown aria-hidden size={24} strokeWidth={2} absoluteStrokeWidth className={cn('shrink-0 transition-transform duration-300', open && 'rotate-180')} />
      </button>

      <ul
        ref={listRef}
        id={listId}
        role="listbox"
        aria-label={label}
        tabIndex={-1}
        data-lenis-prevent
        hidden={!open}
        className="term-scroll absolute right-[calc(var(--dp)*-3)] top-[calc(100%+10px)] max-h-[min(19rem,60vh)] w-[max(11rem,calc(var(--dp)*176))] overflow-y-auto overscroll-contain border border-white/10 bg-ink py-1.5 shadow-[0_18px_40px_-12px_rgb(0_0_0/0.55)] motion-safe:animate-[term-pop_.18s_ease-out]"
      >
        {options.map((option, i) => {
          const selected = i === selectedIndex;
          const highlighted = i === active;
          return (
            <li
              key={option.id}
              id={optionId(i)}
              role="option"
              aria-selected={selected}
              onPointerEnter={() => setActive(i)}
              onClick={() => choose(i)}
              className={cn(
                'mx-1.5 flex cursor-pointer items-center justify-between gap-3 px-3 py-2.5 font-display text-[1.0625rem] font-medium leading-none transition-colors duration-150',
                highlighted ? 'bg-yellow text-ink' : selected ? 'text-yellow' : 'text-white/85',
              )}
            >
              <span>{option.label}</span>
              {selected && <Check aria-hidden size={16} strokeWidth={2.5} />}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
