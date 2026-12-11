import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useMotionValue,
  useTransform,
  useSpring,
  useReducedMotion,
  MotionValue,
} from 'framer-motion';
import { PackageCheck, MessageSquareQuote } from 'lucide-react';
import { AEROSOFT_COLOURS, AeroSoftColour } from '@/data/aerosoftPolo';

interface AeroSoftColoursSectionProps {
  onQuoteClick: () => void;
}

const TOTAL_COLOURS = AEROSOFT_COLOURS.length; // 20
const START_ANGLE = -82; // Symmetrical physical fan arc (-82° to +82°)
const END_ANGLE = 82;
const ANGLE_STEP = (END_ANGLE - START_ANGLE) / (TOTAL_COLOURS - 1);

interface FanFeatherProps {
  colour: AeroSoftColour;
  index: number;
  orientation: 'up' | 'down';
  isSelected: boolean;
  isActivePreview: boolean;
  progress: MotionValue<number>;
  shouldReduceMotion: boolean | null;
  onSelect: (colour: AeroSoftColour) => void;
  onHoverStart: (colour: AeroSoftColour) => void;
  onHoverEnd: () => void;
}

const FanFeather: React.FC<FanFeatherProps> = ({
  colour,
  index,
  orientation,
  isSelected,
  isActivePreview,
  progress,
  shouldReduceMotion,
  onSelect,
  onHoverStart,
  onHoverEnd,
}) => {
  // Desktop ("up"): fans upward from bottom-center pivot (-82° left -> +82° right)
  // Mobile ("down"): fans downward from top-center pivot (+82° left -> -82° right)
  const targetDeg =
    orientation === 'up'
      ? START_ANGLE + index * ANGLE_STEP
      : -(START_ANGLE + index * ANGLE_STEP);
  const initialDeg = orientation === 'up' ? START_ANGLE : -START_ANGLE;

  const startAt = (index / (TOTAL_COLOURS - 1)) * 0.42;
  const endAt = Math.min(1, startAt + 0.58);

  const animatedRotate = useTransform(
    progress,
    [0, startAt, endAt, 1],
    [initialDeg, initialDeg, targetDeg, targetDeg]
  );
  const animatedRotateX = useTransform(
    progress,
    [0, startAt, endAt, 1],
    [orientation === 'up' ? 16 : -16, orientation === 'up' ? 16 : -16, 0, 0]
  );
  const animatedOpacity = useTransform(
    progress,
    [0, startAt, Math.min(1, startAt + 0.2)],
    [0.5, 0.72, 1]
  );

  const isElevated = isActivePreview || isSelected;
  const zIndex = isActivePreview ? 45 : isSelected ? 35 : index + 5;
  const isLightSwatch = colour.swatchHex.toUpperCase() === '#F3F4F6';

  return (
    <motion.div
      style={{
        position: 'absolute',
        left: '50%',
        ...(orientation === 'up'
          ? { bottom: '18px', transformOrigin: '50% calc(100% - 14px)' }
          : { top: '14px', transformOrigin: '50% 14px' }),
        rotate: shouldReduceMotion ? targetDeg : animatedRotate,
        rotateX: shouldReduceMotion ? 0 : animatedRotateX,
        opacity: shouldReduceMotion ? 1 : animatedOpacity,
        zIndex,
        transformStyle: 'preserve-3d',
      }}
      className={
        orientation === 'up'
          ? '-ml-[26px] xl:-ml-[30px] w-[52px] xl:w-[60px] h-[235px] xl:h-[275px]'
          : '-ml-[19px] sm:-ml-[23px] w-[38px] sm:w-[46px] h-[185px] sm:h-[225px]'
      }
    >
      <motion.button
        type="button"
        role="listitem"
        aria-label={`${colour.name} (${colour.swatchHex})`}
        aria-pressed={isSelected}
        data-colour-hex={colour.swatchHex}
        data-colour-name={colour.name}
        onClick={() => onSelect(colour)}
        onMouseEnter={() => onHoverStart(colour)}
        onMouseLeave={onHoverEnd}
        onFocus={() => onHoverStart(colour)}
        onBlur={onHoverEnd}
        animate={
          shouldReduceMotion
            ? undefined
            : {
                y: isElevated ? (orientation === 'up' ? -14 : 12) : 0,
                scale: isElevated ? 1.05 : 1,
              }
        }
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className={`relative w-full h-full cursor-pointer flex overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-burgundy-700 ${
          orientation === 'up'
            ? 'flex-col rounded-2xl'
            : 'flex-col-reverse rounded-2xl'
        }`}
        style={{
          boxShadow: isElevated
            ? '0 14px 28px rgba(0,0,0,0.28), 0 2px 6px rgba(0,0,0,0.14)'
            : '0 4px 12px rgba(0,0,0,0.16), 0 1px 3px rgba(0,0,0,0.10)',
          border: isLightSwatch ? '1px solid rgba(156,163,175,0.55)' : '1px solid rgba(255,255,255,0.22)',
        }}
      >
        {/* Physical Colour Swatch Body (76% of blade) */}
        <span
          className="relative w-full flex-1 block"
          style={{ backgroundColor: colour.swatchHex }}
        >
          {/* Subtle 3D fabric sheen & layered depth */}
          <span
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(90deg, rgba(255,255,255,0.20) 0%, rgba(255,255,255,0.03) 42%, rgba(0,0,0,0.14) 100%)',
            }}
            aria-hidden="true"
          />
        </span>

        {/* White Swatch Card Handle / Pivot Base (24% of blade, matching Reference Image 1) */}
        <span
          className="w-full h-[24%] bg-gradient-to-b from-[#FFFFFF] to-[#F3EFEA] border-t border-charcoal-200/50 block shrink-0"
          aria-hidden="true"
        />
      </motion.button>
    </motion.div>
  );
};

