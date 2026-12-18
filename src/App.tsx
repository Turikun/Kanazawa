/**
 * @license Apache 2.0
 */

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Clock,
  Compass,
  Footprints,
  Lightbulb,
  Maximize2,
  Menu,
  Moon,
  Sun,
  Train,
  X,
} from 'lucide-react';
import { AnimatedNumber } from './components/AnimatedNumber';
import { PhotoLightbox, type LightboxItem } from './components/PhotoLightbox';
import { ResilientImage } from './components/ResilientImage';
import { Reveal } from './components/Reveal';
import {
  ARRIVAL_ROUTES,
  CRAFT_TIMELINE,
  HERO_DATA,
  HIGHLIGHTS,
  KANAZAWA_SPECS,
  MARQUEE_ITEMS,
  PACE_STOPS,
  PRACTICAL_TIP,
  type KanazawaHighlight,
  type PaceStop,
} from './data/kanazawaGuide';
import { useIsScrolled } from './hooks/useCalmMotion';

const NAV_LINKS = [
  { id: 'why-go', href: '#why-go', label: 'Why Go' },
  { id: 'highlights', href: '#highlights', label: 'Highlights' },
  { id: 'tip', href: '#tip', label: 'First Timer Tip' },
  { id: 'getting-there', href: '#getting-there', label: 'Getting There' },
];

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activePaceId, setActivePaceId] = useState<PaceStop['id']>('morning');
  const [activeSectionId, setActiveSectionId] = useState<string>('');
  const [navIndicator, setNavIndicator] = useState({
    left: 0,
    width: 0,
    visible: false,
    animateSlide: false,
  });
  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1440
  );
  const [isDraggingScroll, setIsDraggingScroll] = useState(false);
  const [lightboxItem, setLightboxItem] = useState<LightboxItem | null>(null);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window === 'undefined') return 'dark';
    try {
      return window.localStorage.getItem('kanazawa-theme') === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const scrollTrackRef = useRef<HTMLDivElement | null>(null);
  const scrollThumbRef = useRef<HTMLDivElement | null>(null);
  const navClickLockRef = useRef<{ id: string; until: number } | null>(null);
  const wasIndicatorVisibleRef = useRef(false);
  const activeSectionRef = useRef<string>('');

  const isDark = theme === 'dark';
  const isScrolled = useIsScrolled(36);

  // Save the chosen theme and match the page background so overscrolling blends in
  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.style.colorScheme = theme;
    document.documentElement.style.backgroundColor = isDark ? '#070b14' : '#f4f6f9';
    try {
      window.localStorage.setItem('kanazawa-theme', theme);
    } catch {
      // Storage can be blocked in private browsing, so fall back quietly
    }
  }, [theme, isDark]);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  // Keep track of screen width so the floating pill navbar expands smoothly to full width
  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    onResize();
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Sync the desktop scrollbar thumb and figure out which navigation item is active on screen
  useEffect(() => {
    let rafId = 0;

    const commitActiveSection = (next: string) => {
      if (activeSectionRef.current === next) return;
      activeSectionRef.current = next;
      setActiveSectionId(next);
    };

    const updateScrollAndSpy = () => {
      rafId = 0;
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const vh = window.innerHeight;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - vh);

      // Move the thumb directly through the DOM ref so scrolling stays buttery with zero React renders
      const track = scrollTrackRef.current;
      const thumb = scrollThumbRef.current;
      if (track && thumb) {
        const progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
        const usableTravel = Math.max(0, track.clientHeight - thumb.offsetHeight);
        thumb.style.transform = `translate3d(0, ${progress * usableTravel}px, 0)`;
        track.setAttribute('aria-valuenow', String(Math.round(progress * 100)));
      }

      // Hold the tapped nav highlight steady while smooth scrolling travels past middle sections
      if (navClickLockRef.current) {
        if (performance.now() < navClickLockRef.current.until) {
          return;
        }
        navClickLockRef.current = null;
      }

      if (scrollY < 120) {
        commitActiveSection('');
        return;
      }

      if (maxScroll > 0 && scrollY >= maxScroll - 24) {
        commitActiveSection('getting-there');
        return;
      }

      const gettingThereRect = document.getElementById('getting-there')?.getBoundingClientRect();
      const tipRect = document.getElementById('tip')?.getBoundingClientRect();
      const highlightsRect = document.getElementById('highlights')?.getBoundingClientRect();
      const whyGoRect = document.getElementById('why-go')?.getBoundingClientRect();

      const prevActive = activeSectionRef.current;
      const comingFromLower = prevActive === 'tip' || prevActive === 'getting-there';
      let current = '';

      // Separate enter and leave thresholds keep scrolling upward from highlighting Highlights too early while the tip card is still in view
      const enterGettingThere = gettingThereRect && gettingThereRect.top <= vh * 0.36;
      const stayGettingThere =
        prevActive === 'getting-there' && gettingThereRect && gettingThereRect.top <= vh * 0.56;

      const enterTip = tipRect && tipRect.top <= vh * 0.42;
      const stayTipUpward =
        comingFromLower &&
        tipRect &&
        tipRect.top <= vh * 0.88 &&
        (!highlightsRect || highlightsRect.bottom <= 150);

      const enterHighlights =
        highlightsRect &&
        highlightsRect.top <= Math.min(240, vh * 0.32) &&
        (highlightsRect.bottom > 150 || !tipRect || tipRect.top > vh * 0.42);
      const stayHighlights =
        prevActive === 'highlights' &&
        highlightsRect &&
        highlightsRect.top <= vh * 0.42 &&
        (!tipRect || tipRect.top > vh * 0.42);

      if (enterGettingThere || stayGettingThere) {
        current = 'getting-there';
      } else if (enterTip || stayTipUpward) {
        current = 'tip';
      } else if (enterHighlights || stayHighlights) {
        current = 'highlights';
      } else if (whyGoRect && whyGoRect.top <= vh * 0.78) {
        current = 'why-go';
      }

      commitActiveSection(current);
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScrollAndSpy);
      }
    };

    const clearClickLockOnUserInput = () => {
      if (navClickLockRef.current) {
        navClickLockRef.current = null;
        scheduleUpdate();
      }
    };

    updateScrollAndSpy();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    window.addEventListener('wheel', clearClickLockOnUserInput, { passive: true });
    window.addEventListener('touchstart', clearClickLockOnUserInput, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      window.removeEventListener('wheel', clearClickLockOnUserInput);
      window.removeEventListener('touchstart', clearClickLockOnUserInput);
    };
  }, []);

  // Measure where the active pill sits right before paint so it never stutters or jumps from the left edge
  useLayoutEffect(() => {
    if (!activeSectionId) {
      wasIndicatorVisibleRef.current = false;
      setNavIndicator((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }

    const targetEl = linkRefs.current[activeSectionId];
    if (!targetEl) return;

    const shouldSlide = wasIndicatorVisibleRef.current;
    wasIndicatorVisibleRef.current = true;

    setNavIndicator({
      left: targetEl.offsetLeft,
      width: targetEl.offsetWidth,
      visible: true,
      animateSlide: shouldSlide,
    });
  }, [activeSectionId, viewportWidth]);

  const handleNavLinkClick = (id: string) => {
    navClickLockRef.current = { id, until: performance.now() + 750 };
    activeSectionRef.current = id;
    setActiveSectionId(id);
  };

  // Handle click and drag scrubbing for the custom desktop scrollbar (shown only on large screens with a mouse)
  const scrollToPointerY = useCallback((clientY: number) => {
    const track = scrollTrackRef.current;
    const thumb = scrollThumbRef.current;
    if (!track) return;

    navClickLockRef.current = null;
    const rect = track.getBoundingClientRect();
    const thumbHeight = thumb ? thumb.offsetHeight : Math.max(44, rect.height * 0.14);
    const usableTravel = Math.max(1, rect.height - thumbHeight);
    const offset = Math.min(usableTravel, Math.max(0, clientY - rect.top - thumbHeight / 2));
    const ratio = offset / usableTravel;
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    window.scrollTo({ top: ratio * maxScroll, behavior: 'instant' as ScrollBehavior });
    if (thumb) {
      thumb.style.transform = `translate3d(0, ${ratio * usableTravel}px, 0)`;
    }
  }, []);

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDraggingScroll(true);
    scrollToPointerY(e.clientY);
  };

  const handleTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingScroll) return;
    scrollToPointerY(e.clientY);
  };

  const handleTrackPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingScroll) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDraggingScroll(false);
  };

  const activePaceIndex = Math.max(
    0,
    PACE_STOPS.findIndex((stop) => stop.id === activePaceId)
  );
  const activePace = PACE_STOPS[activePaceIndex] ?? PACE_STOPS[0];
  const [leadHighlight, ...secondaryHighlights] = HIGHLIGHTS;

  const openHighlightLightbox = (item: KanazawaHighlight) => {
    setLightboxItem({
      src: item.imageSrc,
      alt: item.imageAlt,
      title: item.title,
      indexNum: item.indexNum,
      caption: item.caption,
      meta: `${item.category} · Allow ${item.durationMinutes} min · ${item.metaLabel}`,
      description: item.description,
      walkMinutes: item.walkMinutes,
      walkDestination: item.walkDestination,
      tipTimeHour: item.tipTimeHour,
      tipTimeMin: item.tipTimeMin,
      tipSummary: item.tipSummary,
      imagePosition: item.imagePosition,
    });
  };

  const collapsedNavWidth = Math.max(304, Math.min(viewportWidth - 24, 920));
  const navBarWidth = isScrolled ? viewportWidth : collapsedNavWidth;

  return (
    <div
      id="top"
      className={`min-h-screen transition-colors duration-200 selection:bg-[#DC2626] selection:text-white ${
        isDark ? 'bg-[#070B14] text-slate-100' : 'bg-[#F4F6F9] text-slate-900'
      }`}
    >
      {/* Custom floating scrollbar for desktop mouse users, hidden on phones and tablets */}
      <div
        ref={scrollTrackRef}
        role="scrollbar"
        aria-label="Page scroll position"
        aria-orientation="vertical"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={0}
        onPointerDown={handleTrackPointerDown}
        onPointerMove={handleTrackPointerMove}
        onPointerUp={handleTrackPointerUp}
        onPointerCancel={handleTrackPointerUp}
        className="desktop-scrollbar group justify-end fixed right-1 top-20 bottom-3 w-6 z-30 cursor-pointer touch-none select-none"
      >
        <div
          ref={scrollThumbRef}
          className={`h-16 rounded-full bg-gradient-to-b from-amber-500 to-[#DC2626] transition-[width,opacity] duration-150 ${
            isDraggingScroll
              ? 'w-[6px] opacity-100'
              : 'w-[3px] group-hover:w-[5px] opacity-85'
          }`}
        />
      </div>

      {/* Navigation bar that starts as a floating pill and docks full width as you scroll */}
      <header
        style={{
          transform: `translate3d(0, ${isScrolled ? 0 : viewportWidth >= 640 ? 12 : 8}px, 0)`,
        }}
        className="fixed top-0 inset-x-0 z-40 pointer-events-none transition-transform duration-300 ease-out"
      >
        <div
          style={{
            maxWidth: `${navBarWidth}px`,
            borderRadius: isScrolled ? '0px' : '28px',
          }}
          className={`animate-pill-drop pointer-events-auto w-full mx-auto border transition-[max-width,border-radius,background-color,border-color] duration-300 ease-out ${
            isDark
              ? isScrolled
                ? 'bg-[#070B14]/96 text-white border-x-0 border-t-0 border-b border-white/15 shadow-[0_10px_28px_rgba(0,0,0,0.4)]'
                : 'bg-[#070B14]/88 text-white border-white/15 shadow-[0_8px_22px_rgba(0,0,0,0.28)]'
              : isScrolled
                ? 'bg-white/96 text-[#070B14] border-x-0 border-t-0 border-b border-slate-200 shadow-[0_8px_24px_rgba(15,23,42,0.08)]'
                : 'bg-white/92 text-[#070B14] border-slate-200/90 shadow-[0_8px_22px_rgba(15,23,42,0.1)]'
          }`}
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-5 lg:px-6 h-14 flex items-center justify-between gap-2.5 lg:gap-8">
            {/* Brand wordmark returning smoothly to the top */}
            <a
              href="#top"
              onClick={() => {
                navClickLockRef.current = null;
                activeSectionRef.current = '';
                setActiveSectionId('');
              }}
              className={`pl-1 font-display text-xl lg:text-2xl font-semibold tracking-tight whitespace-nowrap shrink-0 transition-transform duration-200 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-full ${
                isDark ? 'text-white' : 'text-[#070B14]'
              }`}
            >
              Kanazawa
            </a>

            {/* Primary section links paired with a sliding highlight pill */}
            <nav
              aria-label="Primary navigation"
              className="relative hidden md:flex items-center gap-0.5 lg:gap-1"
            >
              <span
                aria-hidden="true"
                style={{
                  transform: `translate3d(${navIndicator.left}px, 0, 0)`,
                  width: `${navIndicator.width}px`,
                  opacity: navIndicator.visible ? 1 : 0,
                  transitionProperty: navIndicator.animateSlide
                    ? 'transform, width, opacity'
                    : 'opacity',
                }}
                className={`pointer-events-none absolute left-0 top-0 bottom-0 rounded-full border duration-250 ease-out ${
                  isDark
                    ? 'bg-white/15 border-white/15'
                    : 'bg-slate-900/8 border-slate-900/12'
                }`}
              />

              {NAV_LINKS.map((link) => {
                const isActive = activeSectionId === link.id;
                return (
                  <a
                    key={link.href}
                    ref={(el) => {
                      linkRefs.current[link.id] = el;
                    }}
                    href={link.href}
                    onClick={() => handleNavLinkClick(link.id)}
                    className={`relative z-10 px-2.5 lg:px-3.5 py-1.5 rounded-full text-xs lg:text-sm font-medium transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                      isDark
                        ? isActive
                          ? 'text-white'
                          : 'text-slate-300 hover:text-white'
                        : isActive
                          ? 'text-[#070B14] font-semibold'
                          : 'text-slate-600 hover:text-[#070B14]'
                    }`}
                  >
                    {link.label}
                  </a>
                );
              })}
            </nav>

            {/* Right controls holding the theme switch, highlights shortcut, and mobile drawer button */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                className={`inline-flex items-center justify-center w-9 h-9 rounded-full border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                  isDark
                    ? 'border-white/15 bg-white/5 text-amber-200 hover:bg-white/15 hover:text-white'
                    : 'border-slate-200 bg-slate-100 text-[#070B14] hover:bg-slate-200'
                }`}
              >
                {isDark ? (
                  <Sun className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Moon className="w-4 h-4" aria-hidden="true" />
                )}
              </button>

              <a
                href="#highlights"
                onClick={() => handleNavLinkClick('highlights')}
                className={`hidden sm:inline-flex items-center justify-center px-3.5 lg:px-4 py-2 text-xs font-semibold text-white bg-[#DC2626] hover:bg-red-700 rounded-full transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 ${
                  isDark ? 'focus-visible:ring-offset-[#070B14]' : 'focus-visible:ring-offset-white'
                }`}
              >
                See Highlights
              </a>
              <button
                type="button"
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-nav"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className={`md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                  isDark
                    ? 'text-slate-200 hover:bg-white/10'
                    : 'text-slate-700 hover:bg-slate-900/5'
                }`}
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile navigation drawer shown when toggled on small screens */}
        {mobileMenuOpen && (
          <nav
            id="mobile-nav"
            aria-label="Mobile navigation"
            className={`pointer-events-auto md:hidden mt-2 mx-3 sm:mx-6 rounded-2xl border px-5 py-4 flex flex-col gap-1 shadow-2xl animate-panel-slide ${
              isDark
                ? 'border-white/15 bg-[#070B14]/96 text-white'
                : 'border-slate-200 bg-white/98 text-[#070B14]'
            }`}
          >
            {NAV_LINKS.map((link) => {
              const isActive = activeSectionId === link.id;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => {
                    handleNavLinkClick(link.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`min-h-11 px-3 rounded-xl flex items-center text-sm font-medium transition-colors ${
                    isDark
                      ? isActive
                        ? 'bg-white/15 text-white'
                        : 'text-slate-200 hover:text-white hover:bg-white/5'
                      : isActive
                        ? 'bg-slate-900/8 text-[#070B14] font-semibold'
                        : 'text-slate-600 hover:text-[#070B14] hover:bg-slate-100'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
            <a
              href="#highlights"
              onClick={() => {
                handleNavLinkClick('highlights');
                setMobileMenuOpen(false);
              }}
              className="mt-2 min-h-11 inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-white bg-[#DC2626] hover:bg-red-700 rounded-full transition-colors"
            >
              See Highlights
            </a>
          </nav>
        )}
      </header>

      <main>
        {/* Hero introduction section */}
        <section
          className={`relative overflow-hidden pt-24 sm:pt-28 pb-14 sm:pb-20 transition-colors duration-200 ${
            isDark ? 'bg-[#070B14] text-white' : 'bg-[#F4F6F9] text-[#070B14]'
          }`}
        >
          {/* Soft static radial glow at the top edge */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -top-48 left-1/2 -translate-x-1/2 w-[900px] h-[520px] ${
              isDark
                ? 'bg-[radial-gradient(ellipse_at_center,rgba(251,191,36,0.12)_0%,rgba(220,38,38,0.06)_38%,transparent_72%)]'
                : 'bg-[radial-gradient(ellipse_at_center,rgba(217,119,6,0.09)_0%,rgba(220,38,38,0.04)_40%,transparent_72%)]'
            }`}
          />

          <div className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8">
            <div className="max-w-4xl">
              <p
                className={`animate-kinetic-rise font-mono text-xs sm:text-sm tracking-wide ${
                  isDark ? 'text-slate-300' : 'text-slate-600'
                }`}
                style={{ animationDelay: '0ms' }}
              >
                {HERO_DATA.coordinates}
              </p>

              {/* Extra bottom padding keeps serif descenders from clipping inside the reveal mask */}
              <h1
                className={`mt-4 font-display text-[clamp(2.75rem,6vw,5rem)] leading-[1.18] font-semibold tracking-tight text-balance ${
                  isDark ? 'text-white' : 'text-[#070B14]'
                }`}
              >
                <span className="block overflow-hidden pt-[0.04em] pb-[0.3em] -mb-[0.3em] pr-1">
                  <span
                    className="block animate-mask-slide-up"
                    style={{ animationDelay: '90ms' }}
                  >
                    Edo-era gardens and quiet craft,
                  </span>
                </span>
                <span className="block overflow-hidden pt-[0.04em] pb-[0.32em] -mb-[0.32em] pr-1">
                  <span
                    className="block animate-mask-slide-up"
                    style={{ animationDelay: '210ms' }}
                  >
                    <em
                      className={`italic font-medium ${
                        isDark ? 'text-amber-200' : 'text-amber-700'
                      }`}
                    >
                      two hours from Tokyo.
                    </em>
                  </span>
                </span>
              </h1>

              <p
                className={`animate-kinetic-rise mt-6 text-base sm:text-lg leading-relaxed max-w-2xl ${
                  isDark ? 'text-slate-300' : 'text-slate-600'
                }`}
                style={{ animationDelay: '320ms' }}
              >
                {HERO_DATA.intro}
              </p>

              <div
                className="animate-kinetic-rise mt-8"
                style={{ animationDelay: '380ms' }}
              >
                <a
                  href="#highlights"
                  onClick={() => handleNavLinkClick('highlights')}
                  className={`group min-h-11 inline-flex items-center gap-2.5 px-6 py-3 text-sm font-semibold text-white bg-[#DC2626] hover:bg-red-700 rounded-full transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 ${
                    isDark ? 'focus-visible:ring-offset-[#070B14]' : 'focus-visible:ring-offset-[#F4F6F9]'
                  }`}
                >
                  <span>Explore the Highlights</span>
                  <ArrowDown
                    className="w-4 h-4 transition-transform duration-200 group-hover:translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>

                {/* Quick callout inviting first time visitors straight to the practical tip */}
                <div
                  className={`mt-8 pt-5 border-t max-w-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-8 ${
                    isDark ? 'border-white/10' : 'border-slate-200'
                  }`}
                >
                  <div
                    className={`flex items-center gap-2.5 text-sm sm:text-base ${
                      isDark ? 'text-slate-200' : 'text-slate-700'
                    }`}
                  >
                    <Lightbulb
                      className={`w-4 h-4 shrink-0 ${
                        isDark ? 'text-amber-300' : 'text-amber-700'
                      }`}
                      aria-hidden="true"
                    />
                    <span>First timer? Here&apos;s a tip for you.</span>
                  </div>
                  <a
                    href="#tip"
                    onClick={() => handleNavLinkClick('tip')}
                    className={`group min-h-10 inline-flex items-center justify-center gap-2 px-5 py-2 text-xs font-semibold border rounded-full transition-colors duration-200 whitespace-nowrap shrink-0 self-start sm:self-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                      isDark
                        ? 'text-amber-200 hover:text-[#070B14] border-amber-300/40 hover:border-amber-300 bg-white/5 hover:bg-amber-300'
                        : 'text-[#070B14] hover:text-white border-slate-300 hover:border-[#070B14] bg-white hover:bg-[#070B14]'
                    }`}
                  >
                    <span>Read the Tip</span>
                    <ArrowRight
                      className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </a>
                </div>
              </div>
            </div>

            {/* Opening wide photograph frame */}
            <figure
              className="animate-kinetic-rise mt-10 sm:mt-14"
              style={{ animationDelay: '440ms' }}
            >
              <button
                type="button"
                onClick={() =>
                  setLightboxItem({
                    src: HERO_DATA.imageSrc,
                    alt: HERO_DATA.imageAlt,
                    title: 'Kenroku-en Garden at First Light',
                    caption: HERO_DATA.imageCaption,
                    meta: HERO_DATA.coordinates,
                    description: HERO_DATA.intro,
                  })
                }
                aria-label="Inspect full-size photograph of Kenroku-en Garden"
                className={`group relative block w-full aspect-[16/9] overflow-hidden rounded-2xl border text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 ${
                  isDark
                    ? 'border-white/15 bg-[#0F172A] focus-visible:ring-offset-[#070B14]'
                    : 'border-slate-200 bg-slate-200 focus-visible:ring-offset-[#F4F6F9]'
                }`}
              >
                <ResilientImage
                  src={HERO_DATA.imageSrc}
                  alt={HERO_DATA.imageAlt}
                  fallbackTitle="Kenroku-en Garden, Kanazawa"
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-md bg-[#070B14]/85 border border-white/15 px-3 py-1.5 text-xs font-medium text-white opacity-0 translate-y-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Expand view</span>
                </span>
              </button>
              <figcaption
                className={`mt-3 font-mono text-xs ${
                  isDark ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                {HERO_DATA.imageCaption}
              </figcaption>
            </figure>

            {/* Key city numbers row anchored by the Why Go navigation target */}
            <div
              id="why-go"
              className={`mt-12 pt-10 border-t grid grid-cols-2 lg:grid-cols-4 gap-8 scroll-mt-24 ${
                isDark ? 'border-white/10' : 'border-slate-200'
              }`}
            >
              {KANAZAWA_SPECS.map((spec, idx) => (
                <Reveal key={spec.id} delayMs={idx * 90}>
                  <div>
                    <p
                      className={`font-mono text-2xl sm:text-3xl font-semibold ${
                        isDark ? 'text-white' : 'text-[#070B14]'
                      }`}
                    >
                      <AnimatedNumber
                        target={spec.target}
                        startFrom={spec.startFrom}
                        format={spec.format ?? 'plain'}
                        suffix={spec.suffix ?? ''}
                        durationMs={1250}
                      />
                    </p>
                    <p
                      className={`mt-1 text-xs sm:text-sm ${
                        isDark ? 'text-slate-400' : 'text-slate-600'
                      }`}
                    >
                      {spec.label}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Scrolling coordinate ticker separating the hero from the highlights */}
        <div
          aria-hidden="true"
          className={`border-y py-3.5 overflow-hidden select-none transition-colors duration-200 ${
            isDark
              ? 'border-white/10 bg-[#0D1322] text-slate-300'
              : 'border-slate-200 bg-white text-slate-700'
          }`}
        >
          <div className="flex w-max animate-marquee">
            {[0, 1].map((loopIndex) => (
              <div key={loopIndex} className="flex items-center gap-8 pr-8">
                {MARQUEE_ITEMS.map((item) => (
                  <span
                    key={`${loopIndex}-${item}`}
                    className="inline-flex items-center gap-8 font-mono text-xs tracking-wide whitespace-nowrap"
                  >
                    <span>{item}</span>
                    <span className="text-[#DC2626]">/</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Highlights section featuring the three anchor stops and a practical tip for each */}
        <section
          id="highlights"
          className={`py-16 sm:py-24 transition-colors duration-200 ${
            isDark ? 'bg-[#0B1120] text-slate-100' : 'bg-[#F4F6F9] text-[#0F172A]'
          }`}
        >
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <Reveal>
              <div
                className={`flex flex-col md:flex-row md:items-end justify-between gap-4 pb-10 border-b ${
                  isDark ? 'border-white/10' : 'border-slate-200'
                }`}
              >
                <div className="max-w-2xl">
                  <p
                    className={`font-mono text-xs font-semibold ${
                      isDark ? 'text-red-400' : 'text-[#DC2626]'
                    }`}
                  >
                    <AnimatedNumber target={1} format="pad2" suffix="." /> Essential Highlights
                  </p>
                  <h2
                    className={`mt-2 font-display text-4xl sm:text-5xl leading-[1.16] font-semibold tracking-tight text-balance ${
                      isDark ? 'text-white' : 'text-[#070B14]'
                    }`}
                  >
                    Three places to <em className="italic font-medium">anchor your visit</em>
                  </h2>
                </div>
                <p
                  className={`text-sm sm:text-base max-w-md ${
                    isDark ? 'text-slate-300' : 'text-slate-600'
                  }`}
                >
                  Each highlight connects on foot along one natural loop—click any photograph to
                  open its expanded card.
                </p>
              </div>
            </Reveal>

            {/* Lead highlight shown in a wide split row */}
            <article
              className={`py-12 sm:py-14 border-b grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center ${
                isDark ? 'border-white/10' : 'border-slate-200'
              }`}
            >
              <Reveal variant="curtain" className="lg:col-span-7">
                <figure>
                  <button
                    type="button"
                    onClick={() => openHighlightLightbox(leadHighlight)}
                    aria-label={`Expand highlight card: ${leadHighlight.title}`}
                    className={`group relative block w-full aspect-[4/3] overflow-hidden rounded-2xl border text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] focus-visible:ring-offset-2 ${
                      isDark
                        ? 'bg-[#0F172A] border-white/15 focus-visible:ring-offset-[#0B1120]'
                        : 'bg-slate-200 border-slate-200 focus-visible:ring-offset-[#F4F6F9]'
                    }`}
                  >
                    <ResilientImage
                      src={leadHighlight.imageSrc}
                      alt={leadHighlight.imageAlt}
                      fallbackTitle={leadHighlight.title}
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 rounded-md bg-[#070B14]/85 px-3 py-1.5 text-xs font-medium text-white opacity-0 translate-y-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span>Expand card</span>
                    </span>
                  </button>
                  <figcaption
                    className={`mt-2.5 text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}
                  >
                    {leadHighlight.caption}
                  </figcaption>
                </figure>
              </Reveal>

              <Reveal delayMs={120} className="lg:col-span-5">
                <div className="space-y-4">
                  <div
                    className={`flex flex-wrap items-center gap-2 font-mono text-xs ${
                      isDark ? 'text-slate-400' : 'text-slate-500'
                    }`}
                  >
                    <span>{leadHighlight.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className={`font-medium ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      Allow{' '}
                      <AnimatedNumber target={leadHighlight.durationMinutes} suffix=" min" />
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{leadHighlight.metaLabel}</span>
                  </div>

                  <h3
                    className={`font-display text-3xl sm:text-4xl leading-[1.18] font-semibold tracking-tight ${
                      isDark ? 'text-white' : 'text-[#070B14]'
                    }`}
                  >
                    <AnimatedNumber
                      target={leadHighlight.indexNum}
                      format="pad2"
                      suffix=". "
                      durationMs={700}
                      className={`font-mono text-2xl sm:text-3xl ${
                        isDark ? 'text-red-400' : 'text-[#DC2626]'
                      }`}
                    />
                    {leadHighlight.title}
                  </h3>

                  <p
                    className={`text-base leading-relaxed ${
                      isDark ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    {leadHighlight.description}
                  </p>

                  {/* Practical timing tip and walking connection */}
                  <div
                    className={`pt-3 border-t space-y-2.5 ${
                      isDark ? 'border-white/10' : 'border-slate-200'
                    }`}
                  >
                    <div
                      className={`flex items-start gap-2.5 text-sm ${
                        isDark ? 'text-slate-300' : 'text-slate-700'
                      }`}
                    >
                      <Lightbulb
                        className={`w-4 h-4 mt-0.5 shrink-0 ${
                          isDark ? 'text-amber-300' : 'text-amber-600'
                        }`}
                        aria-hidden="true"
                      />
                      <p className="leading-relaxed">
                        <span
                          className={`font-mono text-xs font-semibold ${
                            isDark ? 'text-white' : 'text-[#070B14]'
                          }`}
                        >
                          Tip (
                          <AnimatedNumber
                            target={leadHighlight.tipTimeHour}
                            format="pad2"
                            durationMs={600}
                          />
                          :
                          <AnimatedNumber
                            target={leadHighlight.tipTimeMin}
                            format="pad2"
                            durationMs={600}
                          />
                          ):{' '}
                        </span>
                        {leadHighlight.tipSummary}
                      </p>
                    </div>

                    <p
                      className={`flex items-start gap-2.5 text-sm ${
                        isDark ? 'text-slate-300' : 'text-slate-700'
                      }`}
                    >
                      <Footprints
                        className={`w-4 h-4 mt-0.5 shrink-0 ${
                          isDark ? 'text-red-400' : 'text-[#DC2626]'
                        }`}
                        aria-hidden="true"
                      />
                      <span>
                        <AnimatedNumber
                          target={leadHighlight.walkMinutes}
                          suffix="-minute"
                          className={`font-mono font-semibold ${
                            isDark ? 'text-white' : 'text-[#070B14]'
                          }`}
                        />{' '}
                        {leadHighlight.walkDestination}.
                      </span>
                    </p>
                  </div>
                </div>
              </Reveal>
            </article>

            {/* Remaining highlights arranged side by side */}
            <div className="pt-12 sm:pt-14 grid grid-cols-1 md:grid-cols-2 gap-10">
              {secondaryHighlights.map((item, idx) => (
                <article key={item.id} className="flex flex-col">
                  <Reveal variant="curtain" delayMs={idx * 140}>
                    <figure>
                      <button
                        type="button"
                        onClick={() => openHighlightLightbox(item)}
                        aria-label={`Expand highlight card: ${item.title}`}
                        className={`group relative block w-full aspect-[16/11] overflow-hidden rounded-2xl border text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] focus-visible:ring-offset-2 ${
                          isDark
                            ? 'bg-[#0F172A] border-white/15 focus-visible:ring-offset-[#0B1120]'
                            : 'bg-slate-200 border-slate-200 focus-visible:ring-offset-[#F4F6F9]'
                        }`}
                      >
                        <ResilientImage
                          src={item.imageSrc}
                          alt={item.imageAlt}
                          fallbackTitle={item.title}
                          className={`w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] ${
                            item.imagePosition === 'top' ? 'object-top' : 'object-center'
                          }`}
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 rounded-md bg-[#070B14]/85 px-3 py-1.5 text-xs font-medium text-white opacity-0 translate-y-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100"
                        >
                          <Maximize2 className="w-3.5 h-3.5" />
                          <span>Expand card</span>
                        </span>
                      </button>
                      <figcaption
                        className={`mt-2.5 text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}
                      >
                        {item.caption}
                      </figcaption>
                    </figure>
                  </Reveal>

                  <Reveal delayMs={idx * 140 + 90}>
                    <div className="mt-5 space-y-3">
                      <div
                        className={`flex flex-wrap items-center gap-2 font-mono text-xs ${
                          isDark ? 'text-slate-400' : 'text-slate-500'
                        }`}
                      >
                        <span>{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className={`font-medium ${isDark ? 'text-white' : 'text-slate-900'}`}>
                          Allow <AnimatedNumber target={item.durationMinutes} suffix=" min" />
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{item.metaLabel}</span>
                      </div>

                      <h3
                        className={`font-display text-2xl sm:text-3xl leading-[1.18] font-semibold tracking-tight ${
                          isDark ? 'text-white' : 'text-[#070B14]'
                        }`}
                      >
                        <AnimatedNumber
                          target={item.indexNum}
                          format="pad2"
                          suffix=". "
                          durationMs={700}
                          className={`font-mono text-xl sm:text-2xl ${
                            isDark ? 'text-red-400' : 'text-[#DC2626]'
                          }`}
                        />
                        {item.title}
                      </h3>

                      <p
                        className={`text-base leading-relaxed ${
                          isDark ? 'text-slate-300' : 'text-slate-600'
                        }`}
                      >
                        {item.description}
                      </p>

                      {/* Practical timing tip and walking connection */}
                      <div
                        className={`pt-3 border-t space-y-2 ${
                          isDark ? 'border-white/10' : 'border-slate-200'
                        }`}
                      >
                        <div
                          className={`flex items-start gap-2.5 text-sm ${
                            isDark ? 'text-slate-300' : 'text-slate-700'
                          }`}
                        >
                          <Lightbulb
                            className={`w-4 h-4 mt-0.5 shrink-0 ${
                              isDark ? 'text-amber-300' : 'text-amber-600'
                            }`}
                            aria-hidden="true"
                          />
                          <p className="leading-relaxed">
                            <span
                              className={`font-mono text-xs font-semibold ${
                                isDark ? 'text-white' : 'text-[#070B14]'
                              }`}
                            >
                              Tip (
                              <AnimatedNumber
                                target={item.tipTimeHour}
                                format="pad2"
                                durationMs={600}
                              />
                              :
                              <AnimatedNumber
                                target={item.tipTimeMin}
                                format="pad2"
                                durationMs={600}
                              />
                              ):{' '}
                            </span>
                            {item.tipSummary}
                          </p>
                        </div>

                        <p
                          className={`flex items-start gap-2.5 text-sm ${
                            isDark ? 'text-slate-300' : 'text-slate-700'
                          }`}
                        >
                          <Footprints
                            className={`w-4 h-4 mt-0.5 shrink-0 ${
                              isDark ? 'text-red-400' : 'text-[#DC2626]'
                            }`}
                            aria-hidden="true"
                          />
                          <span>
                            <AnimatedNumber
                              target={item.walkMinutes}
                              suffix="-minute"
                              className={`font-mono font-semibold ${
                                isDark ? 'text-white' : 'text-[#070B14]'
                              }`}
                            />{' '}
                            {item.walkDestination}.
                          </span>
                        </p>
                      </div>
                    </div>
                  </Reveal>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Heritage and craft timeline */}
        <section
          id="craft"
          className={`relative overflow-hidden py-16 sm:py-24 transition-colors duration-200 ${
            isDark ? 'bg-[#070B14] text-white' : 'bg-white text-[#070B14]'
          }`}
        >
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute right-0 top-8 w-80 h-80 rounded-full ${
              isDark
                ? 'bg-[radial-gradient(circle,rgba(251,191,36,0.08)_0%,transparent_70%)]'
                : 'bg-[radial-gradient(circle,rgba(217,119,6,0.07)_0%,transparent_70%)]'
            }`}
          />

          <div className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
                <Reveal>
                  <p
                    className={`font-mono text-xs font-semibold ${
                      isDark ? 'text-amber-300' : 'text-amber-700'
                    }`}
                  >
                    <AnimatedNumber target={2} format="pad2" suffix="." /> Why It Survived
                  </p>
                  <h2
                    className={`mt-2 font-display text-4xl sm:text-5xl leading-[1.16] font-semibold tracking-tight text-balance ${
                      isDark ? 'text-white' : 'text-[#070B14]'
                    }`}
                  >
                    Four centuries of{' '}
                    <em
                      className={`italic font-medium ${
                        isDark ? 'text-amber-200' : 'text-amber-700'
                      }`}
                    >
                      unbroken craft
                    </em>
                  </h2>
                  <p
                    className={`mt-4 text-base leading-relaxed ${
                      isDark ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    While industrial cities modernized around concrete avenues, Kanazawa kept its
                    Maeda-era waterways, cedar lattice quarters, and artisan guilds intact—giving
                    first-time visitors an unfiltered look at Edo-period Japan.
                  </p>
                </Reveal>
              </div>

              <div
                className={`lg:col-span-7 divide-y border-t ${
                  isDark ? 'divide-white/10 border-white/10' : 'divide-slate-200 border-slate-200'
                }`}
              >
                {CRAFT_TIMELINE.map((era, idx) => (
                  <Reveal key={era.year} variant="slide-left" delayMs={idx * 90}>
                    <div className="py-7 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6">
                      <p
                        className={`sm:col-span-3 font-mono text-xl font-semibold ${
                          isDark ? 'text-amber-300' : 'text-amber-700'
                        }`}
                      >
                        <AnimatedNumber
                          target={era.year}
                          startFrom={era.year - 60}
                          durationMs={1050}
                        />
                      </p>
                      <div className="sm:col-span-9 space-y-1.5">
                        <h3
                          className={`font-display text-2xl font-semibold ${
                            isDark ? 'text-white' : 'text-[#070B14]'
                          }`}
                        >
                          {era.title}
                        </h3>
                        <p
                          className={`text-sm sm:text-base leading-relaxed ${
                            isDark ? 'text-slate-300' : 'text-slate-600'
                          }`}
                        >
                          {era.detail}
                        </p>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Practical tip section with an interactive day pace switcher */}
        <section
          id="tip"
          className={`py-16 sm:py-24 transition-colors duration-200 ${
            isDark ? 'bg-[#0B1120] text-slate-100' : 'bg-[#F4F6F9] text-[#0F172A]'
          }`}
        >
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <Reveal>
              <div
                className={`rounded-2xl border p-6 sm:p-10 lg:p-12 transition-colors duration-200 ${
                  isDark ? 'bg-[#111A2E] border-white/10' : 'bg-white border-slate-200'
                }`}
              >
                {/* Prompt header pairing the First Timer question with the rail arrival button */}
                <div
                  className={`pb-7 mb-8 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-5 sm:gap-8 ${
                    isDark ? 'border-white/10' : 'border-slate-200'
                  }`}
                >
                  <div className="space-y-1.5">
                    <p
                      className={`font-mono text-xs font-semibold ${
                        isDark ? 'text-red-400' : 'text-[#DC2626]'
                      }`}
                    >
                      <AnimatedNumber target={3} format="pad2" suffix="." /> First Timer Tip
                    </p>
                    <p
                      className={`font-display text-2xl sm:text-3xl leading-[1.2] font-semibold ${
                        isDark ? 'text-white' : 'text-[#070B14]'
                      }`}
                    >
                      First timer? Here&apos;s a tip for you.
                    </p>
                  </div>
                  <a
                    href="#getting-there"
                    onClick={() => handleNavLinkClick('getting-there')}
                    className={`group min-h-11 inline-flex items-center justify-center gap-2.5 px-5 py-2.5 text-xs font-semibold text-white rounded-full transition-colors duration-200 whitespace-nowrap shrink-0 self-start sm:self-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] ${
                      isDark
                        ? 'bg-[#DC2626] hover:bg-red-700'
                        : 'bg-[#070B14] hover:bg-[#DC2626]'
                    }`}
                  >
                    <span>Plan Your Rail Arrival</span>
                    <ArrowRight
                      className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </a>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                  {/* Tip advice with animated yen fares */}
                  <div className="lg:col-span-6 space-y-4">
                    <h2
                      className={`font-display text-3xl sm:text-4xl leading-[1.18] font-semibold tracking-tight text-balance ${
                        isDark ? 'text-white' : 'text-[#070B14]'
                      }`}
                    >
                      Stay <em className="italic font-medium">one night</em>, and walk the morning
                      loop in reverse
                    </h2>
                    <p
                      className={`text-base leading-relaxed ${
                        isDark ? 'text-slate-300' : 'text-slate-600'
                      }`}
                    >
                      {PRACTICAL_TIP.summary}
                    </p>
                    <p
                      className={`pt-4 text-sm leading-relaxed border-t ${
                        isDark
                          ? 'text-slate-300 border-white/10'
                          : 'text-slate-600 border-slate-200'
                      }`}
                    >
                      Good to know: Leave bags in coin lockers at Kanazawa Station East Gate (
                      <AnimatedNumber
                        target={PRACTICAL_TIP.lockerYen}
                        prefix="¥"
                        className={`font-mono font-semibold ${
                          isDark ? 'text-white' : 'text-[#070B14]'
                        }`}
                      />
                      ). Save the{' '}
                      <AnimatedNumber
                        target={PRACTICAL_TIP.busPassYen}
                        prefix="¥"
                        className={`font-mono font-semibold ${
                          isDark ? 'text-white' : 'text-[#070B14]'
                        }`}
                      />{' '}
                      Kanazawa Loop Bus 1-Day Pass for late-afternoon rides back to your hotel
                      rather than morning sightseeing.
                    </p>
                  </div>

                  {/* Interactive time of day pace selector */}
                  <div
                    className={`lg:col-span-6 rounded-xl border p-5 sm:p-6 ${
                      isDark
                        ? 'bg-[#090F1D] border-white/10'
                        : 'bg-[#F8FAFC] border-slate-200'
                    }`}
                  >
                    <div
                      className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b ${
                        isDark ? 'border-white/10' : 'border-slate-200'
                      }`}
                    >
                      <span
                        className={`text-sm font-semibold ${
                          isDark ? 'text-white' : 'text-[#070B14]'
                        }`}
                      >
                        Suggested First Timer Pace
                      </span>
                      <div
                        role="tablist"
                        aria-label="Suggested first timer pace by time of day"
                        className={`relative grid grid-cols-3 p-1 rounded-lg self-start sm:self-auto ${
                          isDark ? 'bg-white/10' : 'bg-slate-200/80'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-md transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] pointer-events-none ${
                            isDark ? 'bg-white' : 'bg-[#070B14]'
                          }`}
                          style={{ transform: `translateX(${activePaceIndex * 100}%)` }}
                        />
                        {PACE_STOPS.map((stop) => {
                          const isSelected = stop.id === activePace.id;
                          return (
                            <button
                              key={stop.id}
                              type="button"
                              role="tab"
                              aria-selected={isSelected}
                              onClick={() => setActivePaceId(stop.id)}
                              className={`relative z-10 min-h-10 px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] ${
                                isDark
                                  ? isSelected
                                    ? 'text-[#070B14]'
                                    : 'text-slate-300 hover:text-white'
                                  : isSelected
                                    ? 'text-white'
                                    : 'text-slate-600 hover:text-[#070B14]'
                              }`}
                            >
                              {stop.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div
                      key={activePace.id}
                      role="tabpanel"
                      className="pt-5 space-y-3 animate-panel-slide"
                    >
                      <div
                        className={`flex items-center gap-2 font-mono text-xs font-medium ${
                          isDark ? 'text-amber-300' : 'text-[#DC2626]'
                        }`}
                      >
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          <AnimatedNumber
                            target={activePace.startHour}
                            format="pad2"
                            immediate
                            durationMs={550}
                          />
                          :
                          <AnimatedNumber
                            target={activePace.startMin}
                            format="pad2"
                            immediate
                            durationMs={550}
                          />{' '}
                          –{' '}
                          <AnimatedNumber
                            target={activePace.endHour}
                            format="pad2"
                            immediate
                            durationMs={650}
                          />
                          :
                          <AnimatedNumber
                            target={activePace.endMin}
                            format="pad2"
                            immediate
                            durationMs={650}
                          />
                        </span>
                      </div>
                      <h3
                        className={`font-display text-2xl font-semibold ${
                          isDark ? 'text-white' : 'text-[#070B14]'
                        }`}
                      >
                        {activePace.stopTitle}
                      </h3>
                      <p
                        className={`text-sm sm:text-base leading-relaxed ${
                          isDark ? 'text-slate-300' : 'text-slate-600'
                        }`}
                      >
                        {activePace.guidance}
                      </p>
                      <p
                        className={`pt-2 font-mono text-xs ${
                          isDark ? 'text-slate-400' : 'text-slate-500'
                        }`}
                      >
                        <AnimatedNumber
                          target={activePace.distanceMeters}
                          format="comma"
                          suffix=" m"
                          immediate
                          durationMs={700}
                          className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}
                        />{' '}
                        · {activePace.transitNote}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Rail arrival connections */}
        <section
          id="getting-there"
          className={`border-t py-14 sm:py-16 transition-colors duration-200 ${
            isDark
              ? 'bg-[#0F172A] border-white/10 text-white'
              : 'bg-white border-slate-200 text-[#070B14]'
          }`}
        >
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <Reveal>
              <div
                className={`flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b ${
                  isDark ? 'border-white/10' : 'border-slate-200'
                }`}
              >
                <div>
                  <p
                    className={`font-mono text-xs font-semibold ${
                      isDark ? 'text-red-400' : 'text-[#DC2626]'
                    }`}
                  >
                    <AnimatedNumber target={4} format="pad2" suffix="." /> Rail Connections
                  </p>
                  <h2
                    className={`mt-2 font-display text-3xl sm:text-4xl leading-[1.18] font-semibold tracking-tight ${
                      isDark ? 'text-white' : 'text-[#070B14]'
                    }`}
                  >
                    Getting to <em className="italic font-medium">Kanazawa Station</em>
                  </h2>
                </div>
                <a
                  href="#highlights"
                  onClick={() => handleNavLinkClick('highlights')}
                  className={`text-sm font-semibold hover:underline underline-offset-4 whitespace-nowrap shrink-0 self-start md:self-auto ${
                    isDark ? 'text-red-400' : 'text-[#DC2626]'
                  }`}
                >
                  Revisit the three highlights
                </a>
              </div>
            </Reveal>

            <div className="pt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
              {ARRIVAL_ROUTES.map((route, idx) => (
                <Reveal key={route.origin} delayMs={idx * 100}>
                  <div className="space-y-2">
                    <div
                      className={`flex items-center gap-2 font-mono text-xs ${
                        isDark ? 'text-slate-400' : 'text-slate-500'
                      }`}
                    >
                      <Train
                        className={`w-3.5 h-3.5 ${isDark ? 'text-red-400' : 'text-[#DC2626]'}`}
                        aria-hidden="true"
                      />
                      <span>{route.origin}</span>
                      <span aria-hidden="true">·</span>
                      <AnimatedNumber
                        target={route.minutes}
                        format="hours-mins"
                        className={`font-semibold ${isDark ? 'text-white' : 'text-[#070B14]'}`}
                      />
                    </div>
                    <h3
                      className={`font-display text-2xl font-semibold ${
                        isDark ? 'text-white' : 'text-[#070B14]'
                      }`}
                    >
                      {route.route}
                    </h3>
                    <p
                      className={`text-sm leading-relaxed max-w-md ${
                        isDark ? 'text-slate-300' : 'text-slate-600'
                      }`}
                    >
                      {route.note}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Page footer with a quick shortcut back to the hero */}
      <footer
        className={`border-t transition-colors duration-200 ${
          isDark
            ? 'bg-[#070B14] text-white border-white/10'
            : 'bg-[#F4F6F9] text-[#070B14] border-slate-200'
        }`}
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div
            className={`flex items-center gap-3 text-sm ${
              isDark ? 'text-slate-400' : 'text-slate-600'
            }`}
          >
            <Compass
              className={`w-4 h-4 shrink-0 ${isDark ? 'text-red-400' : 'text-[#DC2626]'}`}
              aria-hidden="true"
            />
            <span>
              <span
                className={`font-display text-lg font-semibold ${
                  isDark ? 'text-white' : 'text-[#070B14]'
                }`}
              >
                Kanazawa
              </span>
              <span className="mx-2" aria-hidden="true">
                ·
              </span>
              <span>A cinematic guide for first-time visitors</span>
            </span>
          </div>
          <a
            href="#top"
            onClick={() => {
              navClickLockRef.current = null;
              activeSectionRef.current = '';
              setActiveSectionId('');
            }}
            className={`group inline-flex items-center gap-1.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-sm ${
              isDark
                ? 'text-amber-300 hover:text-amber-200'
                : 'text-[#DC2626] hover:text-red-700'
            }`}
          >
            <span>Back to top</span>
            <ArrowUp
              className="w-4 h-4 transition-transform duration-200 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </a>
        </div>
      </footer>

      {/* Expandable modal showing the clicked photo and full card notes */}
      <PhotoLightbox item={lightboxItem} theme={theme} onClose={() => setLightboxItem(null)} />
    </div>
  );
}
