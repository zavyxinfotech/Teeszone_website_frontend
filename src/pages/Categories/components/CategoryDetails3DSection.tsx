import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useInView,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'framer-motion';
import {
  Calendar,
  Clock,
  Layers,
  Package,
  Ruler,
  ShieldCheck,
  Shirt,
  Sparkles,
  Users,
} from 'lucide-react';
import { ProductCategory } from '@/data/products';
import { Button } from '@/components/common/Button';

export interface CategorySpecItem {
  label: string;
  value: string;
}

interface CategoryDetails3DSectionProps {
  slug: ProductCategory;
  heading: string;
  specs: CategorySpecItem[];
  ctaText: string;
  onCtaClick: () => void;
}

function getLayerIcons(slug: ProductCategory) {
  if (slug === 'sports-academics') return [Sparkles, Shirt, Users] as const;
  if (slug === 'school') return [Shirt, ShieldCheck, Layers] as const;
  return [Layers, Sparkles, Clock] as const;
}

function getSpecIcons(slug: ProductCategory) {
  if (slug === 'sports-academics') {
    return [Sparkles, Shirt, Ruler, Users, Package] as const;
  }
  if (slug === 'school') {
    return [Shirt, ShieldCheck, Ruler, Layers, Calendar] as const;
  }
  return [Layers, Sparkles, Package, Calendar, Clock] as const;
}

const LAYER_STYLES = [
  {
    surface:
      'linear-gradient(135deg, rgba(255, 255, 255, 0.92) 0%, rgba(253, 242, 244, 0.84) 55%, rgba(255, 247, 237, 0.88) 100%)',
    border: 'rgba(128, 0, 32, 0.22)',
    rim: '#E7D5D9',
    glow: 'rgba(128, 0, 32, 0.14)',
    iconColor: '#800020',
  },
  {
    surface:
      'linear-gradient(135deg, rgba(255, 253, 249, 0.92) 0%, rgba(254, 239, 216, 0.86) 58%, rgba(245, 230, 179, 0.78) 100%)',
    border: 'rgba(212, 175, 55, 0.42)',
    rim: '#E5CFA0',
    glow: 'rgba(212, 175, 55, 0.22)',
    iconColor: '#6B021C',
  },
  {
    surface:
      'linear-gradient(135deg, rgba(232, 204, 110, 0.92) 0%, rgba(212, 175, 55, 0.88) 55%, rgba(184, 134, 11, 0.86) 100%)',
    border: 'rgba(128, 0, 32, 0.28)',
    rim: '#9E7410',
    glow: 'rgba(212, 175, 55, 0.34)',
    iconColor: '#59061A',
  },
] as const;

