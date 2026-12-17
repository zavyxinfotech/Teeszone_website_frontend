import { useEffect, useRef, useState } from 'react';
import { processSteps } from '@/data/schoolUniforms/process';
import { Container } from '../ui/Container';
import { ProcessStepItem } from './how-it-works/ProcessStepItem';

export function HowItWorksSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState(() => {
    if (typeof window === 'undefined') return true;
    return (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      typeof IntersectionObserver === 'undefined'
    );
  });

  useEffect(() => {
    if (isVisible) return;
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.14 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [isVisible]);

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      className="relative scroll-mt-20 overflow-hidden bg-[#FFF7ED]/60 py-10 sm:py-12 lg:py-16"
    >
      {/* Subtle upper-corner soft cream/rose tint */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      >
        <svg
          viewBox="0 0 1440 420"
          fill="none"
          preserveAspectRatio="none"
          className="absolute inset-x-0 top-0 h-[260px] w-full sm:h-[300px]"
        >
          <path
            d="M 0 0 L 290 0 C 215 65, 130 98, 45 142 C 18 156, 6 172, 0 190 Z"
            fill="#FDF2F4"
            opacity="0.75"
          />
          <path
            d="M 1180 0 L 1440 0 L 1440 165 C 1345 140, 1245 78, 1180 0 Z"
            fill="#FDF2F4"
            opacity="0.6"
          />
        </svg>
      </div>

      <Container className="relative z-10">
        {/* Centered Editorial Heading & Subtitle */}
        <div
          className={`mx-auto max-w-[540px] text-center transition-all duration-700 ease-out ${
            isVisible ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'
          }`}
        >
          <h2 className="relative inline-block font-heading text-[30px] font-semibold leading-[1.2] tracking-[-0.02em] text-[#59061A] sm:text-[36px] lg:text-[42px]">
            <span>How It Works</span>

            {/* Subtle golden hand-drawn curved underline */}
            <svg
              aria-hidden="true"
              viewBox="0 0 210 14"
              fill="none"
              preserveAspectRatio="none"
              className="pointer-events-none absolute -bottom-2 left-1/2 h-2.5 w-[86%] -translate-x-1/2 sm:-bottom-2.5 sm:h-3"
            >
              <path
                d="M 4 10 C 68 3, 146 3, 206 9"
                stroke="#C9A227"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </svg>

            {/* Restrained decorative golden strokes top-right */}
            <svg
              aria-hidden="true"
              viewBox="0 0 28 24"
              fill="none"
              className="pointer-events-none absolute -right-6 -top-3 h-5 w-6 sm:-right-8 sm:-top-3.5"
            >
              <path
                d="M4 16 L8 6 M13 18 L21 11 M16 22 L24 20"
                stroke="#C9A227"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          </h2>

          <p className="mt-5 text-[15px] font-normal text-[#475569] sm:mt-6 sm:text-[16px]">
            Simple. Structured. Professional.
          </p>
        </div>

        {/* 5-Step Timeline */}
        <div className="relative mt-11 sm:mt-14 lg:mt-16">
          {/* Mobile Vertical Curved Connector Line (< lg) */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute bottom-7 left-[4px] top-7 w-[2px] bg-[#EBD5DA] transition-transform duration-700 ease-out origin-top lg:hidden ${
              isVisible ? 'scale-y-100' : 'scale-y-0'
            }`}
            style={{ transitionDelay: '150ms' }}
          />

          {/* Desktop Delicate Curved Horizontal Timeline with Golden Connection Dots (>= lg) */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute left-[10%] right-[10%] top-[98px] hidden transition-opacity duration-700 ease-out xl:top-[106px] lg:block ${
              isVisible ? 'opacity-100' : 'opacity-0'
            }`}
            style={{ transitionDelay: '220ms' }}
          >
            <svg
              viewBox="0 0 1000 28"
              fill="none"
              preserveAspectRatio="none"
              className="h-7 w-full"
            >
              <path
                d="M 0 14 Q 62.5 2, 125 14 T 250 14 Q 312.5 2, 375 14 T 500 14 Q 562.5 2, 625 14 T 750 14 Q 812.5 2, 875 14 T 1000 14"
                stroke="#EBD5DA"
                strokeWidth="2"
                fill="none"
              />
              {/* Golden connection dots between step nodes */}
              <circle cx="125" cy="14" r="4.5" fill="#C9A227" />
              <circle cx="375" cy="14" r="4.5" fill="#C9A227" />
              <circle cx="625" cy="14" r="4.5" fill="#C9A227" />
              <circle cx="875" cy="14" r="4.5" fill="#C9A227" />
            </svg>
          </div>

          <ol className="flex flex-col gap-5 lg:grid lg:grid-cols-5 lg:gap-4">
            {processSteps.map((step, index) => (
              <ProcessStepItem
                key={step.stepNumber}
                step={step}
                index={index}
                isVisible={isVisible}
              />
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
