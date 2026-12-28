'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Logo } from '@/components/brand/Logo';
import { isDraftFile } from '@/lib/cms/media';
import { Magnetic } from '@/components/animations/Magnetic';
import { useLenis } from '@/components/animations/SmoothScroll';
import { EASE, MEDIA, gsap, ScrollTrigger, useGSAP } from '@/components/animations/gsap';
import type { HeaderContent } from '@/types/homepage';
import { MenuButton } from './MenuButton';
import { MenuOverlay } from './MenuOverlay';

const MENU_ID = 'site-menu';
const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Page regions made inert while the menu dialog is open. */
const outsideRegions = () =>
  Array.from(document.querySelectorAll<HTMLElement>('body > *, #main, footer')).filter(
    (el) => el.id === 'main' || el.tagName === 'FOOTER' || el.hasAttribute('data-skip-link'),
  );

export function Header({ content }: { content: HeaderContent }) {
  const lenis = useLenis();
  const [open, setOpen] = useState(false);
  // Marks the current page in the menu. Read when the menu opens, not with `usePathname()`: that
  // hook here makes Next.js fail to render event and album pages again after a publish.
  const [pathname, setPathname] = useState('');

  const headerRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const menuTl = useRef<gsap.core.Timeline | null>(null);
  const openRef = useRef(open);

  const close = useCallback(() => setOpen(false), []);
  const toggle = useCallback(() => {
    setPathname(window.location.pathname);
    setOpen((v) => !v);
  }, []);

  /* ------------------------------------------------------------------ */
  /* Entrance, scroll-aware bar and the menu timeline                    */
  /* ------------------------------------------------------------------ */
  useGSAP(
    () => {
      const header = headerRef.current;
      const bar = barRef.current;
      const overlay = overlayRef.current;
      const btn = menuBtnRef.current;
      if (!header || !bar || !overlay || !btn) return;

      const q = gsap.utils.selector(header);
      const mm = gsap.matchMedia();

      // Initial state of the label roll (both motion modes).
      gsap.set(q('[data-menu-label="close"]'), { yPercent: 110, y: 0 });

      mm.add(MEDIA.motion, () => {
        // Entrance
        const mark = q('[data-logo-mark]');
        const word = q('[data-logo-word], [data-logo-since]');
        const ctas = q('[data-header-cta]');
        gsap.set(mark, { transformOrigin: '50% 100%', transformBox: 'fill-box' });
        const intro = gsap.timeline({ defaults: { ease: EASE.out }, delay: 0.1 });
        intro.from(mark, { yPercent: -60, rotate: -24, autoAlpha: 0, duration: 1.2 });
        // An uploaded logo has no separate lettering.
        if (word.length) intro.from(word, { yPercent: 40, autoAlpha: 0, duration: 0.9, stagger: 0.08 }, 0.15);
        intro.from(ctas, { y: -24, autoAlpha: 0, duration: 0.9, stagger: 0.1 }, 0.25);
        header.classList.add('is-anim-ready');

        // Scroll-aware: hide while reading down, reveal on any scroll up.
        const showBar = () => gsap.to(bar, { yPercent: 0, duration: 0.6, ease: EASE.out, overwrite: 'auto' });
        const hideBar = () => gsap.to(bar, { yPercent: -104, duration: 0.5, ease: EASE.in, overwrite: 'auto' });
        let hidden = false;
        const st = ScrollTrigger.create({
          start: 0,
          end: 'max',
          onUpdate: (self) => {
            const y = self.scroll();
            bar.toggleAttribute('data-scrolled', y > 8);
            if (openRef.current) return;
            const shouldHide = self.direction === 1 && y > 240;
            if (shouldHide !== hidden) {
              hidden = shouldHide;
              // Lets page-level sticky bars (e.g. the About Us section nav) follow the header.
              document.documentElement.toggleAttribute('data-header-hidden', hidden);
              if (hidden) hideBar();
              else showBar();
            }
          },
        });
        const onFocusIn = () => {
          hidden = false;
          document.documentElement.removeAttribute('data-header-hidden');
          showBar();
        };
        header.addEventListener('focusin', onFocusIn);

        return () => {
          st.kill();
          header.removeEventListener('focusin', onFocusIn);
          document.documentElement.removeAttribute('data-header-hidden');
        };
      });

      mm.add(MEDIA.reduce, () => {
        header.classList.add('is-anim-ready');
      });

      // Menu open/close timeline. Origin of the circular reveal = Menu button centre.
      const origin = () => {
        const r = btn.getBoundingClientRect();
        return `${Math.round(r.left + r.width / 2)}px ${Math.round(r.top + r.height / 2)}px`;
      };
      const yellow = overlay.querySelector('[data-menu-layer="yellow"]');
      const green = overlay.querySelector('[data-menu-layer="green"]');
      const links = overlay.querySelectorAll('[data-menu-link]');
      const meta = overlay.querySelectorAll('[data-menu-meta]');
      const reduce = window.matchMedia(MEDIA.reduce).matches;

      const tl = gsap.timeline({ paused: true, defaults: { ease: EASE.inOut } });
      tl.set(overlay, { visibility: 'visible' })
        // Icon morph + label roll (explicit fromTo so invalidate() before replay is safe)
        .fromTo(q('[data-menu-line="top"]'), { y: 0, rotate: 0 }, { y: 6, rotate: 45, duration: 0.45 }, 0)
        .fromTo(q('[data-menu-line="bot"]'), { y: 0, rotate: 0 }, { y: -6, rotate: -45, duration: 0.45 }, 0)
        .fromTo(q('[data-menu-line="mid"]'), { scaleX: 1 }, { scaleX: 0, duration: 0.3 }, 0)
        .fromTo(q('[data-menu-label="open"]'), { yPercent: 0 }, { yPercent: -110, duration: 0.45 }, 0)
        .fromTo(q('[data-menu-label="close"]'), { yPercent: 110 }, { yPercent: 0, duration: 0.45 }, 0);

      if (reduce) {
        tl.fromTo([yellow, green], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, 0);
      } else {
        tl.fromTo(
          yellow,
          { clipPath: () => `circle(0% at ${origin()})` },
          { clipPath: () => `circle(150% at ${origin()})`, duration: 0.85 },
          0,
        )
          .fromTo(
            green,
            { clipPath: () => `circle(0% at ${origin()})` },
            { clipPath: () => `circle(150% at ${origin()})`, duration: 0.85 },
            0.12,
          )
          .fromTo(
            links,
            { yPercent: 110, rotate: 4 },
            { yPercent: 0, rotate: 0, duration: 0.9, stagger: 0.045, ease: EASE.out },
            0.42,
          )
          .fromTo(
            meta,
            { y: 32, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.07, ease: EASE.out },
            0.55,
          );
      }
      menuTl.current = tl;

      return () => mm.revert();
    },
    { scope: headerRef },
  );

  /* ------------------------------------------------------------------ */
  /* Open / close side effects: timeline, scroll lock, inert, focus      */
  /* ------------------------------------------------------------------ */
  useEffect(() => {
    openRef.current = open;
    const tl = menuTl.current;
    const bar = barRef.current;
    const regions = outsideRegions();

    if (open) {
      if (tl && tl.progress() === 0) tl.invalidate();
      tl?.timeScale(1).play();
      if (bar) gsap.to(bar, { yPercent: 0, duration: 0.4, overwrite: 'auto' });
      lenis?.stop();
      document.documentElement.style.overflow = 'hidden';
      regions.forEach((el) => el.setAttribute('inert', ''));
      const first = overlayRef.current?.querySelector<HTMLElement>('[data-menu-link]');
      const t = window.setTimeout(() => first?.focus({ preventScroll: true }), 350);
      return () => window.clearTimeout(t);
    }

    tl?.timeScale(1.6).reverse();
    lenis?.start();
    document.documentElement.style.overflow = '';
    regions.forEach((el) => el.removeAttribute('inert'));
    if (overlayRef.current?.contains(document.activeElement)) menuBtnRef.current?.focus({ preventScroll: true });
    return undefined;
  }, [open, lenis]);

  // Escape to close + focus trap (menu button <-> overlay links).
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
        menuBtnRef.current?.focus({ preventScroll: true });
        return;
      }
      if (e.key !== 'Tab' || !overlayRef.current || !menuBtnRef.current) return;
      const items = [menuBtnRef.current, ...overlayRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
      const idx = items.indexOf(document.activeElement as HTMLElement);
      const next = e.shiftKey ? (idx <= 0 ? items.length - 1 : idx - 1) : idx === items.length - 1 ? 0 : idx + 1;
      e.preventDefault();
      items[next]?.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  // Never leave the page locked if the header unmounts mid-open.
  useEffect(
    () => () => {
      document.documentElement.style.overflow = '';
      outsideRegions().forEach((el) => el.removeAttribute('inert'));
    },
    [],
  );

  // While the bar is slid away the header box stays in place: `data-header-hidden` turns off its
  // pointer events so taps reach what is underneath (e.g. the sticky About Us section nav).
  return (
    <header ref={headerRef} data-anim-scope className="sticky top-0 z-50 h-(--header-h) [html[data-header-hidden]_&]:pointer-events-none">
      <div
        ref={barRef}
        className="relative z-20 h-full bg-yellow transition-[box-shadow] duration-300 data-scrolled:shadow-[0_2px_0_0_var(--ink)]"
      >
        <div className="container-frame flex h-full items-center justify-between">
          <Link
            href={content.logo.href}
            aria-label={content.logo.title}
            onClick={close}
            data-anim-hide
            className="group/logo block text-ink"
          >
            {content.logo.image ? (
              // An uploaded logo enters like the drawn mark does.
              <Image
                data-logo-mark
                src={content.logo.image.src}
                alt=""
                width={content.logo.image.width}
                height={content.logo.image.height}
                priority
                unoptimized={isDraftFile(content.logo.image.src)}
                className="h-11 w-auto md:h-[60px]"
              />
            ) : (
              <Logo
                aria-hidden
                title={content.logo.title}
                className="h-11 w-auto md:h-[60px] [&_[data-logo-mark]]:origin-bottom [&_[data-logo-mark]]:transition-transform [&_[data-logo-mark]]:duration-500 [&_[data-logo-mark]]:ease-(--ease-out-expo) [&_[data-logo-mark]]:[transform-box:fill-box] group-hover/logo:[&_[data-logo-mark]]:-translate-y-0.5 group-hover/logo:[&_[data-logo-mark]]:-rotate-6"
              />
            )}
          </Link>

          <div className="flex items-center gap-4 md:gap-8">
            {content.memberCta && (
            <span data-header-cta data-anim-hide className="hidden sm:inline-block">
              <Magnetic>
                <Link
                  href={content.memberCta.href}
                  aria-label={content.memberCta.ariaLabel}
                  onClick={close}
                  className="relative flex h-9 items-center border-2 border-ink bg-parchment px-6 font-display text-[15px] font-semibold leading-none text-ink shadow-[-3px_3px_0_0_var(--ink)] transition-shadow duration-300 hover:shadow-[-5px_5px_0_0_var(--ink)] md:h-10 md:px-[30px] md:text-base"
                >
                  <span data-magnetic-inner className="link-underline pb-0.5">
                    {content.memberCta.label}
                  </span>
                </Link>
              </Magnetic>
            </span>
            )}
            {content.contactCta && (
            <span data-header-cta data-anim-hide className="hidden sm:inline-block">
              <Magnetic>
                <Link
                  href={content.contactCta.href}
                  aria-label={content.contactCta.ariaLabel}
                  onClick={close}
                  className="relative flex h-9 items-center border-2 border-ink bg-parchment px-6 font-display text-[15px] font-semibold leading-none text-ink shadow-[-3px_3px_0_0_var(--ink)] transition-shadow duration-300 hover:shadow-[-5px_5px_0_0_var(--ink)] md:h-10 md:px-[30px] md:text-base"
                >
                  <span data-magnetic-inner className="link-underline pb-0.5">
                    {content.contactCta.label}
                  </span>
                </Link>
              </Magnetic>
            </span>
            )}
            <span data-header-cta data-anim-hide className="inline-block">
              <Magnetic>
                <MenuButton
                  ref={menuBtnRef}
                  open={open}
                  labels={content.menuLabel}
                  controls={MENU_ID}
                  onToggle={toggle}
                />
              </Magnetic>
            </span>
          </div>
        </div>
      </div>

      <MenuOverlay
        ref={overlayRef}
        id={MENU_ID}
        open={open}
        content={content}
        pathname={pathname}
        onNavigate={close}
      />
    </header>
  );
}
