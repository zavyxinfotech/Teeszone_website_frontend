import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useReducedMotion } from 'framer-motion';
import {
  Briefcase,
  Building2,
  Store,
  TrendingUp,
  Factory,
  Headphones,
  Megaphone,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from 'lucide-react';
import { AEROSOFT_APPLICATIONS } from '@/data/aerosoftPolo';

const APPLICATION_ICONS = [
  Briefcase,
  Building2,
  Store,
  TrendingUp,
  Factory,
  Headphones,
  Megaphone,
] as const;

const TOTAL = AEROSOFT_APPLICATIONS.length; // 7
const STEP_DEG = 360 / TOTAL; // ~51.4286 deg

interface ViewportMetrics {
  cardW: number;
  cardH: number;
  radius: number;
  perspective: number;
  stageH: number;
}

function getViewportMetrics(width: number): ViewportMetrics {
  if (width >= 1280) {
    return { cardW: 320, cardH: 410, radius: 440, perspective: 1180, stageH: 555 };
  }
  if (width >= 1024) {
    return { cardW: 290, cardH: 385, radius: 395, perspective: 1080, stageH: 520 };
  }
  if (width >= 768) {
    return { cardW: 265, cardH: 365, radius: 350, perspective: 960, stageH: 495 };
  }
  if (width >= 390) {
    return { cardW: 236, cardH: 340, radius: 295, perspective: 820, stageH: 465 };
  }
  // 360px and narrow mobile
  return { cardW: 216, cardH: 325, radius: 270, perspective: 760, stageH: 445 };
}

export const CorporateApplicationsCarousel: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();
  const [rotationIndex, setRotationIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isUserInteracting, setIsUserInteracting] = useState(false);
  const [metrics, setMetrics] = useState<ViewportMetrics>(() =>
    typeof window !== 'undefined' ? getViewportMetrics(window.innerWidth) : getViewportMetrics(1280)
  );

  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);
  const resumeTimerRef = useRef<number | null>(null);

  const activeIndex = ((rotationIndex % TOTAL) + TOTAL) % TOTAL;

  useEffect(() => {
    const onResize = () => setMetrics(getViewportMetrics(window.innerWidth));
    onResize();
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const scheduleResume = useCallback(() => {
    if (resumeTimerRef.current !== null) {
      window.clearTimeout(resumeTimerRef.current);
    }
    setIsUserInteracting(true);
    resumeTimerRef.current = window.setTimeout(() => {
      setIsUserInteracting(false);
    }, 4500);
  }, []);

  useEffect(() => {
    return () => {
      if (resumeTimerRef.current !== null) {
        window.clearTimeout(resumeTimerRef.current);
      }
    };
  }, []);

  // Continuous automatic cylindrical rotation (pauses on hover, focus, manual pause, or reduced motion)
  useEffect(() => {
    if (shouldReduceMotion || isPaused || isUserInteracting) return;
    const id = window.setInterval(() => {
      setRotationIndex((prev) => prev + 1);
    }, 3400);
    return () => window.clearInterval(id);
  }, [shouldReduceMotion, isPaused, isUserInteracting]);

  const goNext = useCallback(() => {
    scheduleResume();
    setRotationIndex((prev) => prev + 1);
  }, [scheduleResume]);

  const goPrev = useCallback(() => {
    scheduleResume();
    setRotationIndex((prev) => prev - 1);
  }, [scheduleResume]);

  const goToIndex = useCallback(
    (targetIdx: number) => {
      scheduleResume();
      let diff = targetIdx - activeIndex;
      if (diff > TOTAL / 2) diff -= TOTAL;
      if (diff < -TOTAL / 2) diff += TOTAL;
      if (diff !== 0) {
        setRotationIndex((prev) => prev + diff);
      }
    },
    [activeIndex, scheduleResume]
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchEndX.current = null;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (touchStartX.current === null || touchEndX.current === null) return;
    const delta = touchStartX.current - touchEndX.current;
    if (delta > 36) {
      goNext();
    } else if (delta < -36) {
      goPrev();
    }
    touchStartX.current = null;
    touchEndX.current = null;
  };

  const activeApp = AEROSOFT_APPLICATIONS[activeIndex];
  const transitionStyle = shouldReduceMotion
    ? 'none'
    : 'transform 0.85s cubic-bezier(0.22, 1, 0.36, 1)';

  // Orbiting circular text string synchronized with cylindrical rotation
  const orbitLabels = AEROSOFT_APPLICATIONS.map((a) => a.title).join('   •   ') + '   •   ';

  return (
    <div
      className="relative w-full rounded-3xl bg-[#14090C] border border-burgundy-900/40 shadow-[0_24px_60px_rgba(20,9,12,0.22)] overflow-hidden select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      role="region"
      aria-roledescription="carousel"
      aria-label="Corporate Polo Applications 3D Showcase"
      tabIndex={0}
    >
      {/* Hidden SVG clipPath defining curved top & bottom cylindrical panel edges */}
      <svg className="absolute w-0 h-0 pointer-events-none" aria-hidden="true">
        <defs>
          <clipPath id="teeszone-cylinder-panel-clip" clipPathUnits="objectBoundingBox">
            <path d="M 0,0 Q 0.5,0.075 1,0 L 1,1 Q 0.5,0.925 0,1 Z" />
          </clipPath>
        </defs>
      </svg>

      {/* Subtle burgundy ambient depth glow inside dark cylindrical stage */}
      <div
        className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,rgba(128,1,31,0.28)_0%,rgba(20,9,12,0.92)_62%,#0D0507_100%)]"
        aria-hidden="true"
      />

      {/* 3D Cylindrical Stage */}
      <div
        className="relative w-full flex items-center justify-center overflow-hidden"
        style={{
          height: `${metrics.stageH}px`,
          perspective: `${metrics.perspective}px`,
          perspectiveOrigin: '50% 46%',
        }}
      >
        {/* Rotating 3D Cylinder */}
        <div
          className="relative"
          style={{
            width: `${metrics.cardW}px`,
            height: `${metrics.cardH}px`,
            transformStyle: 'preserve-3d',
            transform: `translateZ(${-metrics.radius}px) rotateY(${-rotationIndex * STEP_DEG}deg)`,
            transition: transitionStyle,
            marginBottom: '68px',
          }}
        >
          {AEROSOFT_APPLICATIONS.map((app, idx) => {
            const Icon = APPLICATION_ICONS[idx % APPLICATION_ICONS.length];
            let diff = idx - activeIndex;
            if (diff > TOTAL / 2) diff -= TOTAL;
            if (diff < -TOTAL / 2) diff += TOTAL;
            const absDiff = Math.abs(diff);

            const isActive = diff === 0;
            const isAdjacent = absDiff === 1;
            const isFar = absDiff === 2;

            // Peripheral blur & depth dimming matching reference video
            const panelOpacity = isActive ? 1 : isAdjacent ? 0.78 : isFar ? 0.32 : 0;
            const panelFilter = isActive
              ? 'blur(0px) brightness(1)'
              : isAdjacent
                ? 'blur(1.2px) brightness(0.86)'
                : 'blur(2.8px) brightness(0.68)';

            return (
              <div
                key={app.id}
                role="group"
                aria-roledescription="slide"
                aria-label={`${idx + 1} of ${TOTAL}: ${app.title}`}
                aria-hidden={!isActive && !isAdjacent}
                onClick={() => {
                  if (!isActive && absDiff <= 2) {
                    goToIndex(idx);
                  }
                }}
                className={`absolute inset-0 ${
                  !isActive && isAdjacent ? 'cursor-pointer' : ''
                }`}
                style={{
                  transform: `rotateY(${idx * STEP_DEG}deg) translateZ(${metrics.radius}px)`,
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  opacity: panelOpacity,
                  filter: panelFilter,
                  pointerEvents: isActive || isAdjacent ? 'auto' : 'none',
                  transition: shouldReduceMotion
                    ? 'none'
                    : 'opacity 0.65s ease, filter 0.65s ease',
                }}
              >
                {/* Curved Top & Bottom Edge Panel */}
                <div
                  className={`w-full h-full flex flex-col justify-between px-5 pt-8 pb-10 sm:px-7 sm:pt-10 sm:pb-12 transition-colors duration-500 ${
                    isActive
                      ? 'bg-gradient-to-b from-[#FFFDF9] via-[#FFFFFF] to-[#FAF3F0] shadow-[0_20px_50px_rgba(0,0,0,0.45)]'
                      : 'bg-gradient-to-b from-[#F5EFEA] via-[#EFE7E1] to-[#E6DCD5]'
                  }`}
                  style={{
                    clipPath: 'url(#teeszone-cylinder-panel-clip)',
                    WebkitClipPath: 'url(#teeszone-cylinder-panel-clip)',
                  }}
                >
                  {/* Top Badge & Icon */}
                  <div className="flex items-center justify-between pt-2">
                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-burgundy-50 border border-burgundy-100 flex items-center justify-center text-burgundy-700 shadow-2xs">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-heading font-extrabold tracking-widest text-burgundy-700/80 bg-burgundy-50/80 px-2.5 py-1 rounded-full">
                      0{idx + 1} / 0{TOTAL}
                    </span>
                  </div>

                  {/* Center Editorial Content */}
                  <div className="my-auto py-3 space-y-2.5 sm:space-y-3 text-left">
                    <div className="w-8 h-0.5 bg-burgundy-700/70 rounded-full" aria-hidden="true" />
                    <h3 className="font-heading font-extrabold text-lg sm:text-xl lg:text-[22px] text-charcoal-900 leading-snug">
                      {app.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-charcoal-600 leading-relaxed">
                      {app.description}
                    </p>
                  </div>

                  {/* Bottom Brand Accent */}
                  <div className="flex items-center justify-between border-t border-burgundy-100/70 pt-2.5 gap-2">
                    <span className="text-[10px] sm:text-[11px] font-heading font-bold uppercase tracking-wider text-burgundy-700 whitespace-nowrap">
                      AeroSoft 200 GSM
                    </span>
                    <span className="text-[10px] sm:text-[11px] font-medium text-charcoal-500 whitespace-nowrap">
                      TeesZone
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Orbiting Circular Curved Text Below Carousel (Synchronized with Rotation) */}
        <div
          className="absolute inset-x-0 bottom-0 h-[92px] sm:h-[108px] pointer-events-none flex items-end justify-center overflow-hidden z-20"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 800 140"
            className="w-[540px] sm:w-[760px] lg:w-[900px] h-full overflow-visible"
          >
            <defs>
              <path
                id="teeszone-orbit-text-arc"
                d="M 40,118 A 460,150 0 0,1 760,118"
                fill="none"
              />
            </defs>
            <g
              style={{
                transformOrigin: '400px 260px',
                transform: `rotate(${-((rotationIndex % TOTAL) * 4)}deg)`,
                transition: transitionStyle,
              }}
            >
              <text
                fill="#FAF3F0"
                fillOpacity="0.82"
                fontSize="11.5"
                fontWeight="700"
                letterSpacing="1.8"
                className="font-heading uppercase"
              >
                <textPath href="#teeszone-orbit-text-arc" startOffset="50%" textAnchor="middle">
                  {activeApp.title}  •  {AEROSOFT_APPLICATIONS[(activeIndex + 1) % TOTAL].title}
                </textPath>
              </text>
            </g>
          </svg>
          {/* Subtle active subtitle centered below arc */}
          <span className="sr-only">{orbitLabels}</span>
        </div>

        {/* Left / Right Navigation Arrows */}
        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous corporate application"
          className="absolute left-1.5 sm:left-5 top-[42%] -translate-y-1/2 z-30 w-8 h-8 sm:w-11 sm:h-11 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-white backdrop-blur-sm flex items-center justify-center transition-all duration-200 hover:scale-105 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        <button
          type="button"
          onClick={goNext}
          aria-label="Next corporate application"
          className="absolute right-1.5 sm:right-5 top-[42%] -translate-y-1/2 z-30 w-8 h-8 sm:w-11 sm:h-11 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-white backdrop-blur-sm flex items-center justify-center transition-all duration-200 hover:scale-105 cursor-pointer"
        >
          <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
      </div>

      {/* Bottom Interactive Controls & Slide Indicators */}
      <div className="relative z-30 flex items-center justify-between gap-4 px-4 sm:px-8 py-3.5 bg-[#0D0507]/85 border-t border-white/10">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {AEROSOFT_APPLICATIONS.map((app, idx) => {
            const isCurrent = idx === activeIndex;
            return (
              <button
                key={app.id}
                type="button"
                onClick={() => goToIndex(idx)}
                aria-label={`Show ${app.title}`}
                aria-current={isCurrent ? 'true' : undefined}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer shrink-0 ${
                  isCurrent
                    ? 'w-7 bg-burgundy-500'
                    : 'w-2 bg-white/30 hover:bg-white/55'
                }`}
              />
            );
          })}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="hidden sm:inline text-xs font-heading font-semibold text-white/75">
            {activeIndex + 1} / {TOTAL} · {activeApp.title}
          </span>
          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            aria-label={isPaused ? 'Resume rotation' : 'Pause rotation'}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CorporateApplicationsCarousel;
