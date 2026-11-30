import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { motion, useScroll, useTransform, useMotionValueEvent, AnimatePresence } from 'framer-motion';

interface SectorCardItem {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  image: string;
  categorySlug: string;
  bg: string;
  cardHeight: string;
  cardWidth: string;
  cardTopOffset: string;
  borderRadius: string;
}

const sectorCards: SectorCardItem[] = [
  {
    id: 'corporate-event',
    badge: 'CORPORATE EVENTS & TEAM APPAREL',
    title: 'Corporate Events & Team Apparel',
    subtitle: 'Executive Polos with Identity Lanyards',
    image: '/assets/images/sector-corporate-event.webp',
    categorySlug: 'corporate',
    bg: '#FFFFFF',
    cardHeight: 'h-[300px] lg:h-[345px] xl:h-[395px]',
    cardWidth: 'w-[165px] lg:w-[195px] xl:w-[245px]',
    cardTopOffset: 'mt-[30px] lg:mt-[40px] xl:mt-[52px]',
    borderRadius: 'rounded-[28px] lg:rounded-[34px] xl:rounded-[38px]',
  },
  {
    id: 'promotional-apparel',
    badge: 'PROMOTIONAL & BRAND MERCHANDISE',
    title: 'Promotional & Brand Merchandise',
    subtitle: 'Premium Hoodies & Custom Campaign Merch',
    image: '/assets/images/sector-promotional-apparel.webp',
    categorySlug: 'promotional',
    bg: '#FFFFFF',
    cardHeight: 'h-[320px] lg:h-[370px] xl:h-[420px]',
    cardWidth: 'w-[175px] lg:w-[205px] xl:w-[255px]',
    cardTopOffset: 'mt-[15px] lg:mt-[22px] xl:mt-[28px]',
    borderRadius: 'rounded-[30px] lg:rounded-[36px] xl:rounded-[40px]',
  },
  {
    id: 'corporate-sector',
    badge: 'CORPORATE UNIFORMS & WORKWEAR',
    title: 'Corporate Uniforms & Workwear',
    subtitle: 'Mercerized Cotton Executive Workwear',
    image: '/assets/images/sectors/sector-corporate.webp',
    categorySlug: 'corporate',
    bg: '#FFFFFF',
    cardHeight: 'h-[345px] lg:h-[395px] xl:h-[450px]',
    cardWidth: 'w-[205px] lg:w-[245px] xl:w-[305px]',
    cardTopOffset: 'mt-0',
    borderRadius: 'rounded-[32px] lg:rounded-[40px] xl:rounded-[44px]',
  },
  {
    id: 'academics-schools',
    badge: 'SCHOOL UNIFORMS & INSTITUTIONAL WEAR',
    title: 'School Uniforms & Institutional Wear',
    subtitle: 'Durable Bio-Wash Uniforms & House Kits',
    image: '/assets/images/sectors/sector-education.webp',
    categorySlug: 'school',
    bg: '#FFFFFF',
    cardHeight: 'h-[320px] lg:h-[370px] xl:h-[420px]',
    cardWidth: 'w-[175px] lg:w-[205px] xl:w-[255px]',
    cardTopOffset: 'mt-[15px] lg:mt-[22px] xl:mt-[28px]',
    borderRadius: 'rounded-[30px] lg:rounded-[36px] xl:rounded-[40px]',
  },
  {
    id: 'sports-athletics',
    badge: 'SPORTSWEAR & CUSTOM TEAM JERSEYS',
    title: 'Sportswear & Custom Team Jerseys',
    subtitle: 'Breathable Dry-Fit Kits & Sublimation Tees',
    image: '/assets/images/sectors/sector-sports.webp',
    categorySlug: 'sports',
    bg: '#FFFFFF',
    cardHeight: 'h-[300px] lg:h-[345px] xl:h-[395px]',
    cardWidth: 'w-[165px] lg:w-[195px] xl:w-[245px]',
    cardTopOffset: 'mt-[30px] lg:mt-[40px] xl:mt-[52px]',
    borderRadius: 'rounded-[28px] lg:rounded-[34px] xl:rounded-[38px]',
  },
];

