import React, { useState, useRef, useCallback } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useMotionValueEvent,
  useReducedMotion,
} from 'framer-motion';
import { Sparkles, Shirt, Users, Layers, Ruler, Clock, Package } from 'lucide-react';
import { ProductCategory } from '@/data/products';

interface SpecTechnique {
  name: string;
  description: string;
}

interface SpecCardCarousel3DProps {
  slug: ProductCategory;
  badge: string;
  heading: string;
  subtitle: string;
  techniques: SpecTechnique[];
}

function getCardIcons(slug: ProductCategory) {
  if (slug === 'sports-academics') return [Sparkles, Shirt, Users] as const;
  if (slug === 'school') return [Layers, Ruler, Sparkles] as const;
  return [Layers, Clock, Package] as const;
}

const LAYER_STYLES = [
  {
    background:
      'linear-gradient(135deg, rgba(255, 253, 249, 0.94) 0%, rgba(253, 242, 244, 0.78) 100%)',
    borderColor: 'rgba(128, 0, 32, 0.24)',
    activeBorderColor: 'rgba(128, 0, 32, 0.65)',
    iconColor: '#800020',
    glow: '0 18px 36px -10px rgba(128, 0, 32, 0.24), 0 0 24px rgba(212, 175, 55, 0.24)',
  },
  {
    background:
      'linear-gradient(135deg, rgba(255, 249, 238, 0.9) 0%, rgba(246, 230, 180, 0.72) 100%)',
    borderColor: 'rgba(201, 162, 39, 0.36)',
    activeBorderColor: 'rgba(201, 162, 39, 0.85)',
    iconColor: '#6B021C',
    glow: '0 20px 38px -10px rgba(184, 134, 11, 0.26), 0 0 26px rgba(212, 175, 55, 0.32)',
  },
  {
    background:
      'linear-gradient(135deg, rgba(229, 199, 107, 0.88) 0%, rgba(201, 162, 39, 0.78) 60%, rgba(128, 0, 32, 0.16) 100%)',
    borderColor: 'rgba(184, 134, 11, 0.45)',
    activeBorderColor: 'rgba(128, 0, 32, 0.6)',
    iconColor: '#4A0012',
    glow: '0 22px 42px -10px rgba(128, 0, 32, 0.28), 0 0 28px rgba(212, 175, 55, 0.36)',
  },
] as const;