export const CategoryDetails3DSection: React.FC<CategoryDetails3DSectionProps> = ({
  slug,
  heading,
  specs,
  ctaText,
  onCtaClick,
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = Boolean(useReducedMotion());
  const isInView = useInView(stageRef, { once: false, amount: 0.16 });

  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [progressIndex, setProgressIndex] = useState(0);

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 1024);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const total = specs.length;
  const maxIndex = Math.max(0, total - 1);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 190,
    damping: 30,
    mass: 0.45,
  });

  useMotionValueEvent(smoothProgress, 'change', (latest) => {
    if (shouldReduceMotion || maxIndex === 0) return;
    const clamped = Math.min(1, Math.max(0, latest));
    setProgressIndex(clamped * maxIndex);
  });

  const activeIndex = shouldReduceMotion
    ? Math.min(maxIndex, Math.round(progressIndex))
    : Math.min(maxIndex, Math.max(0, Math.round(progressIndex)));

  const activeLayer =
    maxIndex > 0 ? Math.min(2, Math.floor((activeIndex / maxIndex) * 2.99)) : 0;

  const layerIcons = getLayerIcons(slug);
  const specIcons = getSpecIcons(slug);

  const handleSelectCard = (targetIdx: number) => {
    if (shouldReduceMotion || !trackRef.current || maxIndex === 0) {
      setProgressIndex(targetIdx);
      return;
    }

    const rect = trackRef.current.getBoundingClientRect();
    const trackTop = window.scrollY + rect.top;
    const scrollableDistance = Math.max(1, trackRef.current.offsetHeight - window.innerHeight);
    const ratio = targetIdx / maxIndex;
    const destinationY = trackTop + ratio * scrollableDistance;

    window.scrollTo({
      top: destinationY,
      behavior: 'smooth',
    });
  };

  if (shouldReduceMotion) {
    return (
      <div ref={stageRef} className="w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-2xl sm:text-3xl lg:text-[36px] font-heading font-extrabold text-charcoal-900 tracking-tight leading-tight">
            {heading}
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 flex justify-center py-4">
            <div className="flex flex-col gap-3 w-full max-w-[300px]">
              {layerIcons.map((Icon, i) => (
                <div
                  key={i}
                  className="rounded-2xl p-4 border border-[#D4AF37]/40 bg-white/90 shadow-soft flex items-center gap-3"
                >
                  <div className="w-10 h-10 rounded-xl bg-burgundy-50 text-burgundy-700 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-heading font-semibold uppercase tracking-wider text-charcoal-700">
                    Layer 0{i + 1}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 space-y-3">
            {specs.map((spec, idx) => {
              const Icon = specIcons[idx % specIcons.length];
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={spec.label}
                  type="button"
                  onClick={() => handleSelectCard(idx)}
                  className={`w-full text-left rounded-2xl p-4 sm:p-5 border transition-colors flex items-start gap-4 ${
                    isSelected
                      ? 'bg-white border-burgundy-700 ring-1 ring-[#D4AF37]/60 shadow-soft'
                      : 'bg-white/80 border-burgundy-100 hover:bg-white'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-burgundy-50 text-burgundy-700 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-heading font-bold uppercase tracking-wider text-burgundy-700 block">
                      {spec.label}
                    </span>
                    <span className="text-sm sm:text-base font-medium text-charcoal-900 block mt-1">
                      {spec.value}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 flex justify-center lg:justify-end">
          <Button
            variant="primary"
            size="md"
            onClick={onCtaClick}
            className="w-full sm:w-auto min-w-[260px] justify-center rounded-xl bg-burgundy-700 hover:bg-burgundy-800 text-white font-medium py-3.5 px-8 text-sm shadow-soft"
          >
            {ctaText}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={trackRef}
      className="relative w-full"
      style={{
        height: isDesktop ? `${Math.max(200, total * 48)}vh` : `${Math.max(190, total * 42)}vh`,
      }}
    >
      {/* Sticky Full-Viewport Composition */}
      <div
        ref={stageRef}
        className="sticky top-[68px] lg:top-[76px] w-full min-h-[calc(100svh-76px)] flex items-center py-6 sm:py-8 lg:py-10 overflow-x-clip"
      >
        {/* Subtle Ambient Burgundy & Gold Atmosphere */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute -left-20 top-1/4 w-[340px] sm:w-[460px] h-[340px] sm:h-[460px] rounded-full bg-[radial-gradient(circle,rgba(128,0,32,0.08)_0%,rgba(212,175,55,0.08)_45%,transparent_72%)] blur-2xl" />
          <div className="absolute -right-16 bottom-1/4 w-[320px] sm:w-[440px] h-[320px] sm:h-[440px] rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.11)_0%,rgba(128,0,32,0.05)_48%,transparent_74%)] blur-2xl" />
        </div>

        <div className="relative z-10 w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Heading (No Badge) */}
          <div className="mb-4 sm:mb-6 lg:mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
            <h2 className="text-2xl sm:text-3xl lg:text-[38px] font-heading font-extrabold text-charcoal-900 tracking-tight leading-tight">
              {heading}
            </h2>
            <span className="text-xs font-heading font-semibold uppercase tracking-widest text-burgundy-700/80">
              {String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
          </div>

          {/* Two-Column Composition */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 lg:gap-8 items-center">
            {/* LEFT: Layered 3D Floating Glass Cards */}
            <div className="lg:col-span-5 flex items-center justify-center relative">
              <div
                className="relative w-[220px] h-[175px] sm:w-[270px] sm:h-[220px] lg:w-[340px] lg:h-[320px] flex items-center justify-center select-none"
                style={{ perspective: '1200px' }}
              >
                {/* Ground Shadow Ring */}
                <div
                  aria-hidden="true"
                  className="absolute bottom-2 sm:bottom-3 w-[170px] sm:w-[220px] lg:w-[260px] h-[36px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(128,0,32,0.18)_0%,rgba(212,175,55,0.12)_50%,transparent_75%)] blur-md"
                />

                {/* Render bottom-to-top so top layer naturally sits above */}
                {[2, 1, 0].map((layerIdx) => {
                  const Icon = layerIcons[layerIdx];
                  const styleCfg = LAYER_STYLES[layerIdx];
                  const isHighlighted = activeLayer === layerIdx;

                  const baseOffsetsDesktop = [-56, 0, 56];
                  const baseOffsetsMobile = [-34, 0, 34];
                  const baseY = isDesktop
                    ? baseOffsetsDesktop[layerIdx]
                    : baseOffsetsMobile[layerIdx];
                  const activeLift = isHighlighted ? (isDesktop ? -8 : -4) : 0;

                  // Sequential slide-up from below on section entry (bottom card first -> top card)
                  const staggerDelay = (2 - layerIdx) * 0.14;

                  return (
                    <motion.div
                      key={layerIdx}
                      initial={{ opacity: 0, y: baseY + 75, scale: 0.92 }}
                      animate={
                        isInView
                          ? {
                              opacity: 1,
                              y: baseY + activeLift,
                              scale: isHighlighted ? 1.03 : 1,
                            }
                          : { opacity: 0, y: baseY + 75, scale: 0.92 }
                      }
                      transition={{
                        opacity: { duration: 0.55, delay: staggerDelay, ease: [0.22, 1, 0.36, 1] },
                        y: { duration: 0.72, delay: staggerDelay, ease: [0.22, 1, 0.36, 1] },
                        scale: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
                      }}
                      style={{
                        zIndex: 30 - layerIdx * 10,
                        transformStyle: 'preserve-3d',
                      }}
                      className="absolute flex items-center justify-center"
                    >
                      <div
                        style={{
                          transform: isDesktop
                            ? 'rotateX(56deg) rotateZ(-42deg)'
                            : 'rotateX(56deg) rotateZ(-42deg) scale(0.76)',
                          background: styleCfg.surface,
                          borderColor: isHighlighted ? '#800020' : styleCfg.border,
                          boxShadow: isHighlighted
                            ? `0 10px 0 0 ${styleCfg.rim}, 0 24px 36px -10px ${styleCfg.glow}, 0 0 22px rgba(212, 175, 55, 0.35)`
                            : `0 9px 0 0 ${styleCfg.rim}, 0 18px 28px -12px rgba(32, 12, 18, 0.18)`,
                        }}
                        className="relative w-[150px] h-[150px] sm:w-[175px] sm:h-[175px] lg:w-[205px] lg:h-[205px] rounded-[28px] border backdrop-blur-md flex items-center justify-center transition-[box-shadow,border-color] duration-500"
                      >
                        {/* Specular Glass Reflection */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 rounded-[28px] bg-gradient-to-br from-white/70 via-transparent to-transparent"
                        />
                        {/* Inner Gold/Burgundy Hairline */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-[6px] rounded-[22px] border border-white/50"
                        />
                        {/* Centered Icon */}
                        <div
                          style={{
                            transform: 'rotateZ(42deg)',
                            color: styleCfg.iconColor,
                          }}
                          className="relative z-10 flex items-center justify-center"
                        >
                          <Icon className="w-11 h-11 lg:w-14 lg:h-14 stroke-[1.6]" />
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Curved Connector Arc (Desktop) */}
              <div
                aria-hidden="true"
                className="hidden lg:flex items-center justify-center absolute -right-5 top-1/2 -translate-y-1/2 pointer-events-none"
              >
                <svg width="46" height="240" viewBox="0 0 46 240" fill="none">
                  <path
                    d="M6 16 C34 72, 34 168, 6 224"
                    stroke="url(#tzGoldBurgundyArc)"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  {[0, 1, 2].map((nodeIdx) => {
                    const cy = nodeIdx === 0 ? 46 : nodeIdx === 1 ? 120 : 194;
                    const cx = nodeIdx === 1 ? 26 : 18;
                    const active = activeLayer === nodeIdx;
                    return (
                      <circle
                        key={nodeIdx}
                        cx={cx}
                        cy={cy}
                        r={active ? 5.5 : 3.5}
                        fill={active ? '#800020' : '#FFFDF9'}
                        stroke={active ? '#D4AF37' : '#C59B27'}
                        strokeWidth={active ? 2 : 1.5}
                      />
                    );
                  })}
                  <defs>
                    <linearGradient id="tzGoldBurgundyArc" x1="0" y1="0" x2="0" y2="240" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#D4AF37" stopOpacity="0.2" />
                      <stop offset="0.5" stopColor="#800020" stopOpacity="0.55" />
                      <stop offset="1" stopColor="#D4AF37" stopOpacity="0.2" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
            </div>

            {/* RIGHT: Vertical Scroll-Driven 3D Card Stack */}
            <div className="lg:col-span-7 flex flex-col items-center lg:items-stretch">
              <div
                style={{ perspective: '1200px' }}
                className="relative w-full h-[230px] sm:h-[260px] lg:h-[340px] flex items-center justify-center"
              >
                {specs.map((spec, idx) => {
                  const Icon = specIcons[idx % specIcons.length];
                  const delta = idx - progressIndex;
                  const absDelta = Math.abs(delta);
                  const isVisible = absDelta <= 2.25;

                  if (!isVisible) return null;

                  const isActive = idx === activeIndex;
                  const translateY = delta * (isDesktop ? 112 : 82);
                  const scale = Math.max(0.76, 1 - absDelta * 0.1);
                  const opacity = Math.max(0, 1 - absDelta * 0.42);
                  const blurPx = absDelta < 0.18 ? 0 : Math.min(4.5, absDelta * 2.1);
                  const rotateX = delta * -6.5;
                  const zIndex = 40 - Math.round(absDelta * 12);

                  return (
                    <button
                      key={spec.label}
                      type="button"
                      onClick={() => handleSelectCard(idx)}
                      aria-current={isActive ? 'true' : undefined}
                      style={{
                        zIndex,
                        opacity,
                        filter: blurPx > 0 ? `blur(${blurPx.toFixed(2)}px)` : 'none',
                        transform: `translate3d(0, ${translateY.toFixed(1)}px, 0) scale(${scale.toFixed(3)}) rotateX(${rotateX.toFixed(2)}deg)`,
                        transformStyle: 'preserve-3d',
                      }}
                      className={`absolute w-full max-w-[600px] h-[128px] sm:h-[138px] lg:h-[148px] rounded-[24px] px-5 sm:px-6 lg:px-7 py-4 text-left flex items-center gap-4 sm:gap-5 cursor-pointer transition-[border-color,box-shadow,background-color] duration-300 ${
                        isActive
                          ? 'bg-white/95 backdrop-blur-md border border-[#800020]/55 ring-1 ring-[#D4AF37]/60 shadow-[0_22px_48px_-14px_rgba(128,0,32,0.22),0_0_24px_rgba(212,175,55,0.18)]'
                          : 'bg-white/80 backdrop-blur-sm border border-[#D4AF37]/25 shadow-[0_12px_28px_-12px_rgba(32,12,18,0.12)] hover:bg-white/90'
                      }`}
                    >
                      {/* Top Specular Edge */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/60 to-transparent"
                      />

                      {/* Icon Medallion */}
                      <div
                        className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center shrink-0 transition-colors duration-300 ${
                          isActive
                            ? 'bg-gradient-to-br from-[#FDF2F4] to-[#FFF7ED] text-burgundy-700 border border-[#D4AF37]/50 shadow-soft-sm'
                            : 'bg-[#FAF7F2] text-burgundy-700/75 border border-burgundy-100/80'
                        }`}
                      >
                        <Icon className="w-5 h-5 sm:w-6 sm:h-6 stroke-[1.85]" />
                      </div>

                      {/* Original Category Content */}
                      <div className="min-w-0 flex-1">
                        <span
                          className={`text-[11px] sm:text-xs font-heading font-bold uppercase tracking-wider block ${
                            isActive ? 'text-burgundy-700' : 'text-charcoal-500'
                          }`}
                        >
                          {spec.label}
                        </span>
                        <p className="text-xs sm:text-sm lg:text-[15px] font-medium text-charcoal-900 mt-1 leading-snug line-clamp-3">
                          {spec.value}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Progress Dots + CTA Row */}
              <div className="mt-4 sm:mt-6 w-full max-w-[600px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2" role="tablist" aria-label={heading}>
                  {specs.map((spec, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <button
                        key={spec.label}
                        type="button"
                        onClick={() => handleSelectCard(idx)}
                        aria-label={`View ${spec.label}`}
                        aria-selected={isActive}
                        className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                          isActive
                            ? 'w-8 bg-gradient-to-r from-burgundy-700 to-[#D4AF37]'
                            : 'w-2.5 bg-burgundy-200/80 hover:bg-burgundy-400'
                        }`}
                      />
                    );
                  })}
                </div>

                <Button
                  variant="primary"
                  size="md"
                  onClick={onCtaClick}
                  className="w-full sm:w-auto justify-center rounded-xl bg-burgundy-700 hover:bg-burgundy-800 text-white font-medium py-3 px-7 text-sm shadow-soft border border-[#D4AF37]/25"
                >
                  {ctaText}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CategoryDetails3DSection;
