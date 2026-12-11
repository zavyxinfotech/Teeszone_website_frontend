import React, { useState, useEffect, useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

export interface SpecCarouselCard {
  name: string;
  description: string;
}

interface Specs3DCarouselProps {
  badge: string;
  heading: string;
  subtitle: string;
  cards: SpecCarouselCard[];
}

export const Specs3DCarousel: React.FC<Specs3DCarouselProps> = ({
  badge,
  heading,
  subtitle,
  cards,
}) => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { amount: 0.25 });
  const shouldReduceMotion = Boolean(useReducedMotion());

  const [activeIndex, setActiveIndex] = useState(1 % cards.length);
  const [isPaused, setIsPaused] = useState(false);
  const [isTabVisible, setIsTabVisible] = useState(true);

  useEffect(() => {
    const onVis = () => setIsTabVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  useEffect(() => {
    if (!isInView || isPaused || !isTabVisible || shouldReduceMotion || cards.length <= 1) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % cards.length);
    }, 3800);
    return () => window.clearInterval(timer);
  }, [isInView, isPaused, isTabVisible, shouldReduceMotion, cards.length]);

  const getRelativeSlot = (idx: number): -1 | 0 | 1 => {
    const total = cards.length;
    const diff = (idx - activeIndex + total) % total;
    if (diff === 0) return 0;
    if (diff === 1) return 1;
    return -1;
  };

  return (
    <div
      ref={sectionRef}
      className="w-full space-y-8 sm:space-y-10"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Header */}
      <div className="max-w-3xl mx-auto text-center space-y-2.5">
        <span className="text-xs font-heading font-bold uppercase tracking-wider text-burgundy-700 bg-burgundy-50 px-3.5 py-1 rounded-full inline-block">
          {badge}
        </span>
        <h2 className="text-2xl sm:text-3xl lg:text-[38px] font-heading font-extrabold text-charcoal-900 leading-[1.15] tracking-tight">
          {heading}
        </h2>
        <p className="text-sm sm:text-base text-charcoal-600 leading-relaxed max-w-2xl mx-auto">
          {subtitle}
        </p>
      </div>

      {/* 3D Perspective Card Carousel Stage (No Bottom Round Frame) */}
      <div
        className="relative w-full max-w-[1160px] mx-auto h-[320px] sm:h-[340px] lg:h-[360px] flex items-center justify-center overflow-visible select-none"
        style={{ perspective: '1200px' }}
      >
        {/* Subtle Ambient Burgundy/Pink Glow Behind Center Card */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute w-[260px] sm:w-[380px] h-[220px] sm:h-[260px] rounded-full bg-radial from-[#80011F]/16 via-[#F8D8E0]/35 to-transparent blur-2xl"
        />

        {cards.map((card, idx) => {
          const slot = getRelativeSlot(idx);
          const isCenter = slot === 0;

          return (
            <motion.button
              key={card.name}
              type="button"
              onClick={() => {
                setActiveIndex(idx);
                setIsPaused(true);
              }}
              aria-pressed={isCenter}
              animate={
                shouldReduceMotion
                  ? {
                      x: slot * 290,
                      scale: isCenter ? 1 : 0.88,
                      opacity: isCenter ? 1 : 0.85,
                      zIndex: isCenter ? 30 : 10,
                    }
                  : {
                      x: slot === 0 ? '0%' : slot === 1 ? '76%' : '-76%',
                      scale: isCenter ? 1.04 : 0.84,
                      rotateY: slot === 0 ? 0 : slot === 1 ? -14 : 14,
                      opacity: isCenter ? 1 : 0.84,
                      zIndex: isCenter ? 30 : 15,
                    }
              }
              transition={{
                duration: shouldReduceMotion ? 0 : 0.72,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{
                transformStyle: 'preserve-3d',
              }}
              className={`absolute w-[74%] max-w-[290px] sm:w-[320px] lg:w-[360px] min-h-[240px] sm:min-h-[265px] rounded-[26px] p-6 sm:p-7 text-center flex flex-col items-center justify-center gap-3 cursor-pointer transition-shadow duration-500 ${
                isCenter
                  ? 'bg-white border-2 border-[#80011F]/65 shadow-[0_24px_54px_-12px_rgba(128,1,31,0.28),0_0_24px_rgba(229,115,144,0.22)]'
                  : 'bg-white/95 border border-burgundy-100/90 shadow-[0_14px_30px_-10px_rgba(32,12,18,0.14)] hover:opacity-95'
              }`}
            >
              {/* Icon */}
              <div
                className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center shrink-0 transition-colors duration-300 ${
                  isCenter
                    ? 'bg-burgundy-50 text-[#80011F] ring-2 ring-[#80011F]/15'
                    : 'bg-[#FAF7F2] text-burgundy-700'
                }`}
              >
                <Sparkles className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>

              {/* Card Title & Description (Exact Preserved Copy) */}
              <div className="space-y-2">
                <h3 className="font-heading font-extrabold text-base sm:text-lg lg:text-xl text-charcoal-900 leading-snug">
                  {card.name}
                </h3>
                <p className="text-xs sm:text-sm text-charcoal-600 leading-relaxed">
                  {card.description}
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Subtle Pagination Dots */}
      <div className="flex items-center justify-center gap-2 pt-1">
        {cards.map((card, idx) => (
          <button
            key={card.name}
            type="button"
            onClick={() => {
              setActiveIndex(idx);
              setIsPaused(true);
            }}
            aria-label={`Focus ${card.name}`}
            className={`h-2 rounded-full transition-all cursor-pointer ${
              idx === activeIndex
                ? 'w-6 bg-burgundy-700'
                : 'w-2 bg-burgundy-200 hover:bg-burgundy-400'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default Specs3DCarousel;
