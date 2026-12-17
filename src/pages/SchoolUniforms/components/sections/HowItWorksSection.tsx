import { useEffect, useRef, useState } from 'react';
import { processSteps } from '@/data/schoolUniforms/process';
import { cn } from '@/lib/utils';
import { Container } from '../ui/Container';
import { OrganicIconShape } from './how-it-works/OrganicIconShape';
import { ProcessStepItem } from './how-it-works/ProcessStepItem';

export function HowItWorksSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const mobileRunwayRef = useRef<HTMLDivElement>(null);
  const mobileStickyRef = useRef<HTMLDivElement>(null);
  const [prefersReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [isVisible, setIsVisible] = useState(() => {
    if (typeof window === 'undefined') return true;
    return (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      typeof IntersectionObserver === 'undefined'
    );
  });
  const [mobileStep, setMobileStep] = useState(0);
  const [mobileTarget, setMobileTarget] = useState(0);

  const maxMobileStep = processSteps.length - 1;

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

  useEffect(() => {
    if (prefersReducedMotion) return;
    const runwayEl = mobileRunwayRef.current;
    const stickyEl = mobileStickyRef.current;
    if (!runwayEl || !stickyEl) return;

    let rafId: number | null = null;

    const updateMobileStep = () => {
      rafId = null;
      if (window.innerWidth >= 1024) return;
      const stickyTop = Number.parseFloat(window.getComputedStyle(stickyEl).top) || 56;
      const rect = runwayEl.getBoundingClientRect();
      const maxTravel = Math.max(1, runwayEl.offsetHeight - stickyEl.offsetHeight);
      const scrolled = stickyTop - rect.top;
      const progress = Math.max(0, Math.min(1, scrolled / maxTravel));
      const nextTarget = Math.min(maxMobileStep, Math.floor(progress * (maxMobileStep + 0.999)));
      setMobileTarget((prev) => (prev === nextTarget ? prev : nextTarget));
    };

    const schedule = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateMobileStep);
    };

    updateMobileStep();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [maxMobileStep, prefersReducedMotion]);

  useEffect(() => {
    if (prefersReducedMotion || mobileStep === mobileTarget) return;
    const dir = mobileTarget > mobileStep ? 1 : -1;
    const timer = window.setTimeout(() => {
      setMobileStep((prev) => Math.max(0, Math.min(maxMobileStep, prev + dir)));
    }, Math.abs(mobileTarget - mobileStep) > 1 ? 110 : 0);
    return () => window.clearTimeout(timer);
  }, [maxMobileStep, mobileStep, mobileTarget, prefersReducedMotion]);

  const headingBlock = (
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
  );

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      className="relative scroll-mt-20 overflow-x-clip bg-[#FFF7ED]/60 lg:py-16"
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

      {/* Desktop 5-Column Horizontal Timeline (>= 1024px) */}
      <Container className="relative z-10 hidden lg:block">
        {headingBlock}

        <div className="relative mt-16">
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute left-[10%] right-[10%] top-[98px] transition-opacity duration-700 ease-out xl:top-[106px] ${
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
              <circle cx="125" cy="14" r="4.5" fill="#C9A227" />
              <circle cx="375" cy="14" r="4.5" fill="#C9A227" />
              <circle cx="625" cy="14" r="4.5" fill="#C9A227" />
              <circle cx="875" cy="14" r="4.5" fill="#C9A227" />
            </svg>
          </div>

          <ol className="grid grid-cols-5 gap-4">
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

      {/* Mobile & Tablet Layout (< 1024px) */}
      {prefersReducedMotion ? (
        <Container className="relative z-10 py-10 sm:py-12 lg:hidden">
          {headingBlock}
          <div className="relative mt-11 sm:mt-14">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-7 left-[4px] top-7 w-[2px] bg-[#EBD5DA]"
            />
            <ol className="flex flex-col gap-5">
              {processSteps.map((step, index) => (
                <ProcessStepItem
                  key={step.stepNumber}
                  step={step}
                  index={index}
                  isVisible={true}
                />
              ))}
            </ol>
          </div>
        </Container>
      ) : (
        <div ref={mobileRunwayRef} className="relative z-10 h-[270svh] lg:hidden">
          <div
            ref={mobileStickyRef}
            className="sticky top-[56px] flex h-[calc(100svh-56px)] flex-col justify-center py-6 sm:top-[68px] sm:h-[calc(100svh-68px)]"
          >
            <Container>
              {headingBlock}

              {/* Single Sequential Active Step Showcase */}
              <div className="relative mx-auto mt-8 h-[230px] w-full max-w-sm">
                {processSteps.map((step, index) => {
                  const isActive = index === mobileStep;
                  const isPast = index < mobileStep;

                  return (
                    <div
                      key={step.stepNumber}
                      aria-hidden={!isActive}
                      className={cn(
                        'absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-[#FFFDF9]/90 px-6 py-6 text-center shadow-soft transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]',
                        isActive
                          ? 'translate-y-0 scale-100 opacity-100'
                          : isPast
                            ? '-translate-y-6 scale-95 pointer-events-none opacity-0'
                            : 'translate-y-6 scale-95 pointer-events-none opacity-0'
                      )}
                    >
                      <div className="relative flex flex-col items-center">
                        <OrganicIconShape
                          iconName={step.iconName}
                          index={index}
                          isVisible={isActive}
                          size="lg"
                        />
                        <span className="-mt-3 relative z-10 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#800020] text-[12px] font-medium text-white ring-4 ring-[#FFFDF9]">
                          {step.stepNumber}
                        </span>
                      </div>

                      <p className="mt-4 max-w-[260px] text-[15.5px] font-medium leading-[1.48] text-[#0F172A] sm:text-[17px]">
                        {step.label}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Mobile Sequential Progress Indicator */}
              <div className="mt-5 flex items-center justify-center gap-2" aria-hidden="true">
                <span className="font-heading text-[12px] font-medium text-[#800020]">
                  Step 0{mobileStep + 1} / 0{processSteps.length}
                </span>
                <div className="flex items-center gap-1.5">
                  {processSteps.map((s, idx) => (
                    <span
                      key={s.stepNumber}
                      className={cn(
                        'h-1.5 rounded-full transition-all duration-300',
                        idx === mobileStep ? 'w-5 bg-[#800020]' : 'w-1.5 bg-[#E2C799]'
                      )}
                    />
                  ))}
                </div>
              </div>
            </Container>
          </div>
        </div>
      )}
    </section>
  );
}