export const AeroSoftColoursSection: React.FC<AeroSoftColoursSectionProps> = ({
  onQuoteClick,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const [selectedColour, setSelectedColour] = useState<AeroSoftColour>(AEROSOFT_COLOURS[0]);
  const [hoveredColour, setHoveredColour] = useState<AeroSoftColour | null>(null);

  const displayColour = hoveredColour ?? selectedColour;

  // Hysteresis-based scroll-linked progress:
  // Opens progressively as section enters, stays 100% open while in viewport,
  // reverses smoothly when scrolling up, and resets only on full viewport exit.
  const rawProgress = useMotionValue(shouldReduceMotion ? 1 : 0);
  const smoothProgress = useSpring(rawProgress, {
    stiffness: 130,
    damping: 24,
    mass: 0.5,
  });

  const isIntersectingRef = useRef(false);

  const updateScrollProgress = useCallback(() => {
    if (shouldReduceMotion) {
      rawProgress.set(1);
      return;
    }
    const el = sectionRef.current;
    if (!el) return;

    if (!isIntersectingRef.current) {
      rawProgress.set(0);
      return;
    }

    const rect = el.getBoundingClientRect();
    const vh = window.innerHeight || 800;

    // Entry ramp: rect.top from vh * 0.95 -> vh * 0.62 maps to 0 -> 1
    // Once rect.top <= vh * 0.62 and section is still in viewport (rect.bottom > 24), lock at 1
    if (rect.bottom <= 24 || rect.top >= vh * 0.98) {
      rawProgress.set(0);
    } else if (rect.top <= vh * 0.62) {
      rawProgress.set(1);
    } else {
      const p = (vh * 0.98 - rect.top) / (vh * 0.36);
      rawProgress.set(Math.max(0, Math.min(1, p)));
    }
  }, [rawProgress, shouldReduceMotion]);

  useEffect(() => {
    if (shouldReduceMotion) {
      rawProgress.set(1);
      return;
    }
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isIntersectingRef.current = entry.isIntersecting;
        updateScrollProgress();
      },
      { threshold: [0, 0.04], rootMargin: '0px 0px -24px 0px' }
    );

    observer.observe(el);
    window.addEventListener('scroll', updateScrollProgress, { passive: true });
    window.addEventListener('resize', updateScrollProgress, { passive: true });
    updateScrollProgress();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', updateScrollProgress);
      window.removeEventListener('resize', updateScrollProgress);
    };
  }, [rawProgress, shouldReduceMotion, updateScrollProgress]);

  // Dynamic section background and subtle border glow reflecting the selected colour
  const tintedBackground = `color-mix(in srgb, ${displayColour.swatchHex} 18%, #FFFDF9 82%)`;
  const borderGlowStyle = {
    backgroundColor: tintedBackground,
    boxShadow: `inset 0 0 56px color-mix(in srgb, ${displayColour.swatchHex} 22%, transparent)`,
    borderColor: `color-mix(in srgb, ${displayColour.swatchHex} 38%, transparent)`,
  };

  return (
    <section
      ref={sectionRef}
      id="aerosoft-colours"
      aria-labelledby="aerosoft-colours-heading"
      style={borderGlowStyle}
      className="relative py-14 sm:py-16 lg:py-20 lg:min-h-[calc(100svh-72px)] flex items-center border-y transition-all duration-500 overflow-hidden select-none"
    >
      {/* Subtle Top & Bottom Border Shine Reflecting Selected Colour */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] transition-all duration-500"
        style={{
          background: `linear-gradient(90deg, transparent 5%, ${displayColour.swatchHex}99 50%, transparent 95%)`,
          boxShadow: `0 0 18px ${displayColour.swatchHex}66`,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] transition-all duration-500"
        style={{
          background: `linear-gradient(90deg, transparent 5%, ${displayColour.swatchHex}99 50%, transparent 95%)`,
          boxShadow: `0 0 18px ${displayColour.swatchHex}66`,
        }}
      />

      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-12 items-center">
          {/* ========================================================================
              DESKTOP FAN (lg+): Expanded Prominent Physical 20-Colour Peacock Fan on Left
              ======================================================================== */}
          <div className="hidden lg:flex lg:col-span-6 justify-center items-end pt-8 pb-4">
            <div
              className="relative w-[560px] xl:w-[640px] h-[320px] xl:h-[360px] flex items-end justify-center lg:scale-110 xl:scale-[1.18] origin-bottom"
              style={{ perspective: '1200px' }}
              role="list"
              aria-label="20 AeroSoft Polo T-Shirt Colours"
            >
              {AEROSOFT_COLOURS.map((colour, idx) => (
                <FanFeather
                  key={`desktop-${colour.number}`}
                  colour={colour}
                  index={idx}
                  orientation="up"
                  isSelected={selectedColour.number === colour.number}
                  isActivePreview={displayColour.number === colour.number}
                  progress={smoothProgress}
                  shouldReduceMotion={shouldReduceMotion}
                  onSelect={setSelectedColour}
                  onHoverStart={setHoveredColour}
                  onHoverEnd={() => setHoveredColour(null)}
                />
              ))}

              {/* Metallic Swatch-Deck Pivot Rivet Pin (Matching Reference Image 1, No TeesZone Logo) */}
              <div
                className="relative z-[60] mb-[22px] w-6 h-6 rounded-full pointer-events-none shadow-[0_2px_6px_rgba(0,0,0,0.35),inset_0_1px_2px_rgba(255,255,255,0.85)] border border-charcoal-400/70"
                style={{
                  background:
                    'radial-gradient(circle at 35% 30%, #FFFFFF 0%, #D1D5DB 45%, #6B7280 100%)',
                }}
                aria-hidden="true"
              />
            </div>
          </div>

          {/* ========================================================================
              MOBILE & TABLET FAN (< lg): Top-Anchored Physical Semicircular Fan
              ======================================================================== */}
          <div className="lg:hidden -mt-12 sm:-mt-16 flex justify-center">
            <div
              className="relative w-full max-w-[400px] sm:max-w-[500px] h-[220px] sm:h-[260px] flex items-start justify-center overflow-visible"
              style={{ perspective: '950px' }}
              role="list"
              aria-label="20 AeroSoft Polo T-Shirt Colours"
            >
              {AEROSOFT_COLOURS.map((colour, idx) => (
                <FanFeather
                  key={`mobile-${colour.number}`}
                  colour={colour}
                  index={idx}
                  orientation="down"
                  isSelected={selectedColour.number === colour.number}
                  isActivePreview={displayColour.number === colour.number}
                  progress={smoothProgress}
                  shouldReduceMotion={shouldReduceMotion}
                  onSelect={setSelectedColour}
                  onHoverStart={setHoveredColour}
                  onHoverEnd={() => setHoveredColour(null)}
                />
              ))}

              {/* Metallic Pivot Rivet Pin */}
              <div
                className="relative z-[60] mt-[18px] w-5 h-5 rounded-full pointer-events-none shadow-[0_2px_5px_rgba(0,0,0,0.35),inset_0_1px_2px_rgba(255,255,255,0.85)] border border-charcoal-400/70"
                style={{
                  background:
                    'radial-gradient(circle at 35% 30%, #FFFFFF 0%, #D1D5DB 45%, #6B7280 100%)',
                }}
                aria-hidden="true"
              />
            </div>
          </div>

          {/* ========================================================================
              RIGHT COLUMN (Desktop) / LOWER STACK (Mobile): Heading, Description, Swatch & Action Icons
              ======================================================================== */}
          <div className="lg:col-span-6 lg:pl-10 xl:pl-12 lg:border-l lg:border-charcoal-200/80 text-center lg:text-left space-y-5">
            <div className="space-y-2.5 max-w-xl mx-auto lg:mx-0">
              <h2
                id="aerosoft-colours-heading"
                className="text-2xl sm:text-3xl xl:text-[38px] font-heading font-extrabold text-charcoal-900 leading-[1.14] tracking-tight"
              >
                Explore 20 Colours of
                <br />
                <span className="text-burgundy-700">AeroSoft Polo T-Shirts</span>
              </h2>
              <p className="text-sm sm:text-base text-charcoal-600 leading-relaxed">
                Reference shades visually matched to the AeroSoft Polo brochure swatch sheet. Colour
                availability is subject to active production batch and stock confirmation.
              </p>
            </div>

            {/* Selected Colour Details + Action Icons (Icons below name/HEX on mobile, inline on desktop) */}
            <div className="flex flex-col lg:flex-row lg:flex-wrap items-center lg:items-center justify-center lg:justify-start gap-4 sm:gap-5 pt-1">
              <div className="flex items-center gap-4">
                <div
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-4 border-white shadow-[0_10px_26px_rgba(0,0,0,0.13)] ring-1 ring-charcoal-200/50 transition-colors duration-300 shrink-0"
                  style={{ backgroundColor: displayColour.swatchHex }}
                  aria-hidden="true"
                />

                <div className="w-px h-12 bg-charcoal-300/70 shrink-0" aria-hidden="true" />

                <div className="text-left min-w-[140px]">
                  <span
                    className="block text-lg sm:text-xl font-heading font-extrabold text-charcoal-900 leading-tight transition-opacity duration-200"
                    data-testid="selected-colour-name"
                  >
                    {displayColour.name}
                  </span>
                  <span
                    className="block text-sm sm:text-base font-mono font-semibold text-charcoal-500 mt-0.5 uppercase tracking-wide"
                    data-testid="selected-colour-hex"
                  >
                    {displayColour.swatchHex}
                  </span>
                </div>
              </div>

              {/* Compact Meaningful Action Icons (Positioned Below Name/HEX on Mobile) */}
              <div className="flex items-center justify-center gap-3 lg:ml-2" data-testid="colour-action-icons">
                <Link
                  to={`/contact?product=Corporate%20Polo%20T-shirts&mode=sample&colour=${encodeURIComponent(displayColour.name)}`}
                  aria-label={`Request Paid Sample (${displayColour.name})`}
                  title={`Request Paid Sample (${displayColour.name})`}
                  className="w-11 h-11 rounded-full bg-burgundy-700 hover:bg-burgundy-800 text-white shadow-soft hover:scale-105 active:scale-95 transition-all flex items-center justify-center"
                >
                  <PackageCheck className="w-5 h-5" />
                </Link>

                <button
                  type="button"
                  onClick={onQuoteClick}
                  aria-label={`Get Bulk Quote for ${displayColour.name}`}
                  title={`Get Bulk Quote for ${displayColour.name}`}
                  className="w-11 h-11 rounded-full bg-white hover:bg-burgundy-50 text-burgundy-700 border border-burgundy-700/40 shadow-2xs hover:scale-105 active:scale-95 transition-all flex items-center justify-center cursor-pointer"
                >
                  <MessageSquareQuote className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AeroSoftColoursSection;
