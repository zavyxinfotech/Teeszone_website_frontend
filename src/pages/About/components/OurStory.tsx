import React, { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useReducedMotion } from 'framer-motion';

export interface Milestone {
  id: string;
  indexStr: string;
  yearOrDate: string;
  title: string;
  description: string;
  image: string;
  leftPct: number;
  curveYPct: number;
  dateSizeClass: string;
  imgSizeClass: string;
}

const MILESTONES: Milestone[] = [
  {
    id: 'chennai',
    indexStr: '01',
    yearOrDate: '2024',
    title: 'The Beginning in Chennai',
    description: 'Started our journey in Chennai with custom apparel solutions.',
    image: '/assets/images/about/milestones/m1_chennai-card.webp',
    leftPct: 6,
    curveYPct: 86,
    dateSizeClass: 'w-[44px] h-[44px] xl:w-[50px] xl:h-[50px] text-[9.5px] xl:text-[10.5px]',
    imgSizeClass: 'w-[74px] h-[74px] xl:w-[88px] xl:h-[88px] 2xl:w-[98px] 2xl:h-[98px]',
  },
  {
    id: 'incorporation',
    indexStr: '02',
    yearOrDate: '10 NOV 2025',
    title: 'Official Incorporation',
    description: 'Formally incorporated to scale our operations and reach.',
    image: '/assets/images/about/milestones/m2_incorporation-card.webp',
    leftPct: 18.5,
    curveYPct: 82,
    dateSizeClass: 'w-[48px] h-[48px] xl:w-[54px] xl:h-[54px] text-[9.5px] xl:text-[10.5px]',
    imgSizeClass: 'w-[78px] h-[78px] xl:w-[92px] xl:h-[92px] 2xl:w-[102px] 2xl:h-[102px]',
  },
  {
    id: 'bengaluru',
    indexStr: '03',
    yearOrDate: '2025',
    title: 'First Branch in Bengaluru',
    description: 'Expanded to Bengaluru to serve a wider customer base.',
    image: '/assets/images/about/milestones/m3_bengaluru-card.webp',
    leftPct: 31,
    curveYPct: 77,
    dateSizeClass: 'w-[52px] h-[52px] xl:w-[58px] xl:h-[58px] text-[10px] xl:text-[11px]',
    imgSizeClass: 'w-[82px] h-[82px] xl:w-[96px] xl:h-[96px] 2xl:w-[106px] 2xl:h-[106px]',
  },
  {
    id: 'erode',
    indexStr: '04',
    yearOrDate: 'ERODE',
    title: 'Corporate Office at Texvalley',
    description: 'Set up our corporate office at Texvalley, Erode.',
    image: '/assets/images/about/milestones/m4_texvalley-card.webp',
    leftPct: 43.5,
    curveYPct: 71,
    dateSizeClass: 'w-[56px] h-[56px] xl:w-[62px] xl:h-[62px] text-[10.5px] xl:text-[11.5px]',
    imgSizeClass: 'w-[86px] h-[86px] xl:w-[100px] xl:h-[100px] 2xl:w-[110px] 2xl:h-[110px]',
  },
  {
    id: 'puducherry',
    indexStr: '05',
    yearOrDate: 'AUG 2026',
    title: 'Expansion to Puducherry',
    description: 'Extended our services to Puducherry with more apparel solutions.',
    image: '/assets/images/about/milestones/m5_puducherry-card.webp',
    leftPct: 56,
    curveYPct: 64,
    dateSizeClass: 'w-[60px] h-[60px] xl:w-[68px] xl:h-[68px] text-[11px] xl:text-[12px]',
    imgSizeClass: 'w-[90px] h-[90px] xl:w-[104px] xl:h-[104px] 2xl:w-[114px] 2xl:h-[114px]',
  },
  {
    id: 'kanchipuram',
    indexStr: '06',
    yearOrDate: 'SEP 2026',
    title: 'Expansion to Kanchipuram',
    description: 'Grew closer to customers with our branch in Kanchipuram.',
    image: '/assets/images/about/milestones/m6_kanchipuram-card.webp',
    leftPct: 68.5,
    curveYPct: 57,
    dateSizeClass: 'w-[64px] h-[64px] xl:w-[74px] xl:h-[74px] text-[11px] xl:text-[12.5px]',
    imgSizeClass: 'w-[94px] h-[94px] xl:w-[108px] xl:h-[108px] 2xl:w-[118px] 2xl:h-[118px]',
  },
  {
    id: 'ilaiyaraaja',
    indexStr: '07',
    yearOrDate: '01 NOV 2026',
    title: 'Official Apparel Merchandise for Ilaiyaraaja Event',
    description:
      'Proudly delivered the official event merchandise for the Ilaiyaraaja live event on Nov 1, 2026.',
    image: '/assets/images/about/event-partnership-stage.webp',
    leftPct: 80.5,
    curveYPct: 49,
    dateSizeClass: 'w-[70px] h-[70px] xl:w-[80px] xl:h-[80px] text-[11.5px] xl:text-[13px]',
    imgSizeClass: 'w-[98px] h-[98px] xl:w-[114px] xl:h-[114px] 2xl:w-[124px] 2xl:h-[124px]',
  },
];

