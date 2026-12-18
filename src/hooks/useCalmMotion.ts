import { useEffect, useRef, useState } from 'react';

// Checks whether the user turned on reduced motion in their device settings
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event: MediaQueryListEvent) => setReduced(event.matches);

    setReduced(mediaQuery.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  return reduced;
}

// Tracks only when the page crosses the header threshold so scrolling never causes constant re renders
export function useIsScrolled(thresholdPx = 36): boolean {
  const [isScrolled, setIsScrolled] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    let frameId = 0;

    const update = () => {
      frameId = 0;
      const scrollTop = window.scrollY || window.pageYOffset || 0;
      const next = scrollTop > thresholdPx;
      setIsScrolled((prev) => (prev === next ? prev : next));
    };

    const onScroll = () => {
      if (!frameId) {
        frameId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (frameId) window.cancelAnimationFrame(frameId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [thresholdPx]);

  return isScrolled;
}

// Reveals an element once as soon as it enters the viewport
export function useRevealOnView<T extends HTMLElement>(
  disabled: boolean,
  threshold = 0.12
) {
  const ref = useRef<T | null>(null);
  const [isVisible, setIsVisible] = useState<boolean>(disabled);

  useEffect(() => {
    if (disabled) {
      setIsVisible(true);
      return;
    }

    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold, rootMargin: '0px 0px -36px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [disabled, threshold]);

  return { ref, isVisible };
}

// Smoothly counts from a starting value to a target number using an ease out curve
export function useCountUp(
  target: number,
  startFrom: number,
  isActive: boolean,
  disabled: boolean,
  durationMs = 1100
): number {
  const [value, setValue] = useState<number>(disabled ? target : startFrom);

  useEffect(() => {
    if (disabled) {
      setValue(target);
      return;
    }
    if (!isActive) return;

    let frameId = 0;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      // Fast initial rise that settles gently right before reaching the final digit
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      setValue(Math.round(startFrom + (target - startFrom) * eased));
      if (t < 1) {
        frameId = window.requestAnimationFrame(step);
      }
    };

    frameId = window.requestAnimationFrame(step);
    return () => {
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, [target, startFrom, isActive, disabled, durationMs]);

  return value;
}
