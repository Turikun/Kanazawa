import type { ReactNode } from 'react';
import { usePrefersReducedMotion, useRevealOnView } from '../hooks/useCalmMotion';

interface RevealProps {
  children: ReactNode;
  delayMs?: number;
  variant?: 'fade-up' | 'curtain' | 'slide-left';
  className?: string;
}

// Wraps blocks so they glide into place smoothly using only lightweight opacity and transform properties
export function Reveal({
  children,
  delayMs = 0,
  variant = 'fade-up',
  className = '',
}: RevealProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const { ref, isVisible } = useRevealOnView<HTMLDivElement>(prefersReducedMotion);

  if (variant === 'curtain') {
    return (
      <div
        ref={ref}
        style={
          prefersReducedMotion
            ? undefined
            : {
                transitionDelay: `${delayMs}ms`,
                transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
              }
        }
        className={`${
          prefersReducedMotion ? '' : 'transition-[opacity,transform] duration-600'
        } ${
          isVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-4 scale-[0.985]'
        } ${className}`}
      >
        {children}
      </div>
    );
  }

  const hiddenTransform =
    variant === 'slide-left' ? 'opacity-0 -translate-x-4' : 'opacity-0 translate-y-4';
  const visibleTransform =
    variant === 'slide-left' ? 'opacity-100 translate-x-0' : 'opacity-100 translate-y-0';

  return (
    <div
      ref={ref}
      style={
        prefersReducedMotion
          ? undefined
          : {
              transitionDelay: `${delayMs}ms`,
              transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
            }
      }
      className={`${
        prefersReducedMotion ? '' : 'transition-[opacity,transform] duration-500'
      } ${isVisible ? visibleTransform : hiddenTransform} ${className}`}
    >
      {children}
    </div>
  );
}