/**
 * Small burgundy mountain + flag upward-growth motif for "The Journey Continues..."
 */
const JourneyContinuesMotif: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <svg
    viewBox="0 0 40 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="motifGrad" x1="0%" y1="100%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#B8294B" />
        <stop offset="100%" stopColor="#6D0019" />
      </linearGradient>
    </defs>
    <path d="M21 15V4" stroke="#80011F" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M21 4.5L31 8L21 11.5V4.5Z" fill="#80011F" />
    <path d="M4 31L14.5 17L21.5 25L27 19.5L36 31H4Z" fill="url(#motifGrad)" />
    <path d="M14.5 17L17.5 21L14.5 22.5L12 20.5L14.5 17Z" fill="#FFF7F8" fillOpacity="0.85" />
    <path d="M27 19.5L29.5 23L27 24L25 22L27 19.5Z" fill="#FFF7F8" fillOpacity="0.85" />
  </svg>
);

export const OurStory: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();
  const desktopScrollRef = useRef<HTMLDivElement>(null);
  const [activeMilestoneIdx, setActiveMilestoneIdx] = useState(0);

  const { scrollYProgress } = useScroll({
    target: desktopScrollRef,
    offset: ['start start', 'end end'],
  });

  useEffect(() => {
    return scrollYProgress.on('change', (latest) => {
      const idx = Math.min(
        MILESTONES.length - 1,
        Math.max(0, Math.round(latest * (MILESTONES.length - 1)))
      );
      setActiveMilestoneIdx(idx);
    });
  }, [scrollYProgress]);

  return (
    <section
      id="our-story"
      className="relative w-full bg-gradient-to-b from-[#FAF6F4] via-[#FCF7F6] to-[#F9ECEF] select-none"
      aria-label="TeesZone Our Story - From a Small Beginning to a Growing Apparel Brand"
    >
      {/* =========================================================================
          1. DESKTOP VIEW (lg+): SCROLL-PINNED 100svh VIEWPORT
          - Full width & height utilization with clean non-overlapping alignment
          - Exact TeesZone emblem watermark in upper-right
          ========================================================================= */}
      <div
        ref={desktopScrollRef}
        className="hidden lg:block relative w-full h-[220vh]"
      >
        <div className="sticky top-0 h-[100svh] min-h-[680px] max-h-[1080px] w-full overflow-hidden flex flex-col justify-between">
          {/* Exact TeesZone Emblem Watermark (Image Only, No Text) */}
          <div
            className="pointer-events-none absolute top-14 xl:top-16 right-[22%] xl:right-[24%] w-[180px] xl:w-[220px] opacity-[0.07] z-0"
            aria-hidden="true"
          >
            <img
              src="/assets/logo/teeszone-emblem.webp"
              alt=""
              className="w-full h-auto object-contain"
              loading="lazy"
            />
          </div>

          <div className="flex flex-col flex-1 min-h-0 relative z-10 w-full max-w-[1640px] mx-auto px-6 xl:px-10 pt-[88px] xl:pt-[96px] pb-6 xl:pb-10">
            {/* A. UPPER-LEFT HEADING SECTION (clean 2-line layout matching home/about section scale) */}
            <motion.div
              initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-20 max-w-[740px] space-y-1.5 shrink-0 pointer-events-none"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-[1.5px] bg-[#80011F] rounded-full inline-block" />
                <span className="text-xs sm:text-sm uppercase font-heading font-bold tracking-[0.22em] text-[#80011F]">
                  OUR STORY
                </span>
              </div>

              <h2 className="text-[32px] xl:text-[42px] 2xl:text-[46px] font-heading font-bold text-[#1A1D20] leading-[1.14] tracking-tight">
                <span className="block whitespace-nowrap">
                  From a Small Beginning to a
                </span>
                <span className="block text-[#80011F]">
                  Growing Apparel Brand
                </span>
              </h2>

              <p className="text-[15px] xl:text-[17px] 2xl:text-lg text-charcoal-700 font-normal leading-snug">
                A journey of growth, expansion and trusted apparel solutions.
              </p>
            </motion.div>

            {/* B. FULL-VIEWPORT RISING DIAGONAL TIMELINE STAGE */}
            <div className="relative flex-1 min-h-0 w-full mt-1">
              {/* Continuous Rising Tapered Burgundy Curve + Bold Arrowhead */}
              <svg
                viewBox="0 0 1400 600"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="absolute inset-0 w-full h-full pointer-events-none z-10"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="timelineRibbonGrad" x1="0%" y1="90%" x2="100%" y2="35%">
                    <stop offset="0%" stopColor="#DF7C90" stopOpacity="0.6" />
                    <stop offset="22%" stopColor="#B82B4B" stopOpacity="0.92" />
                    <stop offset="58%" stopColor="#930A2B" stopOpacity="0.98" />
                    <stop offset="100%" stopColor="#660017" stopOpacity="1" />
                  </linearGradient>
                  <filter id="timelineShadow" x="-5%" y="-10%" width="110%" height="130%">
                    <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#5A0016" floodOpacity="0.2" />
                  </filter>
                  <clipPath id="timelineRevealClip">
                    <motion.rect
                      x="0"
                      y="0"
                      height="600"
                      initial={{ width: shouldReduceMotion ? 1400 : 0 }}
                      whileInView={{ width: 1400 }}
                      viewport={{ once: true, amount: 0.1 }}
                      transition={{ duration: 1.25, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </clipPath>
                </defs>

                <g clipPath="url(#timelineRevealClip)" filter="url(#timelineShadow)">
                  {/* Tapered rising curve passing cleanly through all 7 date markers (y: 528 -> 264) */}
                  <path
                    d="
                      M 0 532
                      C 260 512, 620 452, 945 362
                      C 1055 332, 1125 304, 1175 276
                      L 1162 256
                      L 1226 266
                      L 1190 318
                      L 1183 300
                      C 1130 330, 1060 358, 955 390
                      C 630 476, 260 520, 0 535.5
                      Z
                    "
                    fill="url(#timelineRibbonGrad)"
                  />
                </g>
              </svg>

              {/* 7 STAGGERED MILESTONES ALONG THE RISING CURVE */}
              {MILESTONES.map((m, idx) => {
                const isLast = idx === MILESTONES.length - 1;
                const isActive = idx === activeMilestoneIdx;

                return (
                  <div
                    key={m.id}
                    style={{
                      left: `${m.leftPct}%`,
                      top: `${m.curveYPct}%`,
                    }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center transition-[z-index] ${
                      isActive ? 'z-30' : 'z-20'
                    }`}
                  >
                    {/* Content Rising Above Each Date Marker */}
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 flex flex-col items-center w-[148px] xl:w-[168px] 2xl:w-[184px] text-center">
                      {/* Heading + Short Description */}
                      <motion.div
                        animate={{
                          scale: shouldReduceMotion ? 1 : isActive ? 1.06 : 1,
                          y: shouldReduceMotion ? 0 : isActive ? -5 : 0,
                        }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                        className="mb-1.5 space-y-0.5"
                      >
                        <h3 className="text-[13.5px] xl:text-[15px] 2xl:text-[16.5px] font-heading font-bold text-[#80011F] leading-tight">
                          {m.title}
                        </h3>
                        <p className="text-[11.5px] xl:text-[13px] 2xl:text-[14px] text-[#3A3D42] font-normal leading-snug">
                          {m.description}
                        </p>
                      </motion.div>

                      {/* Circular Milestone Image (enlarges smoothly on scroll) */}
                      <motion.div
                        animate={{
                          scale: shouldReduceMotion ? 1 : isActive ? 1.16 : 1,
                          y: shouldReduceMotion ? 0 : isActive ? -3 : 0,
                        }}
                        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                        className={`rounded-full p-[3px] bg-white transition-shadow duration-300 ${
                          isActive
                            ? 'shadow-[0_14px_30px_rgba(128,1,31,0.28)] ring-2 ring-[#80011F]/55'
                            : isLast
                              ? 'shadow-[0_8px_20px_rgba(90,0,22,0.16)] ring-1 ring-[#80011F]/35'
                              : 'shadow-[0_8px_20px_rgba(90,0,22,0.16)] ring-1 ring-[#80011F]/15'
                        } ${m.imgSizeClass} overflow-hidden shrink-0`}
                      >
                        <img
                          src={m.image}
                          alt={`${m.yearOrDate} - ${m.title}`}
                          className="w-full h-full rounded-full object-cover object-center"
                          loading="lazy"
                        />
                      </motion.div>

                      {/* Thin Vertical Dotted Burgundy Connector */}
                      <div
                        className="w-[1.5px] h-3 xl:h-4 2xl:h-5 border-l-2 border-dotted border-[#80011F]/70 my-0.5"
                        aria-hidden="true"
                      />
                    </div>

                    {/* Circular Burgundy Date Marker (progressively larger + active enlarge) */}
                    <motion.div
                      animate={{
                        scale: shouldReduceMotion ? 1 : isActive ? 1.12 : 1,
                      }}
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      className={`${m.dateSizeClass} rounded-full bg-gradient-to-br from-[#9C1436] to-[#6E001A] text-white flex items-center justify-center text-center px-1 shadow-[0_6px_16px_rgba(128,1,31,0.3)] ring-[2.5px] ring-[#FAF6F4]`}
                    >
                      <span className="font-heading font-bold uppercase leading-tight tracking-wide">
                        {m.yearOrDate}
                      </span>
                    </motion.div>
                  </div>
                );
              })}

              {/* D. FINAL ELEMENT: "THE JOURNEY CONTINUES..." CLEANLY TO THE RIGHT OF THE ARROWHEAD */}
              <motion.div
                initial={{ opacity: 0, x: shouldReduceMotion ? 0 : 12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.6, delay: shouldReduceMotion ? 0 : 0.45 }}
                className="absolute left-[88.5%] right-0 top-[40%] xl:top-[39%] z-30 text-left pr-2"
              >
                <div className="flex items-start gap-2">
                  <JourneyContinuesMotif className="w-7 h-7 xl:w-8 xl:h-8 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[15px] xl:text-[17px] font-serif italic font-semibold text-[#80011F] leading-snug tracking-tight">
                      The Journey
                      <span className="block">Continues...</span>
                    </p>
                    <p className="text-[11px] xl:text-[12px] text-charcoal-700 font-serif italic mt-1 leading-snug">
                      More milestones ahead in the coming years.
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          2. MOBILE & TABLET VIEW (< lg): CLEAR, CRISP ALTERNATING MILESTONE JOURNEY
          - Valid explicit image dimensions so every circular image is crisp & visible
          - Guaranteed visibility without clipped or stuck opacity
          ========================================================================= */}
      <div className="block lg:hidden relative z-10 w-full max-w-xl mx-auto px-4 sm:px-6 pt-10 sm:pt-12 pb-14 sm:pb-16 overflow-hidden">
        {/* Exact TeesZone Emblem Watermark on Mobile */}
        <div
          className="pointer-events-none absolute top-4 right-4 w-28 sm:w-36 opacity-[0.06] z-0"
          aria-hidden="true"
        >
          <img
            src="/assets/logo/teeszone-emblem.webp"
            alt=""
            className="w-full h-auto object-contain"
            loading="lazy"
          />
        </div>

        {/* Mobile Heading */}
        <motion.div
          initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.45 }}
          className="relative z-10 text-center space-y-1.5 mb-8"
        >
          <div className="flex items-center justify-center gap-2.5">
            <span className="w-6 h-[1.5px] bg-[#80011F] rounded-full inline-block" />
            <span className="text-[11px] uppercase font-heading font-bold tracking-[0.2em] text-[#80011F]">
              OUR STORY
            </span>
            <span className="w-6 h-[1.5px] bg-[#80011F] rounded-full inline-block" />
          </div>

          <h2 className="text-[22px] min-[375px]:text-[25px] sm:text-3xl font-heading font-bold text-[#1A1D20] leading-[1.18] tracking-tight">
            From a Small Beginning to a
            <span className="block text-[#80011F]">Growing Apparel Brand</span>
          </h2>

          <p className="text-xs min-[375px]:text-sm text-charcoal-700 font-normal leading-relaxed max-w-sm mx-auto">
            A journey of growth, expansion and trusted apparel solutions.
          </p>
        </motion.div>

        {/* Mobile Milestones (Clear Alternating Layout) */}
        <div className="relative z-10 space-y-5 sm:space-y-6">
          {MILESTONES.map((m, idx) => {
            const isImageLeft = idx % 2 === 0;
            const hasConnector = idx < MILESTONES.length - 1;

            return (
              <div key={m.id} className="relative">
                <motion.div
                  initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.08 }}
                  transition={{ duration: 0.45, ease: 'easeOut' }}
                  className={`flex items-center gap-4 sm:gap-5 ${
                    isImageLeft ? 'flex-row text-left' : 'flex-row-reverse text-right'
                  }`}
                >
                  {/* Circular Milestone Image with explicit crisp sizing */}
                  <div className="w-20 h-20 min-[375px]:w-24 min-[375px]:h-24 sm:w-28 sm:h-28 rounded-full p-[3px] bg-white shadow-[0_8px_20px_rgba(90,0,22,0.16)] ring-1 ring-[#80011F]/25 overflow-hidden shrink-0">
                    <img
                      src={m.image}
                      alt={`${m.yearOrDate} - ${m.title}`}
                      className="w-full h-full rounded-full object-cover object-center"
                      loading="eager"
                    />
                  </div>

                  {/* Date Pill + Heading + Description */}
                  <div
                    className={`flex-1 min-w-0 space-y-1 flex flex-col ${
                      isImageLeft ? 'items-start' : 'items-end'
                    }`}
                  >
                    <span className="inline-block px-3 py-0.5 rounded-full bg-gradient-to-r from-[#9C1436] to-[#6E001A] text-white text-[10px] min-[375px]:text-[11px] font-heading font-bold uppercase tracking-wider shadow-xs">
                      {m.yearOrDate}
                    </span>
                    <h3 className="text-[15px] min-[375px]:text-base sm:text-lg font-heading font-bold text-[#80011F] leading-snug">
                      {m.title}
                    </h3>
                    <p className="text-xs min-[375px]:text-[13px] sm:text-sm text-[#3A3D42] font-normal leading-relaxed">
                      {m.description}
                    </p>
                  </div>
                </motion.div>

                {/* Subtle Curved Dotted Transition Between Milestones */}
                {hasConnector && (
                  <div
                    className="flex justify-center pt-3 pointer-events-none"
                    aria-hidden="true"
                  >
                    <svg
                      viewBox="0 0 120 22"
                      fill="none"
                      className={`w-20 h-4 opacity-55 ${
                        isImageLeft ? '' : '-scale-x-100'
                      }`}
                    >
                      <path
                        d="M14 4 C 44 19, 76 5, 106 18"
                        stroke="#80011F"
                        strokeWidth="1.5"
                        strokeDasharray="3 4"
                        strokeLinecap="round"
                      />
                      <circle cx="14" cy="4" r="2" fill="#80011F" />
                      <circle cx="106" cy="18" r="2" fill="#80011F" />
                    </svg>
                  </div>
                )}
              </div>
            );
          })}

          {/* Mobile Final Continuation Element */}
          <motion.div
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.45 }}
            className="pt-4 flex flex-col items-center text-center"
          >
            <div className="inline-flex items-center gap-3">
              <JourneyContinuesMotif className="w-7 h-7 shrink-0" />
              <div className="text-left">
                <p className="text-base font-serif italic font-semibold text-[#80011F] leading-tight">
                  The Journey Continues...
                </p>
                <p className="text-xs text-charcoal-700 font-serif italic">
                  More milestones ahead in the coming years.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default OurStory;
