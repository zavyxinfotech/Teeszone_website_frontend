import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useScroll,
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
const START_ANGLE = -85.5; // Leftmost feather (-90 + 4.5)
const ANGLE_STEP = 9; // 20 * 9 = 180 deg semicircle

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
  // Desktop ("up"): fans upward from bottom-center hub (-85.5° left -> +85.5° right)
  // Mobile ("down"): fans downward from top-center edge (+85.5° left -> -85.5° right)
  const targetDeg =
    orientation === 'up'
      ? START_ANGLE + index * ANGLE_STEP
      : -(START_ANGLE + index * ANGLE_STEP);
  const initialDeg = orientation === 'up' ? START_ANGLE : -START_ANGLE;

  const startAt = (index / (TOTAL_COLOURS - 1)) * 0.45;
  const endAt = Math.min(1, startAt + 0.55);

  const animatedRotate = useTransform(
    progress,
    [0, startAt, endAt, 1],
    [initialDeg, initialDeg, targetDeg, targetDeg]
  );
  const animatedRotateX = useTransform(
    progress,
    [0, startAt, endAt, 1],
    [orientation === 'up' ? 18 : -18, orientation === 'up' ? 18 : -18, 0, 0]
  );
  const animatedOpacity = useTransform(
    progress,
    [0, startAt, Math.min(1, startAt + 0.22)],
    [0.45, 0.65, 1]
  );

  const isElevated = isActivePreview || isSelected;
  const zIndex = isActivePreview ? 45 : isSelected ? 35 : index + 5;

  return (
    <motion.div
      style={{
        position: 'absolute',
        left: '50%',
        ...(orientation === 'up'
          ? { bottom: 0, transformOrigin: '50% 100%' }
          : { top: 0, transformOrigin: '50% 0%' }),
        rotate: shouldReduceMotion ? targetDeg : animatedRotate,
        rotateX: shouldReduceMotion ? 0 : animatedRotateX,
        opacity: shouldReduceMotion ? 1 : animatedOpacity,
        zIndex,
        transformStyle: 'preserve-3d',
      }}
      className={
        orientation === 'up'
          ? '-ml-[22px] xl:-ml-[24px] w-[44px] xl:w-[48px] h-[215px] xl:h-[245px]'
          : '-ml-[17px] sm:-ml-[21px] w-[34px] sm:w-[42px] h-[168px] sm:h-[205px]'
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
                scale: isElevated ? 1.07 : 1,
              }
        }
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full h-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-burgundy-700"
        style={{
          backgroundColor: colour.swatchHex,
          clipPath:
            orientation === 'up'
              ? 'polygon(30% 100%, 70% 100%, 100% 3%, 95% 0%, 5% 0%, 0% 3%)'
              : 'polygon(30% 0%, 70% 0%, 100% 97%, 95% 100%, 5% 100%, 0% 97%)',
          boxShadow: isElevated
            ? '0 14px 28px rgba(0,0,0,0.28), inset 0 1px 0 rgba(255,255,255,0.35)'
            : '0 4px 12px rgba(0,0,0,0.16), inset 0 1px 0 rgba(255,255,255,0.2)',
        }}
      >
        {/* Subtle 3D fabric sheen & depth reflection */}
        <span
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(90deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.03) 45%, rgba(0,0,0,0.14) 100%)',
          }}
          aria-hidden="true"
        />
        {/* Crisp outer border for light swatches like White */}
        {colour.swatchHex.toUpperCase() === '#F3F4F6' && (
          <span
            className="absolute inset-0 pointer-events-none border border-charcoal-300/60"
            aria-hidden="true"
          />
        )}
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

  // Scroll-linked 3D peacock-fan progress: opens smoothly on scroll down, reverses on scroll up
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 0.92', 'center 0.52'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 26,
    mass: 0.45,
  });

  // Light-tinted section background derived from the active/hovered colour (8% tint over #FFFDF9)
  const tintedBackground = `color-mix(in srgb, ${displayColour.swatchHex} 8%, #FFFDF9 92%)`;

  return (
    <section
      ref={sectionRef}
      id="aerosoft-colours"
      aria-labelledby="aerosoft-colours-heading"
      style={{ backgroundColor: tintedBackground }}
      className="relative py-10 sm:py-14 lg:py-20 border-y border-burgundy-100/60 transition-colors duration-500 overflow-hidden select-none"
    >
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-12 items-center">
          {/* ========================================================================
              DESKTOP FAN (lg+): Semicircular 20-Colour Peacock Fan on Left
              ======================================================================== */}
          <div className="hidden lg:flex lg:col-span-6 justify-center items-end pt-6 pb-2">
            <div
              className="relative w-[470px] xl:w-[530px] h-[250px] xl:h-[280px] flex items-end justify-center"
              style={{ perspective: '1100px' }}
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

              {/* Center White Semicircular Hub with TeesZone Emblem */}
              <div
                className="relative z-[60] w-[112px] xl:w-[126px] h-[56px] xl:h-[63px] rounded-t-full bg-white shadow-[0_-6px_22px_rgba(0,0,0,0.14)] border border-b-0 border-charcoal-100 flex items-end justify-center pb-2.5 pointer-events-none"
                aria-hidden="true"
              >
                <img
                  src="/assets/logo/teeszone-emblem.webp"
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="w-8 h-8 xl:w-9 xl:h-9 object-contain"
                />
              </div>
            </div>
          </div>

          {/* ========================================================================
              MOBILE & TABLET FAN (< lg): Top-Anchored Downward Semicircular Fan
              ======================================================================== */}
          <div className="lg:hidden -mt-10 sm:-mt-14 flex justify-center">
            <div
              className="relative w-full max-w-[380px] sm:max-w-[460px] h-[195px] sm:h-[235px] flex items-start justify-center overflow-visible"
              style={{ perspective: '900px' }}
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

            {/* Selected Colour Details + Compact Action Icons */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 sm:gap-5 pt-1">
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

              {/* Compact Meaningful Action Icons Retaining Full CTA Functionality */}
              <div className="flex items-center gap-2.5 sm:ml-2">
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
