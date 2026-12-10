import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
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
  isHovered: boolean;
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
  isHovered,
  progress,
  shouldReduceMotion,
  onSelect,
  onHoverStart,
  onHoverEnd,
}) => {
  // Desktop ("up"): fans upward from bottom-center pivot (-85.5° left -> +85.5° right)
  // Mobile ("down"): fans downward from top-center pivot (+85.5° left -> -85.5° right)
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

  // Only active hover elevates slightly; resting selected state keeps all 20 feathers equal length
  const zIndex = isHovered ? 45 : isSelected ? 35 : index + 5;
  const isWhite = colour.swatchHex.toUpperCase() === '#F3F4F6';

  return (
    <motion.div
      style={{
        position: 'absolute',
        left: '50%',
        ...(orientation === 'up'
          ? { bottom: '12px', transformOrigin: '50% 92%' }
          : { top: '12px', transformOrigin: '50% 8%' }),
        rotate: shouldReduceMotion ? targetDeg : animatedRotate,
        rotateX: shouldReduceMotion ? 0 : animatedRotateX,
        opacity: shouldReduceMotion ? 1 : animatedOpacity,
        zIndex,
        transformStyle: 'preserve-3d',
      }}
      className={
        orientation === 'up'
          ? '-ml-[21px] xl:-ml-[23px] w-[42px] xl:w-[46px] h-[200px] xl:h-[224px]'
          : '-ml-[15px] sm:-ml-[18px] w-[30px] sm:w-[36px] h-[146px] sm:h-[176px]'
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
                y: isHovered ? (orientation === 'up' ? -9 : 9) : 0,
                scale: isHovered ? 1.03 : 1,
              }
        }
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className={`relative w-full h-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-burgundy-700 ${
          orientation === 'up'
            ? 'rounded-t-xl rounded-b-lg'
            : 'rounded-b-xl rounded-t-lg'
        }`}
        style={{
          backgroundColor: colour.swatchHex,
          boxShadow: isHovered
            ? '0 12px 24px rgba(0,0,0,0.24), inset 0 1px 0 rgba(255,255,255,0.35)'
            : isSelected
              ? '0 8px 18px rgba(128,1,31,0.22), inset 0 0 0 2px rgba(255,255,255,0.85)'
              : '0 3px 10px rgba(0,0,0,0.14), inset 0 1px 0 rgba(255,255,255,0.2)',
        }}
      >
        {/* Subtle 3D fabric sheen & depth reflection */}
        <span
          className={`absolute inset-0 pointer-events-none ${
            orientation === 'up'
              ? 'rounded-t-xl rounded-b-lg'
              : 'rounded-b-xl rounded-t-lg'
          }`}
          style={{
            background:
              'linear-gradient(90deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.03) 45%, rgba(0,0,0,0.14) 100%)',
          }}
          aria-hidden="true"
        />
        {/* Crisp outer border for light swatches like White */}
        {isWhite && (
          <span
            className={`absolute inset-0 pointer-events-none border border-charcoal-300/70 ${
              orientation === 'up'
                ? 'rounded-t-xl rounded-b-lg'
                : 'rounded-b-xl rounded-t-lg'
            }`}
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
  const [isInSection, setIsInSection] = useState(false);

  const displayColour = hoveredColour ?? selectedColour;

  // Section-level IntersectionObserver: opens on enter, stays open while inside, closes only on full exit
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsInSection(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsInSection(entry.isIntersecting);
        }
      },
      { threshold: 0.08 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const fanProgress = useSpring(isInSection ? 1 : 0, {
    stiffness: 110,
    damping: 22,
    mass: 0.65,
  });

  useEffect(() => {
    fanProgress.set(isInSection ? 1 : 0);
  }, [isInSection, fanProgress]);

  // Light-tinted section background derived from the active/hovered colour (8% tint over #FFFDF9)
  const tintedBackground = `color-mix(in srgb, ${displayColour.swatchHex} 8%, #FFFDF9 92%)`;

  return (
    <section
      ref={sectionRef}
      id="aerosoft-colours"
      aria-labelledby="aerosoft-colours-heading"
      style={{ backgroundColor: tintedBackground }}
      className="relative py-10 sm:py-14 lg:py-16 border-y border-burgundy-100/60 transition-colors duration-500 overflow-hidden select-none"
    >
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-12 items-center">
          {/* ========================================================================
              DESKTOP FAN (lg+): Semicircular 20-Colour Peacock Fan on Left (No Logo)
              ======================================================================== */}
          <div className="hidden lg:flex lg:col-span-6 justify-center items-end pt-4 pb-2">
            <div
              className="relative w-[460px] xl:w-[510px] h-[240px] xl:h-[268px] flex items-end justify-center"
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
                  isHovered={hoveredColour?.number === colour.number}
                  progress={fanProgress}
                  shouldReduceMotion={shouldReduceMotion}
                  onSelect={setSelectedColour}
                  onHoverStart={setHoveredColour}
                  onHoverEnd={() => setHoveredColour(null)}
                />
              ))}

              {/* Subtle Minimal Pivot Pin (Matches Reference Image 1 Rivet, No Logo) */}
              <div
                className="relative z-[60] mb-[18px] w-5 h-5 rounded-full bg-gradient-to-br from-white to-charcoal-200 border border-charcoal-300/80 shadow-[0_2px_6px_rgba(0,0,0,0.22)] pointer-events-none"
                aria-hidden="true"
              />
            </div>
          </div>

          {/* ========================================================================
              MOBILE & TABLET FAN (< lg): Top-Anchored Downward Semicircular Fan
              ======================================================================== */}
          <div className="lg:hidden -mt-10 sm:-mt-14 flex justify-center">
            <div
              className="relative w-full max-w-[340px] sm:max-w-[420px] h-[175px] sm:h-[210px] flex items-start justify-center overflow-visible"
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
                  isHovered={hoveredColour?.number === colour.number}
                  progress={fanProgress}
                  shouldReduceMotion={shouldReduceMotion}
                  onSelect={setSelectedColour}
                  onHoverStart={setHoveredColour}
                  onHoverEnd={() => setHoveredColour(null)}
                />
              ))}

              {/* Subtle Top Pivot Pin */}
              <div
                className="relative z-[60] mt-[16px] w-4 h-4 rounded-full bg-gradient-to-br from-white to-charcoal-200 border border-charcoal-300/80 shadow-[0_2px_6px_rgba(0,0,0,0.22)] pointer-events-none"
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

            {/* Selected Colour Details + Action Icons (Below on Mobile, Inline on Desktop) */}
            <div className="flex flex-col lg:flex-row items-center lg:items-center justify-center lg:justify-start gap-4 sm:gap-5 pt-1">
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

              {/* Compact Action Icons: Directly Below Colour Info on Mobile, Beside on Desktop */}
              <div className="flex items-center justify-center gap-3 lg:ml-2">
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
