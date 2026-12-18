import { useEffect, useRef } from 'react';
import { Footprints, Lightbulb, X } from 'lucide-react';
import { AnimatedNumber } from './AnimatedNumber';
import { ResilientImage } from './ResilientImage';

export interface LightboxItem {
  src: string;
  alt: string;
  title: string;
  indexNum?: number;
  caption: string;
  meta?: string;
  description?: string;
  walkMinutes?: number;
  walkDestination?: string;
  tipTimeHour?: number;
  tipTimeMin?: number;
  tipSummary?: string;
  imagePosition?: 'center' | 'top';
}

interface PhotoLightboxProps {
  item: LightboxItem | null;
  theme?: 'dark' | 'light';
  onClose: () => void;
}

// Expanded modal card that displays any highlight photograph alongside its key details
export function PhotoLightbox({ item, theme = 'dark', onClose }: PhotoLightboxProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const isDark = theme === 'dark';

  // Lock background scrolling and return keyboard focus cleanly when the modal closes
  useEffect(() => {
    if (!item) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      previouslyFocused?.focus();
    };
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Expanded highlight card: ${item.title}`}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 lg:p-8"
    >
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`animate-lightbox-backdrop fixed inset-0 ${
          isDark ? 'bg-[#070B14]/92' : 'bg-slate-900/75'
        }`}
      />

      {/* Stacked layout keeps photos uncropped on mobile and tablet while desktop uses a full bleed frame */}
      <div
        className={`animate-lightbox-panel relative z-10 w-full max-w-lg sm:max-w-xl max-h-[92dvh] overflow-y-auto lg:overflow-hidden lg:max-w-5xl lg:aspect-[16/10] lg:max-h-[84vh] rounded-2xl border shadow-2xl flex flex-col lg:justify-end ${
          isDark
            ? 'bg-[#070B14] text-white border-white/15'
            : 'bg-white text-[#070B14] border-slate-200 lg:bg-[#070B14] lg:text-white lg:border-white/15'
        }`}
      >
        {/* Natural photo proportions edge to edge on small screens and full cover on large displays */}
        <div
          className={`relative w-full lg:absolute lg:inset-0 shrink-0 overflow-hidden ${
            isDark ? 'bg-[#070B14]' : 'bg-slate-100 lg:bg-[#070B14]'
          }`}
        >
          <ResilientImage
            src={item.src}
            alt={item.alt}
            fallbackTitle={item.title}
            className={`block w-full h-auto lg:h-full lg:object-cover ${
              item.imagePosition === 'top' ? 'lg:object-top' : 'lg:object-center'
            }`}
          />
        </div>

        {/* Bottom gradient overlay on desktop so caption text stays crisp over the photograph */}
        <div
          aria-hidden="true"
          className="hidden lg:block absolute inset-x-0 bottom-0 h-[50%] bg-gradient-to-t from-[#070B14]/95 via-[#070B14]/65 to-transparent pointer-events-none"
        />

        {/* Floating close control */}
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Close expanded highlight card"
          className="absolute top-3 right-3 lg:top-4 lg:right-4 z-20 min-h-10 min-w-10 inline-flex items-center justify-center rounded-full bg-[#070B14]/80 hover:bg-[#DC2626] border border-white/25 text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Compact text summary strip */}
        <div
          className={`relative z-10 px-4 py-4 sm:px-6 sm:py-5 lg:px-8 lg:py-6 space-y-2 max-w-4xl border-t lg:border-t-0 ${
            isDark ? 'border-white/10' : 'border-slate-200'
          }`}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h3
              className={`font-display text-xl sm:text-2xl lg:text-3xl leading-[1.18] font-semibold tracking-tight ${
                isDark ? 'text-white' : 'text-[#070B14] lg:text-white'
              }`}
            >
              {item.indexNum !== undefined && (
                <AnimatedNumber
                  target={item.indexNum}
                  format="pad2"
                  suffix=". "
                  immediate
                  durationMs={500}
                  className={`font-mono text-lg sm:text-xl lg:text-2xl ${
                    isDark ? 'text-amber-300' : 'text-[#DC2626] lg:text-amber-300'
                  }`}
                />
              )}
              {item.title}
            </h3>
            {item.meta && (
              <span
                className={`font-mono text-[11px] sm:text-xs ${
                  isDark ? 'text-amber-200/90' : 'text-amber-700 lg:text-amber-200/90'
                }`}
              >
                {item.meta}
              </span>
            )}
          </div>

          <p
            className={`text-xs sm:text-sm leading-relaxed max-w-2xl line-clamp-2 sm:line-clamp-3 lg:line-clamp-2 ${
              isDark ? 'text-slate-200' : 'text-slate-600 lg:text-slate-200'
            }`}
          >
            {item.description ?? item.caption}
          </p>

          {(item.tipSummary || (item.walkMinutes !== undefined && item.walkDestination)) && (
            <div
              className={`pt-2 border-t flex flex-wrap items-center gap-x-6 gap-y-1.5 text-xs ${
                isDark
                  ? 'border-white/15 text-slate-200'
                  : 'border-slate-200 text-slate-700 lg:border-white/15 lg:text-slate-200'
              }`}
            >
              {item.tipSummary && (
                <p className="flex items-start gap-1.5 max-w-xl">
                  <Lightbulb
                    className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                      isDark ? 'text-amber-300' : 'text-amber-600 lg:text-amber-300'
                    }`}
                    aria-hidden="true"
                  />
                  <span>
                    <span
                      className={`font-mono font-semibold ${
                        isDark ? 'text-amber-300' : 'text-[#070B14] lg:text-amber-300'
                      }`}
                    >
                      Tip{' '}
                      {item.tipTimeHour !== undefined && item.tipTimeMin !== undefined && (
                        <>
                          (
                          <AnimatedNumber
                            target={item.tipTimeHour}
                            format="pad2"
                            immediate
                            durationMs={500}
                          />
                          :
                          <AnimatedNumber
                            target={item.tipTimeMin}
                            format="pad2"
                            immediate
                            durationMs={500}
                          />
                          )
                        </>
                      )}
                      :{' '}
                    </span>
                    {item.tipSummary}
                  </span>
                </p>
              )}

              {item.walkMinutes !== undefined && item.walkDestination && (
                <p
                  className={`flex items-center gap-1.5 shrink-0 ${
                    isDark ? 'text-slate-300' : 'text-slate-600 lg:text-slate-300'
                  }`}
                >
                  <Footprints
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isDark ? 'text-red-400' : 'text-[#DC2626] lg:text-red-400'
                    }`}
                    aria-hidden="true"
                  />
                  <span>
                    <AnimatedNumber
                      target={item.walkMinutes}
                      suffix=" min"
                      immediate
                      durationMs={500}
                      className={`font-mono font-semibold ${
                        isDark ? 'text-white' : 'text-[#070B14] lg:text-white'
                      }`}
                    />{' '}
                    walk next
                  </span>
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
