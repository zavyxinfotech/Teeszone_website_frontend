import { useEffect, useRef, useState } from 'react';
import { whyTeesZoneBenefits } from '@/data/schoolUniforms/benefits';
import { cn } from '@/lib/utils';
import { Container } from '../ui/Container';
import { Icon } from '../ui/Icon';
import { BenefitsList } from './why-choose/BenefitsList';
import { WhyChooseContent } from './why-choose/WhyChooseContent';

export function WhyTeesZoneSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const mobileRunwayRef = useRef<HTMLDivElement>(null);
  const mobileStickyRef = useRef<HTMLDivElement>(null);
  const [mobileStep, setMobileStep] = useState(0);
  const [mobileTarget, setMobileTarget] = useState(0);
  const [prefersReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const maxMobileStep = whyTeesZoneBenefits.length - 1;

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

  return (
    <section
      ref={sectionRef}
      id="why-teeszone"
      className="relative scroll-mt-20 overflow-x-clip bg-[#FFFDF9] lg:py-14"
    >
      {/* Desktop Layout (>= 1024px) */}
      <Container className="hidden lg:block">
        <WhyChooseContent />

        <div className="mt-6 grid grid-cols-12 items-center gap-10 xl:gap-14">
          <div className="col-span-5">
            <div className="w-full max-w-[440px] xl:max-w-[480px]">
              <img
                src="/images/why-teeszone-models.png"
                alt="Boy and girl students wearing TeesZone light-blue and navy customised school uniforms"
                className="block h-auto w-full object-contain"
                width={640}
                height={960}
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>

          <div className="col-span-7 pl-4">
            <BenefitsList sectionRef={sectionRef} />
          </div>
        </div>
      </Container>

      {/* Mobile & Tablet Sequential Scroll Layout (< 1024px) */}
      {prefersReducedMotion ? (
        <Container className="py-10 sm:py-12 lg:hidden">
          <WhyChooseContent />
          <div className="mt-6 flex items-center gap-3 sm:mt-8 sm:gap-6">
            <div className="w-[46%] shrink-0">
              <img
                src="/images/why-teeszone-models.png"
                alt="Boy and girl students wearing TeesZone light-blue and navy customised school uniforms"
                className="block h-auto w-full object-contain"
                width={640}
                height={960}
                loading="lazy"
                decoding="async"
              />
            </div>
            <ul className="min-w-0 flex-1 space-y-3.5">
              {whyTeesZoneBenefits.map((benefit) => (
                <li key={benefit.id} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#800020] text-[#FFF7ED]">
                    <Icon name={benefit.iconName} className="h-3.5 w-3.5 stroke-[1.7]" />
                  </span>
                  <span className="text-[13.5px] font-medium leading-[1.4] text-[#59061A]">
                    {benefit.text}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      ) : (
        <div ref={mobileRunwayRef} className="relative h-[265svh] lg:hidden">
          <div
            ref={mobileStickyRef}
            className="sticky top-[56px] flex h-[calc(100svh-56px)] flex-col justify-center bg-[#FFFDF9] py-5 sm:top-[68px] sm:h-[calc(100svh-68px)]"
          >
            <Container>
              <WhyChooseContent />

              <div className="mt-6 flex items-center gap-3 sm:mt-8 sm:gap-6">
                <div className="w-[44%] shrink-0">
                  <img
                    src="/images/why-teeszone-models.png"
                    alt="Boy and girl students wearing TeesZone light-blue and navy customised school uniforms"
                    className="block max-h-[52svh] w-full object-contain"
                    width={640}
                    height={960}
                    loading="lazy"
                    decoding="async"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="relative h-[165px] sm:h-[180px]">
                    {whyTeesZoneBenefits.map((benefit, index) => {
                      const isActive = index === mobileStep;
                      const isPast = index < mobileStep;

                      return (
                        <div
                          key={benefit.id}
                          aria-hidden={!isActive}
                          className={cn(
                            'absolute inset-0 flex flex-col justify-center transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]',
                            isActive
                              ? 'translate-y-0 opacity-100'
                              : isPast
                                ? '-translate-y-5 pointer-events-none opacity-0'
                                : 'translate-y-5 pointer-events-none opacity-0'
                          )}
                        >
                          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#800020] text-[#FFF7ED] shadow-soft">
                            <Icon name={benefit.iconName} className="h-5 w-5 stroke-[1.7]" />
                          </div>
                          <p className="text-[15px] font-medium leading-[1.45] text-[#59061A] sm:text-[18px]">
                            {benefit.text}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {/* Subtle step progress indicator */}
                  <div className="mt-3 flex items-center gap-2" aria-hidden="true">
                    <span className="font-heading text-[11.5px] font-medium text-[#800020]">
                      0{mobileStep + 1} / 0{whyTeesZoneBenefits.length}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {whyTeesZoneBenefits.map((b, idx) => (
                        <span
                          key={b.id}
                          className={cn(
                            'h-1.5 rounded-full transition-all duration-300',
                            idx === mobileStep ? 'w-5 bg-[#800020]' : 'w-1.5 bg-[#E2C799]'
                          )}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </Container>
          </div>
        </div>
      )}
    </section>
  );
}
