import React, { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { ShieldCheck, Droplets, Feather, Sun } from 'lucide-react';
import { AEROSOFT_FEATURES, AeroSoftFeature } from '@/data/aerosoftPolo';

const FEATURE_ICONS = {
  shield: ShieldCheck,
  droplets: Droplets,
  feather: Feather,
  sun: Sun,
} as const;

const FeatureIconMedallion: React.FC<{ iconKey: AeroSoftFeature['icon'] }> = ({ iconKey }) => {
  const Icon = FEATURE_ICONS[iconKey];
  return (
    <div
      className="w-10 h-10 sm:w-12 sm:h-12 lg:w-13 lg:h-13 rounded-full shrink-0 flex items-center justify-center bg-gradient-to-br from-[#FFF9FA] via-[#FCECEF] to-[#F7D7DF] border border-white/90 shadow-[0_8px_20px_rgba(128,1,31,0.14),inset_0_1px_2px_rgba(255,255,255,0.9)]"
      aria-hidden="true"
    >
      <Icon className="w-5 h-5 sm:w-5.5 sm:h-5.5 lg:w-6 lg:h-6 text-[#80011F] stroke-[1.9]" />
    </div>
  );
};

interface FeatureBlockProps {
  feature: AeroSoftFeature;
  align?: 'left' | 'right';
  delay: number;
  isRevealed: boolean;
  shouldReduceMotion: boolean | null;
}

const FeaturePoint: React.FC<FeatureBlockProps> = ({
  feature,
  align = 'left',
  delay,
  isRevealed,
  shouldReduceMotion,
}) => {
  return (
    <motion.div
      initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0.15, y: 14 }}
      animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0.15, y: 14 }}
      transition={{
        duration: shouldReduceMotion ? 0 : 0.7,
        delay: shouldReduceMotion ? 0 : delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={`flex flex-col sm:flex-row items-start gap-2.5 sm:gap-3.5 text-left ${
        align === 'right' ? 'lg:flex-row-reverse lg:text-right' : ''
      }`}
    >
      <FeatureIconMedallion iconKey={feature.icon} />
      <div className="w-full min-w-0 space-y-0.5 sm:space-y-1">
        <h3 className="font-heading font-extrabold text-sm sm:text-lg lg:text-xl text-charcoal-900 leading-tight">
          {feature.title}
        </h3>
        <span className="block font-heading font-extrabold text-[10px] min-[390px]:text-[11px] sm:text-[13px] uppercase tracking-normal sm:tracking-wider text-[#80011F] leading-snug break-words">
          {feature.subtitle}
        </span>
        <p className="hidden sm:block text-xs sm:text-sm text-charcoal-600 leading-relaxed font-normal break-words">
          {feature.description}
        </p>
      </div>
    </motion.div>
  );
};