export const SectorShowcase: React.FC = () => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // ========================================================
  // DESKTOP PINNED SCROLL ANIMATION
  // ========================================================
  const desktopContainerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: desktopScrollProgress } = useScroll({
    target: desktopContainerRef,
    offset: ['start start', 'end end'],
  });

  // Stage 1 (0.00 - 0.28): Title centered & enlarged with emblem watermark
  // Stage 2 (0.28 - 0.48): Title decreases in size & moves to top position with safe navbar clearance
  // Stage 3 (0.48 - 0.88): Other cards move out from behind center card into arc
  const headerY = useTransform(desktopScrollProgress, [0, 0.24, 0.46], [90, 90, 0]);
  const headerScale = useTransform(desktopScrollProgress, [0, 0.24, 0.46], [1.32, 1.32, 1.0]);

  // TeesZone emblem logo watermark: positioned higher up and towards center, keeping smooth rotation and scale
  const watermarkOpacity = useTransform(desktopScrollProgress, [0, 0.12, 0.32, 0.48], [0, 0.25, 0.25, 0.12]);
  const watermarkScale = useTransform(desktopScrollProgress, [0, 0.24, 0.48], [0.92, 1.08, 0.95]);
  const watermarkRotate = useTransform(desktopScrollProgress, [0, 0.28, 0.48], [-25, 0, 15]);

  // Center card (Index 2 - Corporate Sector)
  const centerCardOpacity = useTransform(desktopScrollProgress, [0, 0.24, 0.44], [0, 0, 1]);
  const centerCardScale = useTransform(desktopScrollProgress, [0, 0.24, 0.44, 0.56], [0.85, 0.85, 1, 1]);

  // Outer cards emerge from behind center card
  const card0X = useTransform(desktopScrollProgress, [0.52, 0.86], [460, 0]);
  const card0Opacity = useTransform(desktopScrollProgress, [0.52, 0.65], [0, 1]);
  const card0Scale = useTransform(desktopScrollProgress, [0.52, 0.86], [0.8, 1]);

  const card1X = useTransform(desktopScrollProgress, [0.52, 0.80], [230, 0]);
  const card1Opacity = useTransform(desktopScrollProgress, [0.52, 0.62], [0, 1]);
  const card1Scale = useTransform(desktopScrollProgress, [0.52, 0.80], [0.85, 1]);

  const card3X = useTransform(desktopScrollProgress, [0.52, 0.80], [-230, 0]);
  const card3Opacity = useTransform(desktopScrollProgress, [0.52, 0.62], [0, 1]);
  const card3Scale = useTransform(desktopScrollProgress, [0.52, 0.80], [0.85, 1]);

  const card4X = useTransform(desktopScrollProgress, [0.52, 0.86], [-460, 0]);
  const card4Opacity = useTransform(desktopScrollProgress, [0.52, 0.65], [0, 1]);
  const card4Scale = useTransform(desktopScrollProgress, [0.52, 0.86], [0.8, 1]);

  // ========================================================
  // MOBILE PINNED SCROLL ANIMATION
  // ========================================================
  const mobileContainerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: mobileScrollProgress } = useScroll({
    target: mobileContainerRef,
    offset: ['start start', 'end end'],
  });

  const [mobileIndex, setMobileIndex] = useState(0);
  const [scrollDir, setScrollDir] = useState<1 | -1>(1);

  useMotionValueEvent(mobileScrollProgress, 'change', (latest) => {
    const segment = 1 / sectorCards.length;
    const targetIdx = Math.min(
      sectorCards.length - 1,
      Math.max(0, Math.floor(latest / segment))
    );
    if (targetIdx !== mobileIndex) {
      setScrollDir(targetIdx >= mobileIndex ? 1 : -1);
      setMobileIndex(targetIdx);
    }
  });

  const activeMobileCard = sectorCards[mobileIndex];

  // Mobile TeesZone watermark transforms
  const mobileWatermarkOpacity = useTransform(mobileScrollProgress, [0, 0.2, 0.8, 1], [0.15, 0.22, 0.22, 0.15]);
  const mobileWatermarkRotate = useTransform(mobileScrollProgress, [0, 1], [-15, 20]);
  const mobileWatermarkScale = useTransform(mobileScrollProgress, [0, 0.5, 1], [0.95, 1.05, 0.95]);

  return (
    <section className="relative w-full bg-[#FAF6F4] text-charcoal-900 select-none">
      
      {/* ======================================================== */}
      {/* DESKTOP VIEW: Pinned Scroll Experience */}
      {/* ======================================================== */}
      <div ref={desktopContainerRef} className="hidden lg:block relative h-[250vh]">
        <div className="sticky top-0 h-screen w-full flex flex-col justify-center items-center overflow-hidden bg-[#FAF6F4] px-4 sm:px-6 lg:px-8 pt-20 sm:pt-24 lg:pt-28 pb-6">
          
          {/* Background Ambient TeesZone Emblem Watermark: Aligned in center, never cut off at top */}
          <motion.div
            style={{
              opacity: watermarkOpacity,
              scale: watermarkScale,
              rotate: watermarkRotate,
            }}
            className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 pointer-events-none select-none z-0 w-[360px] sm:w-[420px] lg:w-[460px] max-h-[46vh] flex items-center justify-center"
          >
            <img loading="lazy" decoding="async" src="/assets/logo/teeszone-emblem.webp"
              alt="TeesZone Logo Emblem"
              className="w-full h-full object-contain filter drop-shadow-[0_10px_30px_rgba(130,19,44,0.06)]"
            />
          </motion.div>

          <div className="w-full max-w-[1280px] mx-auto flex flex-col items-center justify-center relative z-10">
            
            {/* SECTION HEADER: Fully visible with safe navbar clearance */}
            <motion.div
              style={{ y: headerY, scale: headerScale }}
              className="text-center max-w-3xl mx-auto mb-4 sm:mb-6 relative z-20 origin-center"
            >
              {/* Standardized Eyebrow: — APPAREL SOLUTIONS ACROSS INDUSTRIES — */}
              <div className="inline-flex items-center justify-center gap-2 sm:gap-2.5 mb-2 mx-auto">
                <span className="w-5 sm:w-6 h-[1.5px] bg-[#80011F] rounded-full inline-block" />
                <span className="text-xs sm:text-sm font-heading font-extrabold uppercase tracking-widest text-[#80011F]">
                  APPAREL SOLUTIONS ACROSS INDUSTRIES
                </span>
                <span className="w-5 sm:w-6 h-[1.5px] bg-[#80011F] rounded-full inline-block" />
              </div>

              {/* Main Title: Balanced lines without orphan words */}
              <h2 className="text-4xl sm:text-5xl md:text-[50px] font-heading font-black tracking-tight leading-[1.12] text-charcoal-900">
                <span className="block">Every Industry Has a&nbsp;Brand.</span>
                <span className="text-[#80011F] block">We Help You Wear&nbsp;It.</span>
              </h2>

              {/* Subtitle: Increased size without increasing boldness */}
              <p className="text-sm sm:text-base text-charcoal-600 font-normal mt-2 max-w-2xl leading-relaxed mx-auto">
                From professional workplace uniforms to promotional merchandise, academic wear and team sportswear, TeesZone creates customized apparel solutions that reflect your organization&apos;s identity.
              </p>
            </motion.div>

            {/* CARDS CONTAINER: Increased card sizes while preserving exact stepped arch alignment */}
            <div className="flex items-start justify-center gap-2.5 sm:gap-3 lg:gap-3.5 pt-1 pb-4 relative z-10 max-w-[1380px] mx-auto w-full">
              {sectorCards.map((sector, index) => {
                const isHero = sector.id === 'corporate-sector';
                const isHovered = hoveredIndex === index;

                let cardX = undefined;
                let cardOpacity = undefined;
                let cardScale = undefined;
                let zIndex = 1;

                if (index === 0) {
                  cardX = card0X;
                  cardOpacity = card0Opacity;
                  cardScale = card0Scale;
                  zIndex = 2;
                } else if (index === 1) {
                  cardX = card1X;
                  cardOpacity = card1Opacity;
                  cardScale = card1Scale;
                  zIndex = 3;
                } else if (index === 2) {
                  cardOpacity = centerCardOpacity;
                  cardScale = centerCardScale;
                  zIndex = 10;
                } else if (index === 3) {
                  cardX = card3X;
                  cardOpacity = card3Opacity;
                  cardScale = card3Scale;
                  zIndex = 3;
                } else if (index === 4) {
                  cardX = card4X;
                  cardOpacity = card4Opacity;
                  cardScale = card4Scale;
                  zIndex = 2;
                }

                return (
                  <motion.div
                    key={sector.id}
                    style={{
                      x: cardX,
                      opacity: cardOpacity,
                      scale: cardScale,
                      zIndex,
                    }}
                    className={`relative ${sector.cardHeight} ${sector.cardWidth} ${sector.cardTopOffset}`}
                  >
                    <Link
                      to={`/category/${sector.categorySlug}`}
                      onMouseEnter={() => setHoveredIndex(index)}
                      onMouseLeave={() => setHoveredIndex(null)}
                      className={`group relative flex flex-col justify-between overflow-hidden transition-all duration-300 ease-out cursor-pointer w-full h-full p-3 sm:p-3.5 border border-[#82132C]/10 ${
                        sector.borderRadius
                      } ${
                        isHovered
                          ? '-translate-y-2 shadow-[0_20px_38px_rgba(122,0,39,0.18)] ring-2 ring-[#82132C]/30'
                          : isHero
                          ? 'shadow-[0_12px_28px_rgba(122,0,39,0.10)]'
                          : 'shadow-[0_6px_18px_rgba(0,0,0,0.05)]'
                      }`}
                      style={{ backgroundColor: sector.bg }}
                    >
                      {/* Top Bar: Sector Name Centered Above Image in Bigger Size + Top-Right Arrow */}
                      <div className="relative w-full flex items-center justify-center z-10 pt-0.5 px-6">
                        <span className="text-[13px] sm:text-[14px] lg:text-[14.5px] font-sans font-medium tracking-[0.06em] text-[#82132C] uppercase text-center leading-tight">
                          {sector.badge}
                        </span>

                        {/* Top-Right Arrow without background */}
                        <div
                          aria-label={`Explore ${sector.title}`}
                          className="absolute top-0 right-0 pt-0.5 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        >
                          <ArrowRight className="w-4 h-4 -rotate-45 stroke-[2.2] text-[#82132C] group-hover:text-[#660018]" />
                        </div>
                      </div>

                      {/* Model Cutout Image: Complete view with object-contain (never cut or cropped) */}
                      <div className="relative flex-1 w-full flex items-end justify-center overflow-hidden mt-1">
                        <img
                          src={sector.image}
                          alt={`${sector.title} custom apparel models`}
                          className="w-full h-full object-contain object-bottom transition-transform duration-300 ease-out group-hover:scale-104"
                          loading="lazy"
                        />
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>

          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* MOBILE & TABLET VIEW: Pinned Scroll Carousel */}
      {/* ======================================================== */}
      <div ref={mobileContainerRef} className="lg:hidden relative h-[380vh]">
        <div className="sticky top-0 h-[100dvh] w-full flex flex-col justify-between items-center overflow-hidden transition-colors duration-700 ease-out px-4 pt-14 xs:pt-16 sm:pt-20 pb-3 xs:pb-4 bg-[#FAF6F4]">
          
          {/* Mobile Animated TeesZone Logo Emblem (Positioned in center, not cut off) */}
          <motion.div
            style={{
              opacity: mobileWatermarkOpacity,
              scale: mobileWatermarkScale,
              rotate: mobileWatermarkRotate,
            }}
            className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 pointer-events-none select-none z-0 w-[240px] sm:w-[280px] max-h-[35vh] flex items-center justify-center opacity-20"
          >
            <img loading="lazy" decoding="async" src="/assets/logo/teeszone-emblem.webp"
              alt="TeesZone Logo Emblem"
              className="w-full h-auto object-contain filter drop-shadow-[0_4px_16px_rgba(130,19,44,0.06)]"
            />
          </motion.div>

          {/* Top Section Header */}
          <div className="text-center max-w-sm mx-auto z-10 shrink-0">
            {/* Standardized Eyebrow: — APPAREL SOLUTIONS ACROSS INDUSTRIES — */}
            <div className="inline-flex items-center justify-center gap-2 mx-auto mb-1.5">
              <span className="w-4 sm:w-5 h-[1.5px] bg-[#80011F] rounded-full inline-block" />
              <span className="text-xs sm:text-sm font-heading font-extrabold uppercase tracking-widest text-[#80011F]">
                APPAREL SOLUTIONS ACROSS INDUSTRIES
              </span>
              <span className="w-4 sm:w-5 h-[1.5px] bg-[#80011F] rounded-full inline-block" />
            </div>

            <h2 className="text-[26px] xs:text-[28px] sm:text-[34px] font-heading font-black tracking-tight leading-tight text-charcoal-900">
              <span className="block">Every Industry Has a&nbsp;Brand.</span>
              <span className="text-[#80011F] block">We Help You Wear&nbsp;It.</span>
            </h2>
          </div>

          {/* Center Product Image Showcase: Card Design Removed, Border & Background Removed */}
          <div className="relative flex-1 w-full max-w-[340px] sm:max-w-[390px] md:max-w-[430px] flex items-center justify-center my-1.5 overflow-hidden z-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeMobileCard.id}
                initial={{ opacity: 0, x: scrollDir >= 0 ? 50 : -50, scale: 0.94 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: scrollDir >= 0 ? -50 : 50, scale: 0.94 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="w-full h-full flex flex-col items-center justify-center"
              >
                <Link
                  to={`/category/${activeMobileCard.categorySlug}`}
                  className="w-full max-h-[360px] sm:max-h-[420px] flex flex-col justify-between overflow-hidden bg-transparent border-none shadow-none p-1"
                >
                  {/* Top Bar: Name centered above image in bigger size + Arrow with no background */}
                  <div className="relative w-full flex items-center justify-center z-10 mb-2 px-6">
                    <span className="text-[14px] xs:text-[15px] sm:text-[17px] font-sans font-semibold tracking-[0.08em] text-[#82132C] uppercase text-center">
                      {activeMobileCard.badge}
                    </span>

                    <div
                      aria-label={`Explore ${activeMobileCard.title}`}
                      className="absolute top-0 right-1 text-[#82132C] transition-transform duration-300"
                    >
                      <ArrowRight className="w-5 h-5 -rotate-45 stroke-[2.4] text-[#82132C]" />
                    </div>
                  </div>

                  {/* Model Image: Pure image, No card container background or border */}
                  <div className="relative flex-1 w-full flex items-end justify-center overflow-hidden">
                    <img
                      src={activeMobileCard.image}
                      alt={activeMobileCard.title}
                      className="w-full max-h-[290px] sm:max-h-[350px] object-contain object-bottom drop-shadow-md"
                      loading="eager"
                    />
                  </div>
                </Link>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Bottom Product Details & Action Button: Responsive font size */}
          <div className="w-full max-w-sm sm:max-w-md flex flex-col items-center text-center z-10 shrink-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeMobileCard.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="mb-1.5"
              >
                <h3 className="font-heading font-black text-2xl sm:text-[26px] text-charcoal-900 leading-snug">
                  {activeMobileCard.title}
                </h3>
                <p className="text-sm sm:text-base text-charcoal-700 font-semibold mt-1">
                  {activeMobileCard.subtitle}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Progress Indicators */}
            <div className="flex items-center justify-center gap-2 mt-2">
              {sectorCards.map((sector, idx) => (
                <div
                  key={sector.id}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === mobileIndex ? 'w-6 bg-[#82132C]' : 'w-1.5 bg-[#82132C]/30'
                  }`}
                />
              ))}
            </div>
          </div>

        </div>
      </div>

    </section>
  );
};

export default SectorShowcase;
