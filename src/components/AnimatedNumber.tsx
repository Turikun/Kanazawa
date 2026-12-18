import { useCountUp, usePrefersReducedMotion, useRevealOnView } from '../hooks/useCalmMotion';

interface AnimatedNumberProps {
  target: number;
  startFrom?: number;
  format?: 'plain' | 'pad2' | 'hours-mins' | 'comma';
  prefix?: string;
  suffix?: string;
  durationMs?: number;
  immediate?: boolean;
  className?: string;
}

// Formats and animates numbers as they enter view or right away inside interactive panels
export function AnimatedNumber({
  target,
  startFrom = 0,
  format = 'plain',
  prefix = '',
  suffix = '',
  durationMs = 1100,
  immediate = false,
  className = '',
}: AnimatedNumberProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const { ref, isVisible } = useRevealOnView<HTMLSpanElement>(prefersReducedMotion, 0.15);
  const active = immediate || isVisible;
  const current = useCountUp(target, startFrom, active, prefersReducedMotion, durationMs);

  // Convert the running count into the requested display pattern
  let formatted: string;
  if (format === 'hours-mins') {
    const hrs = Math.floor(current / 60);
    const mins = current % 60;
    formatted = `${hrs}h ${String(mins).padStart(2, '0')}m`;
  } else if (format === 'pad2') {
    formatted = String(current).padStart(2, '0');
  } else if (format === 'comma') {
    formatted = current.toLocaleString('en-US');
  } else {
    formatted = String(current);
  }

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