export const AeroSoftFabricShowcase: React.FC = () => {
  const stageRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const inView = useInView(stageRef, { once: true, amount: 0.2 });
  const isRevealed = Boolean(shouldReduceMotion || inView);

  const germShield = AEROSOFT_FEATURES[0];
  const aeroDry = AEROSOFT_FEATURES[1];
  const ultraSoft = AEROSOFT_FEATURES[2];
  const uvProtection = AEROSOFT_FEATURES[3];

  return (
    <section
      aria-labelledby="aerosoft-features-heading"
      className="relative w-full py-12 sm:py-16 lg:py-20 flex flex-col justify-center overflow-hidden bg-gradient-to-b from-[#FAF7F2] via-[#FFFDF9] to-[#FAF6F4] border-y border-burgundy-100/60 select-none"
    >
      {/* Subtle Ambient Soft Pink Center Glow Behind Product */}
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] sm:w-[460px] lg:w-[580px] h-[340px] sm:h-[460px] lg:h-[580px] rounded-full bg-[radial-gradient(circle,rgba(128,1,31,0.08)_0%,rgba(248,221,227,0.22)_42%,transparent_72%)] pointer-events-none z-0"
        aria-hidden="true"
      />

      <div
        ref={stageRef}
        className="relative z-10 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8"
      >
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-10 lg:mb-12">
          <h2
            id="aerosoft-features-heading"
            className="text-2xl sm:text-4xl lg:text-[44px] font-heading font-black tracking-tight text-charcoal-900 leading-[1.12]"
          >
            <span className="italic text-[#80011F]">AeroSoft</span> Micro Polyester Features
          </h2>

          <p className="hidden sm:block text-xs sm:text-sm lg:text-base text-charcoal-600 mt-2 max-w-2xl mx-auto leading-relaxed">
            Brochure-specified fabric properties engineered for corporate office staff, hospitality
            crews, retail teams, and everyday branded uniform wear.
          </p>
        </div>

        {/* ========================================================================
            SYMMETRICAL COMPOSITION (Desktop & Mobile):
            - Two Feature Blocks Above Central T-Shirt
            - Centered T-Shirt with Circular Frame & Pedestal
            - Two Feature Blocks Below Central T-Shirt
            ======================================================================== */}
        <div className="relative w-full max-w-[1040px] mx-auto space-y-6 sm:space-y-8">
          {/* TOP ROW: Two Features Above Central T-Shirt */}
          <div className="grid grid-cols-2 gap-4 sm:gap-10 lg:gap-20 items-start relative z-20">
            <div className="max-w-xs">
              <FeaturePoint
                feature={germShield}
                delay={0.35}
                isRevealed={isRevealed}
                shouldReduceMotion={shouldReduceMotion}
              />
            </div>
            <div className="max-w-xs justify-self-end">
              <FeaturePoint
                feature={ultraSoft}
                align="right"
                delay={0.45}
                isRevealed={isRevealed}
                shouldReduceMotion={shouldReduceMotion}
              />
            </div>
          </div>

          {/* CENTER STAGE: Horizontally & Vertically Centered T-Shirt + Circular Frame */}
          <div className="relative flex flex-col items-center justify-center py-2 sm:py-4">
            {/* Subtle Curved Connector Lines Associating Top & Bottom Features with Central T-Shirt */}
            <svg
              className="hidden sm:block absolute inset-0 w-full h-full pointer-events-none z-[4] overflow-visible"
              viewBox="0 0 800 320"
              fill="none"
              aria-hidden="true"
            >
              {/* Top-Left -> Upper Left Chest */}
              <motion.path
                d="M 185 -10 Q 250 45 335 88"
                stroke="#80011F"
                strokeWidth="1.5"
                strokeOpacity="0.45"
                initial={shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
                animate={isRevealed ? { pathLength: 1 } : { pathLength: 0 }}
                transition={{ duration: 0.7, delay: 0.55, ease: 'easeOut' }}
              />
              {/* Top-Right -> Upper Right Shoulder */}
              <motion.path
                d="M 615 -10 Q 550 45 465 88"
                stroke="#80011F"
                strokeWidth="1.5"
                strokeOpacity="0.45"
                initial={shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
                animate={isRevealed ? { pathLength: 1 } : { pathLength: 0 }}
                transition={{ duration: 0.7, delay: 0.62, ease: 'easeOut' }}
              />
              {/* Bottom-Left -> Lower Left Torso */}
              <motion.path
                d="M 185 330 Q 250 275 338 232"
                stroke="#80011F"
                strokeWidth="1.5"
                strokeOpacity="0.45"
                initial={shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
                animate={isRevealed ? { pathLength: 1 } : { pathLength: 0 }}
                transition={{ duration: 0.7, delay: 0.7, ease: 'easeOut' }}
              />
              {/* Bottom-Right -> Lower Right Weave */}
              <motion.path
                d="M 615 330 Q 550 275 462 232"
                stroke="#80011F"
                strokeWidth="1.5"
                strokeOpacity="0.45"
                initial={shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
                animate={isRevealed ? { pathLength: 1 } : { pathLength: 0 }}
                transition={{ duration: 0.7, delay: 0.78, ease: 'easeOut' }}
              />
            </svg>

            <div className="relative flex flex-col items-center justify-end w-[220px] sm:w-[300px] lg:w-[340px] h-[250px] sm:h-[340px] lg:h-[380px]">
              {/* Circular Burgundy Background Frame Behind T-Shirt */}
              <div
                className="absolute left-1/2 top-[46%] -translate-x-1/2 -translate-y-1/2 w-[180px] sm:w-[250px] lg:w-[290px] h-[180px] sm:h-[250px] lg:h-[290px] pointer-events-none z-[5]"
                aria-hidden="true"
              >
                <div className="w-full h-full rounded-full bg-gradient-to-br from-[#DA97A3]/85 via-[#A53B52]/90 to-[#78021E] shadow-[0_18px_42px_rgba(128,1,31,0.22)] ring-4 ring-white/80" />

                {/* 3D Orbit Ring */}
                <svg
                  viewBox="0 0 400 400"
                  className="absolute -inset-5 sm:-inset-6 w-[calc(100%+40px)] sm:w-[calc(100%+48px)] h-[calc(100%+40px)] sm:h-[calc(100%+48px)]"
                >
                  <ellipse
                    cx="200"
                    cy="200"
                    rx="184"
                    ry="78"
                    transform="rotate(-24 200 200)"
                    fill="none"
                    stroke="#F7CED7"
                    strokeOpacity="0.65"
                    strokeWidth="2.1"
                  />
                  {!shouldReduceMotion && (
                    <motion.ellipse
                      cx="200"
                      cy="200"
                      rx="184"
                      ry="78"
                      transform="rotate(-24 200 200)"
                      fill="none"
                      stroke="#FFF5F7"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeDasharray="100 800"
                      animate={{ strokeDashoffset: [0, -900] }}
                      transition={{ duration: 6.5, repeat: Infinity, ease: 'linear' }}
                    />
                  )}
                </svg>
              </div>

              {/* Pedestal Disc Directly Beneath T-Shirt */}
              <img
                src="/assets/images/products/aerosoft-pedestal.webp"
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                className="relative z-[10] w-[170px] sm:w-[240px] lg:w-[270px] h-auto object-contain drop-shadow-[0_12px_20px_rgba(88,8,25,0.18)] pointer-events-none"
              />

              {/* Centered Floating 3D White AeroSoft Polo */}
              <div
                className="absolute inset-x-0 bottom-[26px] sm:bottom-[38px] lg:bottom-[42px] flex items-end justify-center z-[16]"
                style={{ perspective: '1100px' }}
              >
                <motion.div
                  initial={
                    shouldReduceMotion
                      ? { opacity: 1, scale: 1, rotateY: 0 }
                      : { opacity: 0.75, scale: 1.07, rotateY: 180 }
                  }
                  animate={
                    isRevealed
                      ? { opacity: 1, scale: 1, rotateY: 0 }
                      : { opacity: 0.75, scale: 1.07, rotateY: 180 }
                  }
                  transition={{
                    duration: shouldReduceMotion ? 0 : 1.05,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  style={{ transformStyle: 'preserve-3d' }}
                  className="w-[175px] sm:w-[245px] lg:w-[275px]"
                >
                  <motion.div
                    animate={shouldReduceMotion ? undefined : { y: [0, -6, 0] }}
                    transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
                    style={{ transformStyle: 'preserve-3d' }}
                    className="relative"
                  >
                    {!shouldReduceMotion && (
                      <img
                        src="/assets/images/products/aerosoft-polo-white-3d.webp"
                        alt=""
                        aria-hidden="true"
                        loading="lazy"
                        decoding="async"
                        style={{
                          transform: 'rotateY(180deg)',
                          backfaceVisibility: 'hidden',
                          WebkitBackfaceVisibility: 'hidden',
                        }}
                        className="absolute inset-0 w-full h-auto object-contain brightness-90 contrast-90 saturate-75 drop-shadow-[0_16px_24px_rgba(68,6,21,0.2)] pointer-events-none"
                      />
                    )}
                    <img
                      src="/assets/images/products/aerosoft-polo-white-3d.webp"
                      alt="TeesZone White AeroSoft 100% Micro Polyester Polo Shirt"
                      loading="lazy"
                      decoding="async"
                      style={{
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                      }}
                      className="relative w-full h-auto object-contain drop-shadow-[0_18px_28px_rgba(68,6,21,0.26)]"
                    />
                  </motion.div>
                </motion.div>
              </div>

              {/* Circular Fabric Magnification Detail */}
              <motion.div
                initial={shouldReduceMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.72 }}
                animate={isRevealed ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.72 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.55, delay: shouldReduceMotion ? 0 : 0.75 }}
                className="absolute right-1 sm:right-2 bottom-[28px] sm:bottom-[42px] z-[26]"
              >
                <div className="w-12 h-12 sm:w-18 sm:h-18 lg:w-20 lg:h-20 rounded-full overflow-hidden border-2 border-[#80011F] shadow-[0_8px_18px_rgba(65,5,20,0.28)] ring-2 ring-white/90 bg-white">
                  <img
                    src="/assets/images/products/aerosoft-fabric-closeup.webp"
                    alt="AeroSoft micro polyester magnified fabric weave"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover scale-110"
                  />
                </div>
              </motion.div>
            </div>
          </div>

          {/* BOTTOM ROW: Two Features Below Central T-Shirt */}
          <div className="grid grid-cols-2 gap-4 sm:gap-10 lg:gap-20 items-start relative z-20">
            <div className="max-w-xs">
              <FeaturePoint
                feature={aeroDry}
                delay={0.55}
                isRevealed={isRevealed}
                shouldReduceMotion={shouldReduceMotion}
              />
            </div>
            <div className="max-w-xs justify-self-end">
              <FeaturePoint
                feature={uvProtection}
                align="right"
                delay={0.65}
                isRevealed={isRevealed}
                shouldReduceMotion={shouldReduceMotion}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AeroSoftFabricShowcase;