export const SpecCardCarousel3D: React.FC<SpecCardCarousel3DProps> = ({
  slug,
  badge,
  heading,
  subtitle,
  techniques,
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = Boolean(useReducedMotion());
  const [activeIndex, setActiveIndex] = useState(0);

  const total = techniques.length;
  const icons = getCardIcons(slug);

  // Scroll-driven entrance as the section enters the viewport
  const { scrollYProgress: enterProgress } = useScroll({
    target: trackRef,
    offset: ['start 0.92', 'start 0.2'],
  });

  // Scroll-driven sequential card progression across the sticky track
  const { scrollYProgress: stageProgress } = useScroll({
    target: trackRef,
    offset: ['start 0.15', 'end 0.85'],
  });

  useMotionValueEvent(stageProgress, 'change', (latest) => {
    if (total <= 1) return;
    const clamped = Math.max(0, Math.min(0.9999, latest));
    const nextIdx = Math.min(total - 1, Math.floor(clamped * total));
    setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));
  });

  // Sequential bottom-up entrance transforms for the 3 glassmorphism layers
  const layer0Y = useTransform(enterProgress, [0, 0.45], [80, 0]);
  const layer0Opacity = useTransform(enterProgress, [0, 0.35], [0, 1]);
  const layer0Scale = useTransform(enterProgress, [0, 0.45], [0.88, 1]);

  const layer1Y = useTransform(enterProgress, [0.16, 0.68], [100, 0]);
  const layer1Opacity = useTransform(enterProgress, [0.16, 0.56], [0, 1]);
  const layer1Scale = useTransform(enterProgress, [0.16, 0.68], [0.88, 1]);

  const layer2Y = useTransform(enterProgress, [0.32, 0.92], [120, 0]);
  const layer2Opacity = useTransform(enterProgress, [0.32, 0.78], [0, 1]);
  const layer2Scale = useTransform(enterProgress, [0.32, 0.92], [0.88, 1]);

  const layerTransforms = [
    { y: layer0Y, opacity: layer0Opacity, scale: layer0Scale },
    { y: layer1Y, opacity: layer1Opacity, scale: layer1Scale },
    { y: layer2Y, opacity: layer2Opacity, scale: layer2Scale },
  ];

  const scrollToStep = useCallback(
    (idx: number) => {
      if (shouldReduceMotion || !trackRef.current) {
        setActiveIndex(idx);
        return;
      }
      const rect = trackRef.current.getBoundingClientRect();
      const docTop = rect.top + window.scrollY;
      const trackHeight = trackRef.current.offsetHeight;
      const vh = window.innerHeight;
      // Match stageProgress offset ['start 0.15', 'end 0.85']
      const startScroll = docTop - vh * 0.15;
      const endScroll = docTop + trackHeight - vh * 0.85;
      const targetFraction = (idx + 0.5) / total;
      const targetY = startScroll + (endScroll - startScroll) * targetFraction;
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    },
    [shouldReduceMotion, total]
  );

  // Desktop vertical offsets for the 3 isometric glass layers
  const desktopLayerOffsets = [-56, 0, 56];
  const mobileLayerOffsets = [-34, 0, 34];

  return (
    <div
      ref={trackRef}
      className={
        shouldReduceMotion
          ? 'relative w-full'
          : 'relative w-full min-h-[195vh] md:min-h-[225vh]'
      }
    >
      <div
        className={
          shouldReduceMotion
            ? 'w-full py-6 sm:py-10'
            : 'sticky top-14 sm:top-16 lg:top-20 min-h-[calc(100svh-3.5rem)] sm:min-h-[calc(100svh-4rem)] lg:min-h-[calc(100vh-5rem)] flex flex-col justify-center py-6 sm:py-8 lg:py-10'
        }
      >
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 xl:px-20">
          {/* Section Header — clean editorial eyebrow (no badge-style pill) */}
          <div className="max-w-3xl mb-6 sm:mb-8 lg:mb-10">
            <p className="text-xs font-heading uppercase tracking-[0.18em] text-burgundy-700">
              {badge}
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-[40px] font-heading text-charcoal-900 mt-1.5 tracking-tight leading-[1.15]">
              {heading}
            </h2>
            <p className="text-sm sm:text-base text-charcoal-600 mt-2 leading-relaxed">
              {subtitle}
            </p>
          </div>

          {/* DESKTOP & TABLET (md+) 2-Column Composition */}
          <div className="hidden md:grid md:grid-cols-12 items-center gap-6 lg:gap-10">
            {/* Left Side: 3D Layered Glassmorphism Stack */}
            <div className="md:col-span-5 relative flex items-center justify-center min-h-[340px] lg:min-h-[390px] select-none">
              {/* Soft Burgundy-Gold Ambient Glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute w-[300px] lg:w-[360px] h-[220px] lg:h-[260px] rounded-full blur-3xl opacity-80"
                style={{
                  background:
                    'radial-gradient(circle, rgba(212,175,55,0.22) 0%, rgba(128,0,32,0.14) 48%, transparent 75%)',
                }}
              />

              {/* Grounding Soft Elliptical Shadow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-6 lg:bottom-8 w-[220px] lg:w-[270px] h-[34px] rounded-full blur-xl opacity-60"
                style={{
                  background:
                    'radial-gradient(ellipse at center, rgba(128,0,32,0.22) 0%, rgba(201,162,39,0.16) 55%, transparent 80%)',
                }}
              />

              <div
                className="relative w-[260px] lg:w-[310px] h-[300px] lg:h-[340px] flex items-center justify-center"
                style={{ perspective: '1200px' }}
              >
                {techniques.slice(0, 3).map((tech, idx) => {
                  const Icon = icons[idx % icons.length];
                  const styleCfg = LAYER_STYLES[idx % LAYER_STYLES.length];
                  const isActive = activeIndex === idx;
                  const baseOffset = desktopLayerOffsets[idx] ?? 0;
                  const transform = layerTransforms[idx];

                  return (
                    <motion.div
                      key={tech.name}
                      style={{
                        y: shouldReduceMotion ? 0 : transform.y,
                        opacity: shouldReduceMotion ? 1 : transform.opacity,
                        scale: shouldReduceMotion ? 1 : transform.scale,
                        zIndex: 30 - idx * 5,
                      }}
                      className="absolute inset-0 flex items-center justify-center pointer-events-none"
                    >
                      <motion.button
                        type="button"
                        onClick={() => scrollToStep(idx)}
                        aria-label={`Focus ${tech.name}`}
                        animate={{
                          y: isActive ? baseOffset - 10 : baseOffset,
                          scale: isActive ? 1.05 : 0.97,
                        }}
                        transition={{
                          duration: 0.45,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        style={{
                          transformStyle: 'preserve-3d',
                          transform: 'rotateX(55deg) rotateZ(-42deg)',
                          background: styleCfg.background,
                          borderColor: isActive
                            ? styleCfg.activeBorderColor
                            : styleCfg.borderColor,
                          boxShadow: isActive
                            ? `${styleCfg.glow}, inset 0 1px 1px rgba(255,255,255,0.85)`
                            : '0 14px 28px -12px rgba(32,12,18,0.18), inset 0 1px 1px rgba(255,255,255,0.7)',
                        }}
                        className="pointer-events-auto relative w-[180px] h-[180px] lg:w-[215px] lg:h-[215px] rounded-[30px] border-[1.5px] backdrop-blur-md flex items-center justify-center cursor-pointer transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-burgundy-700"
                      >
                        {/* Specular Top-Edge Reflection */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-4 top-2 h-px bg-gradient-to-r from-transparent via-white/90 to-transparent"
                        />
                        {/* Subtle 3D Bottom Thickness Rim */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -bottom-[5px] inset-x-2 h-[5px] rounded-b-[24px] opacity-55"
                          style={{
                            background:
                              idx === 2
                                ? 'linear-gradient(90deg, rgba(168,125,25,0.7), rgba(128,0,32,0.35))'
                                : 'linear-gradient(90deg, rgba(212,175,55,0.45), rgba(128,0,32,0.2))',
                          }}
                        />

                        {/* Isometric Icon */}
                        <div
                          style={{
                            transform: 'rotateZ(42deg)',
                          }}
                          className="flex items-center justify-center"
                        >
                          <Icon
                            style={{ color: styleCfg.iconColor }}
                            className={`w-11 h-11 lg:w-13 lg:h-13 transition-transform duration-300 ${
                              isActive ? 'scale-110 stroke-[1.9]' : 'opacity-85 stroke-[1.65]'
                            }`}
                          />
                        </div>
                      </motion.button>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Center Connector Arc (Desktop lg+) */}
            <div
              aria-hidden="true"
              className="hidden lg:flex md:col-span-1 items-center justify-center h-[300px] relative select-none"
            >
              <svg
                viewBox="0 0 60 280"
                className="w-14 h-[270px] overflow-visible"
                fill="none"
              >
                <defs>
                  <linearGradient id={`arcGrad-${slug}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#800020" stopOpacity="0.25" />
                    <stop offset="50%" stopColor="#C9A227" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="#800020" stopOpacity="0.25" />
                  </linearGradient>
                </defs>
                <path
                  d="M 10 34 Q 52 140 10 246"
                  stroke={`url(#arcGrad-${slug})`}
                  strokeWidth="1.5"
                  fill="none"
                />
                {[
                  { cx: 24, cy: 52 },
                  { cx: 31, cy: 140 },
                  { cx: 24, cy: 228 },
                ].map((pt, idx) => {
                  const isActive = activeIndex === idx;
                  return (
                    <g key={idx}>
                      {isActive && (
                        <circle
                          cx={pt.cx}
                          cy={pt.cy}
                          r={10}
                          fill="rgba(212, 175, 55, 0.25)"
                        />
                      )}
                      <circle
                        cx={pt.cx}
                        cy={pt.cy}
                        r={isActive ? 5.5 : 3.5}
                        fill={isActive ? '#800020' : '#FFFDF9'}
                        stroke={isActive ? '#D4AF37' : '#C9A227'}
                        strokeWidth={isActive ? 2 : 1.5}
                      />
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Right Side: Three Vertically Arranged Content Cards */}
            <div className="md:col-span-7 lg:col-span-6 relative flex flex-col gap-3.5 lg:gap-4">
              {techniques.map((tech, idx) => {
                const Icon = icons[idx % icons.length];
                const isActive = activeIndex === idx;

                return (
                  <motion.button
                    key={tech.name}
                    type="button"
                    onClick={() => scrollToStep(idx)}
                    aria-pressed={isActive}
                    animate={
                      shouldReduceMotion
                        ? { opacity: isActive ? 1 : 0.72 }
                        : {
                            scale: isActive ? 1.02 : 0.94,
                            x: isActive ? -6 : 16,
                            opacity: isActive ? 1 : 0.56,
                            filter: isActive ? 'blur(0px)' : 'blur(1.5px)',
                          }
                    }
                    transition={{
                      duration: 0.45,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    style={{
                      zIndex: isActive ? 30 : 10,
                    }}
                    className={`w-full text-left rounded-2xl p-5 lg:p-6 flex items-start gap-4 lg:gap-5 cursor-pointer transition-shadow duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-burgundy-700 ${
                      isActive
                        ? 'bg-white border border-[#800020]/35 ring-1 ring-[#D4AF37]/45 shadow-[0_20px_44px_-14px_rgba(128,0,32,0.22),0_0_24px_rgba(212,175,55,0.16)]'
                        : 'bg-white/75 border border-burgundy-100/70 shadow-soft-sm'
                    }`}
                  >
                    <div
                      className={`w-12 h-12 lg:w-14 lg:h-14 rounded-2xl shrink-0 flex items-center justify-center transition-colors duration-300 ${
                        isActive
                          ? 'bg-gradient-to-br from-burgundy-50 to-[#FFF7ED] text-burgundy-700 border border-[#D4AF37]/50 shadow-2xs'
                          : 'bg-[#FAF5F6] text-burgundy-700/70 border border-burgundy-100/60'
                      }`}
                    >
                      <Icon className="w-6 h-6 stroke-[1.85]" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3
                        className={`font-heading text-base lg:text-lg leading-snug transition-colors duration-300 ${
                          isActive ? 'text-charcoal-900' : 'text-charcoal-700'
                        }`}
                      >
                        {tech.name}
                      </h3>
                      <p className="text-xs lg:text-sm text-charcoal-600 mt-1.5 leading-relaxed">
                        {tech.description}
                      </p>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* MOBILE (< md) Dedicated Responsive Layout */}
          <div className="md:hidden flex flex-col items-center space-y-5">
            {/* Compact 3D Glassmorphism Stack */}
            <div
              className="relative w-full max-w-[260px] h-[205px] flex items-center justify-center select-none"
              style={{ perspective: '900px' }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute w-[200px] h-[140px] rounded-full blur-2xl opacity-75"
                style={{
                  background:
                    'radial-gradient(circle, rgba(212,175,55,0.22) 0%, rgba(128,0,32,0.14) 55%, transparent 78%)',
                }}
              />

              {techniques.slice(0, 3).map((tech, idx) => {
                const Icon = icons[idx % icons.length];
                const styleCfg = LAYER_STYLES[idx % LAYER_STYLES.length];
                const isActive = activeIndex === idx;
                const baseOffset = mobileLayerOffsets[idx] ?? 0;
                const transform = layerTransforms[idx];

                return (
                  <motion.div
                    key={tech.name}
                    style={{
                      y: shouldReduceMotion ? 0 : transform.y,
                      opacity: shouldReduceMotion ? 1 : transform.opacity,
                      scale: shouldReduceMotion ? 1 : transform.scale,
                      zIndex: 30 - idx * 5,
                    }}
                    className="absolute inset-0 flex items-center justify-center pointer-events-none"
                  >
                    <motion.button
                      type="button"
                      onClick={() => scrollToStep(idx)}
                      aria-label={`Focus ${tech.name}`}
                      animate={{
                        y: isActive ? baseOffset - 6 : baseOffset,
                        scale: isActive ? 1.04 : 0.97,
                      }}
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      style={{
                        transformStyle: 'preserve-3d',
                        transform: 'rotateX(55deg) rotateZ(-42deg)',
                        background: styleCfg.background,
                        borderColor: isActive
                          ? styleCfg.activeBorderColor
                          : styleCfg.borderColor,
                        boxShadow: isActive
                          ? styleCfg.glow
                          : '0 10px 20px -8px rgba(32,12,18,0.16)',
                      }}
                      className="pointer-events-auto relative w-[122px] h-[122px] rounded-[22px] border-[1.5px] flex items-center justify-center cursor-pointer"
                    >
                      <div style={{ transform: 'rotateZ(42deg)' }}>
                        <Icon
                          style={{ color: styleCfg.iconColor }}
                          className={`w-8 h-8 ${isActive ? 'stroke-[1.9]' : 'opacity-85 stroke-[1.65]'}`}
                        />
                      </div>
                    </motion.button>
                  </motion.div>
                );
              })}
            </div>

            {/* Mobile Active Card + Softly Blurred Neighboring Cards Behind */}
            <div className="relative w-full min-h-[178px] flex items-center justify-center">
              {techniques.map((tech, idx) => {
                const Icon = icons[idx % icons.length];
                const isActive = activeIndex === idx;
                let offset = idx - activeIndex;
                if (offset > 1) offset -= total;
                if (offset < -1) offset += total;

                return (
                  <motion.button
                    key={tech.name}
                    type="button"
                    onClick={() => scrollToStep(idx)}
                    aria-pressed={isActive}
                    animate={
                      shouldReduceMotion
                        ? {
                            opacity: isActive ? 1 : 0,
                            scale: 1,
                            y: 0,
                          }
                        : {
                            opacity: isActive ? 1 : 0.38,
                            scale: isActive ? 1 : 0.93,
                            y: isActive ? 0 : offset * 14,
                            filter: isActive ? 'blur(0px)' : 'blur(2px)',
                          }
                    }
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    style={{
                      zIndex: isActive ? 30 : 10,
                      pointerEvents: isActive ? 'auto' : 'none',
                    }}
                    className={`absolute inset-x-0 rounded-2xl p-4 flex items-start gap-3.5 text-left ${
                      isActive
                        ? 'bg-white border border-[#800020]/35 ring-1 ring-[#D4AF37]/45 shadow-[0_16px_34px_-12px_rgba(128,0,32,0.22)]'
                        : 'bg-white/80 border border-burgundy-100/70'
                    }`}
                  >
                    <div className="w-11 h-11 rounded-xl shrink-0 flex items-center justify-center bg-gradient-to-br from-burgundy-50 to-[#FFF7ED] text-burgundy-700 border border-[#D4AF37]/45">
                      <Icon className="w-5 h-5 stroke-[1.85]" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-heading text-sm text-charcoal-900 leading-snug">
                        {tech.name}
                      </h3>
                      <p className="text-xs text-charcoal-600 mt-1 leading-relaxed">
                        {tech.description}
                      </p>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* Mobile Progress Dots */}
            <div className="flex items-center justify-center gap-2 pt-1" role="tablist" aria-label="Specification items">
              {techniques.map((tech, idx) => {
                const isActive = activeIndex === idx;
                return (
                  <button
                    key={tech.name}
                    type="button"
                    onClick={() => scrollToStep(idx)}
                    aria-label={`View ${tech.name}`}
                    aria-selected={isActive}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                      isActive
                        ? 'w-6 bg-gradient-to-r from-burgundy-700 to-[#C9A227]'
                        : 'w-2 bg-burgundy-200 hover:bg-burgundy-300'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
