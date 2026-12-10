import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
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
    return { cardW: 270, cardH: 345, radius: 345, perspective: 1100, stageH: 410 };
  }
  if (width >= 1024) {
    return { cardW: 245, cardH: 330, radius: 310, perspective: 980, stageH: 390 };
  }
  if (width >= 768) {
    return { cardW: 250, cardH: 325, radius: 320, perspective: 920, stageH: 385 };
  }
  if (width >= 390) {
    return { cardW: 224, cardH: 300, radius: 265, perspective: 780, stageH: 350 };
  }
  return { cardW: 206, cardH: 290, radius: 245, perspective: 720, stageH: 340 };
}

export const CorporateApplicationsCarousel: React.FC = () => {
  const stageRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const inView = useInView(stageRef, { once: true, amount: 0.2 });
  const isRevealed = Boolean(shouldReduceMotion || inView);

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
    }, 4000);
  }, []);

  useEffect(() => {
    return () => {
      if (resumeTimerRef.current !== null) {
        window.clearTimeout(resumeTimerRef.current);
      }
    };
  }, []);

  // Auto-scroll one by one; pause on hover/focus/interaction
  useEffect(() => {
    if (shouldReduceMotion || isPaused || isUserInteracting) return;
    const id = window.setInterval(() => {
      setRotationIndex((prev) => prev + 1);
    }, 3200);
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
    setIsPaused(true);
    touchStartX.current = e.touches[0].clientX;
    touchEndX.current = null;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    setIsPaused(false);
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

  const transitionStyle = shouldReduceMotion
    ? 'none'
    : 'transform 0.85s cubic-bezier(0.22, 1, 0.36, 1)';

  // Organic liquid/colloidal closed contour with smooth flowing curves
  const borderPathD =
    'M 30,8 C 74,1 126,1 170,8 C 191,11 196,26 195,54 C 198,104 198,156 195,206 C 196,234 191,249 170,252 C 126,259 74,259 30,252 C 9,249 4,234 5,206 C 2,156 2,104 5,54 C 4,26 9,11 30,8 Z';

  return (
    <div
      ref={stageRef}
      className="relative w-full overflow-hidden select-none"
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
      {/* 3D Cylindrical Stage */}
      <div
        className="relative w-full flex items-center justify-center overflow-hidden"
        style={{
          height: `${metrics.stageH}px`,
          perspective: `${metrics.perspective}px`,
          perspectiveOrigin: '50% 50%',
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

            // Hide far/back cards cleanly so transparent center card stays unobstructed
            const panelOpacity = isActive ? 1 : isAdjacent ? 0.58 : 0;
            const panelFilter = isActive ? 'blur(0px)' : 'blur(1px)';

            return (
              <div
                key={app.id}
                role="group"
                aria-roledescription="slide"
                aria-label={`${idx + 1} of ${TOTAL}: ${app.title}`}
                aria-hidden={!isActive && !isAdjacent}
                onClick={() => {
                  if (isAdjacent) goToIndex(idx);
                }}
                className={`absolute inset-0 bg-transparent ${isAdjacent ? 'cursor-pointer' : ''}`}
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
                {/* Transparent Card with Animated Glowing Burgundy Border */}
                <div className="relative w-full h-full bg-transparent flex flex-col justify-center px-6 py-8 sm:px-7 sm:py-9">
                  {/* Animated SVG Burgundy Border Outline + Subtle Glow */}
                  <svg
                    viewBox="0 0 200 260"
                    preserveAspectRatio="none"
                    className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
                    style={{
                      filter: isActive
                        ? 'drop-shadow(0 0 8px rgba(128, 1, 31, 0.35))'
                        : 'drop-shadow(0 0 3px rgba(128, 1, 31, 0.18))',
                    }}
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id={`burgundyShine-${app.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#80011F" stopOpacity="0.95" />
                        <stop offset="50%" stopColor="#C81E4A" stopOpacity="1" />
                        <stop offset="100%" stopColor="#80011F" stopOpacity="0.9" />
                      </linearGradient>
                    </defs>

                    {/* Progressive Liquid Border Draw-In on Viewport Entry */}
                    <motion.path
                      d={borderPathD}
                      fill="none"
                      stroke={`url(#burgundyShine-${app.id})`}
                      strokeWidth={isActive ? '2.2' : '1.4'}
                      vectorEffect="non-scaling-stroke"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={
                        shouldReduceMotion
                          ? { pathLength: 1, opacity: 1 }
                          : { pathLength: 0, opacity: 0.25 }
                      }
                      animate={
                        isRevealed
                          ? { pathLength: 1, opacity: 1 }
                          : { pathLength: 0, opacity: 0.25 }
                      }
                      transition={{
                        pathLength: {
                          duration: shouldReduceMotion ? 0 : 1.05,
                          delay: shouldReduceMotion ? 0 : idx * 0.06,
                          ease: [0.22, 1, 0.36, 1],
                        },
                        opacity: { duration: 0.35 },
                      }}
                    />

                    {/* Subtle Animated Shining Highlight Traveling Along Active Border */}
                    {isActive && !shouldReduceMotion && isRevealed && (
                      <motion.path
                        d={borderPathD}
                        fill="none"
                        stroke="#F47292"
                        strokeWidth="2.4"
                        vectorEffect="non-scaling-stroke"
                        strokeLinecap="round"
                        strokeDasharray="65 860"
                        animate={{ strokeDashoffset: [0, -925] }}
                        transition={{ duration: 4.2, repeat: Infinity, ease: 'linear' }}
                      />
                    )}
                  </svg>

                  {/* Minimal Card Content (No Icon Bg/Border, No Shadows, No Counters) */}
                  <div className="relative z-10 space-y-3 text-left">
                    <Icon className="w-6 h-6 text-[#80011F] stroke-[1.75]" aria-hidden="true" />
                    <div className="w-8 h-0.5 bg-[#80011F]/65 rounded-full" aria-hidden="true" />
                    <h3 className="font-heading font-extrabold text-lg sm:text-xl text-charcoal-900 leading-snug">
                      {app.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-charcoal-600 leading-relaxed">
                      {app.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Minimal Left / Right Navigation Buttons */}
        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous corporate application"
          className="absolute left-1 sm:left-2 top-1/2 -translate-y-1/2 z-30 w-9 h-9 rounded-full border border-[#80011F]/30 bg-white/80 hover:bg-[#80011F] text-[#80011F] hover:text-white flex items-center justify-center transition-colors duration-200 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={goNext}
          aria-label="Next corporate application"
          className="absolute right-1 sm:right-2 top-1/2 -translate-y-1/2 z-30 w-9 h-9 rounded-full border border-[#80011F]/30 bg-white/80 hover:bg-[#80011F] text-[#80011F] hover:text-white flex items-center justify-center transition-colors duration-200 cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default CorporateApplicationsCarousel;
