import { useEffect, useState } from 'react';

const SERVICE_NAMES = [
  'Custom Manufacturing',
  'Quality Fabrics',
  'Custom Branding',
  'Supply Coordination',
  'Institutional Apparel Solutions',
] as const;

interface ServiceTextOverlayProps {
  isPlaying: boolean;
}

export function ServiceTextOverlay({ isPlaying }: ServiceTextOverlayProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [prefersReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (prefersReducedMotion || !isPlaying) return;

    const intervalId = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SERVICE_NAMES.length);
    }, 3000);

    return () => window.clearInterval(intervalId);
  }, [prefersReducedMotion, isPlaying]);

  return (
    <div
      aria-live="polite"
      className="service-text-overlay pointer-events-none absolute inset-x-0 bottom-7 z-20 flex justify-center pl-14 pr-4 sm:bottom-10 sm:px-20 lg:bottom-12"
    >
      <div className="overflow-hidden py-1">
        <p
          key={prefersReducedMotion ? 'reduced' : activeIndex}
          className={`animated-service-text text-center text-[22px] font-semibold leading-tight tracking-[-0.015em] text-white drop-shadow-[0_2px_14px_rgba(6,21,56,0.75)] min-[375px]:text-[24px] sm:text-[30px] md:text-[34px] lg:text-[38px] xl:text-[42px] ${
            prefersReducedMotion || !isPlaying ? '' : 'animate-service-text-cycle'
          }`}
        >
          {SERVICE_NAMES[activeIndex]}
        </p>
      </div>
    </div>
  );
}
