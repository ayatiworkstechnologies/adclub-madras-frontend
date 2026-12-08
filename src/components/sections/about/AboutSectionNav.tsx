'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { useLenis } from '@/components/animations/SmoothScroll';
import { EASE, MEDIA, gsap, useGSAP } from '@/components/animations/gsap';
import { cn } from '@/lib/utils/cn';
import type { AboutNavItem } from '@/types/about';

/** Breathing room between the sticky nav and a section's top edge after a jump. */
const JUMP_GAP = 16;

const headerHeight = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 0;

/**
 * Six thin-bordered buttons that jump to the About Us sections.
 *
 * Sticks under the site header (and slides up with it when the header hides on
 * scroll-down). Transparent while it sits in place on the paper; once stuck it
 * gets its own paper strip and an ink keyline so it never floats over copy.
 * The active button fills yellow from the left; only one is active at a time,
 * tracked with an IntersectionObserver over the sections that exist on the page.
 * Below 1024px the row scrolls horizontally and keeps the active button in view.
 */
export function AboutSectionNav({ items }: { items: AboutNavItem[] }) {
  const lenis = useLenis();
  const rootRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(items[0]?.sectionId ?? '');
  const [stuck, setStuck] = useState(false);
  /** While a click-scroll is in flight the observer must not fight the chosen item. */
  const lockRef = useRef(false);

  /* ---- Entrance: short stagger, once ---- */
  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;
      const mm = gsap.matchMedia();
      mm.add(MEDIA.motion, () => {
        gsap.set('[data-about-nav-item]', { y: 12, autoAlpha: 0 });
        root.classList.add('is-anim-ready');
        gsap.to('[data-about-nav-item]', { y: 0, autoAlpha: 1, duration: 0.6, stagger: 0.06, ease: EASE.outSoft, delay: 0.15 });
      });
      mm.add(MEDIA.reduce, () => root.classList.add('is-anim-ready'));
      return () => mm.revert();
    },
    { scope: rootRef },
  );

  /* ---- Stuck state: a sentinel just above the nav leaves the viewport ---- */
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const io = new IntersectionObserver(
      ([entry]) => setStuck(!entry.isIntersecting && entry.boundingClientRect.top < headerHeight() + 1),
      { rootMargin: `-${Math.round(headerHeight())}px 0px 0px 0px` },
    );
    io.observe(sentinel);
    return () => io.disconnect();
  }, []);

  /* ---- Active section: the one crossing a band just under the nav ---- */
  useEffect(() => {
    const sections = items
      .map((item) => document.getElementById(item.sectionId))
      .filter((el): el is HTMLElement => el !== null);
    if (!sections.length) return;
    const visible = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => visible.set(e.target.id, e.isIntersecting));
        if (lockRef.current) return;
        // First section (in page order) inside the band wins.
        const current = sections.find((s) => visible.get(s.id));
        if (current) setActive(current.id);
      },
      { rootMargin: '-30% 0px -60% 0px' },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [items]);

  /* ---- Keep the active button visible in the horizontal row (never scrolls the page) ---- */
  useEffect(() => {
    const list = listRef.current;
    const btn = list?.querySelector<HTMLElement>(`[data-section="${active}"]`);
    if (!list || !btn || list.scrollWidth <= list.clientWidth) return;
    const target = btn.offsetLeft - (list.clientWidth - btn.offsetWidth) / 2;
    const reduce = window.matchMedia(MEDIA.reduce).matches;
    list.scrollTo({ left: Math.max(0, target), behavior: reduce ? 'auto' : 'smooth' });
  }, [active]);

  const onClick = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    const target = document.getElementById(id);
    event.preventDefault();
    // Lenis' own anchor handling (window listener) would start a second, offset-less scroll.
    event.stopPropagation();
    if (!target) return;

    setActive(id);
    lockRef.current = true;
    // Where the section starts in the document. A sticky section (Remarkable Journey on desktop)
    // reports its stuck position, so measure the track it sticks inside instead.
    const anchor = getComputedStyle(target).position === 'sticky' && target.parentElement ? target.parentElement : target;
    // Scrolling down hides the header, so only the nav stays on top; scrolling up brings the header back.
    const goingDown = anchor.getBoundingClientRect().top > 0;
    const destination = () => {
      const top = anchor.getBoundingClientRect().top + window.scrollY;
      const cover = (rootRef.current?.offsetHeight ?? 0) + JUMP_GAP + (goingDown ? 0 : headerHeight());
      return Math.max(0, Math.round(top - cover));
    };
    const release = () => {
      lockRef.current = false;
    };
    // Lazy images and fonts can still move things while we travel: land, re-measure, settle.
    const settle = () => {
      const fix = destination();
      if (Math.abs(fix - window.scrollY) > 2) {
        if (lenis) lenis.scrollTo(fix, { immediate: true, force: true });
        else window.scrollTo({ top: fix, behavior: 'auto' });
      }
      requestAnimationFrame(release);
    };

    const reduce = window.matchMedia(MEDIA.reduce).matches;
    if (lenis && !reduce) {
      lenis.scrollTo(destination(), { duration: 1.1, force: true, onComplete: settle });
    } else {
      window.scrollTo({ top: destination(), behavior: 'auto' });
      requestAnimationFrame(settle);
    }
    history.replaceState(null, '', `#${id}`);
    // Move focus for keyboard and screen reader users without a second jump.
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  };

  return (
    <>
      {/* Paper above the nav (41 + 12 = the design's 53px); its last pixel is the stuck sentinel. */}
      <div aria-hidden className="relative h-3 lg:h-[calc(var(--dp)*41)]">
        <div ref={sentinelRef} className="absolute inset-x-0 bottom-0 h-px" />
      </div>
      <nav
        ref={rootRef}
        aria-label="About Us sections"
        data-anim-scope
        data-stuck={stuck || undefined}
        className={cn(
          'sticky top-(--header-h) z-40 py-3 transition-[translate,box-shadow] duration-500 ease-(--ease-out-expo)',
          // Follow the header when it slides away on scroll-down.
          '[html[data-header-hidden]_&]:-translate-y-(--header-h)',
          'data-stuck:bg-[url(/textures/paper-cream.webp)] data-stuck:bg-cover data-stuck:bg-center data-stuck:shadow-[0_1px_0_0_var(--ink)]',
        )}
      >
        <ul
          ref={listRef}
          className="about-frame flex scroll-px-[clamp(20px,5.556vw,80px)] snap-x snap-proximity gap-3 overflow-x-auto [scrollbar-width:none] sm:gap-4 lg:justify-between lg:gap-0 lg:overflow-visible [&::-webkit-scrollbar]:hidden"
        >
          {items.map((item) => {
            const isActive = item.sectionId === active;
            return (
              <li key={item.sectionId} data-about-nav-item data-anim-hide className="shrink-0 snap-start">
                <a
                  href={`#${item.sectionId}`}
                  data-section={item.sectionId}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={(e) => onClick(e, item.sectionId)}
                  className="group/item relative isolate flex h-10 items-center whitespace-nowrap border border-ink px-[0.65rem] font-display text-[1.0625rem] font-semibold lg:text-[max(15px,calc(var(--dp)*17.65))] uppercase leading-none tracking-[0.005em] text-ink"
                >
                  {/* Hover wash */}
                  <span
                    aria-hidden
                    className="absolute inset-0 -z-20 bg-yellow/25 opacity-0 transition-opacity duration-200 group-hover/item:opacity-100"
                  />
                  {/* Active fill */}
                  <span
                    aria-hidden
                    className={cn(
                      'absolute inset-0 -z-10 origin-left bg-yellow transition-transform duration-300 ease-(--ease-out-expo)',
                      isActive ? 'scale-x-100' : 'scale-x-0',
                    )}
                  />
                  {item.label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
