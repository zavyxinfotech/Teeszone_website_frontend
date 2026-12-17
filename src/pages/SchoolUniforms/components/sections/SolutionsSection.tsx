import { useCallback, useEffect, useRef, useState } from 'react';
import { solutionsData } from '@/data/schoolUniforms/solutions';
import { cn } from '@/lib/utils';
import { Container } from '../ui/Container';
import { ShowcaseCard } from './solutions/ShowcaseCard';

const TRANSITION_LOCK_MS = 620;

export function SolutionsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [stage, setStage] = useState(0);
  const [isDesktop, setIsDesktop] = useState(() => {
    if (typeof window === 'undefined') return true;
    return window.innerWidth >= 1024;
  });
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [prefersReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const stageRef = useRef(0);
  const isLockedRef = useRef(false);
  const lockTimerRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  const maxStage = isDesktop ? solutionsData.length * 2 - 1 : solutionsData.length - 1;

  useEffect(() => {
    const handleResize = () => {
      const desktop = window.innerWidth >= 1024;
      setIsDesktop((prev) => {
        if (prev !== desktop) {
          const nextStage = desktop
            ? Math.min(solutionsData.length * 2 - 1, stageRef.current * 2)
            : Math.min(solutionsData.length - 1, Math.floor(stageRef.current / 2));
          stageRef.current = nextStage;
          setStage(nextStage);
        }
        return desktop;
      });
    };

    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const advanceStage = useCallback(
    (direction: 1 | -1) => {
      if (isLockedRef.current) return;

      const currentMax =
        window.innerWidth >= 1024 ? solutionsData.length * 2 - 1 : solutionsData.length - 1;
      const nextStage = stageRef.current + direction;
      if (nextStage < 0 || nextStage > currentMax) return;

      isLockedRef.current = true;
      stageRef.current = nextStage;
      setStage(nextStage);
      setExpandedId(null);

      if (lockTimerRef.current !== null) {
        window.clearTimeout(lockTimerRef.current);
      }
      lockTimerRef.current = window.setTimeout(() => {
        isLockedRef.current = false;
      }, TRANSITION_LOCK_MS);
    },
    []
  );

  useEffect(() => {
    if (prefersReducedMotion) return;
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    const getNavbarHeight = () => (window.innerWidth >= 640 ? 74 : 64);

    const isSectionEngaged = () => {
      const rect = sectionEl.getBoundingClientRect();
      const navH = getNavbarHeight();
      return rect.top <= navH + 28 && rect.bottom >= window.innerHeight - 28;
    };

    const alignSectionToNavbar = () => {
      const rect = sectionEl.getBoundingClientRect();
      const navH = getNavbarHeight();
      if (Math.abs(rect.top - navH) > 4) {
        window.scrollTo({
          top: window.scrollY + rect.top - navH,
          behavior: 'auto',
        });
      }
    };

    const handleWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 8) return;
      if (!isSectionEngaged()) return;

      const direction: 1 | -1 = e.deltaY > 0 ? 1 : -1;
      const currentMax =
        window.innerWidth >= 1024 ? solutionsData.length * 2 - 1 : solutionsData.length - 1;

      // Release scroll at section boundaries
      if (
        (direction === 1 && stageRef.current >= currentMax) ||
        (direction === -1 && stageRef.current <= 0)
      ) {
        return;
      }

      e.preventDefault();
      alignSectionToNavbar();
      advanceStage(direction);
    };

    const handleTouchStart = (e: TouchEvent) => {
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (touchStartYRef.current === null) return;
      if (!isSectionEngaged()) return;

      const currentY = e.touches[0]?.clientY ?? touchStartYRef.current;
      const deltaY = touchStartYRef.current - currentY;
      if (Math.abs(deltaY) < 22) return;

      const direction: 1 | -1 = deltaY > 0 ? 1 : -1;
      const currentMax =
        window.innerWidth >= 1024 ? solutionsData.length * 2 - 1 : solutionsData.length - 1;

      if (
        (direction === 1 && stageRef.current >= currentMax) ||
        (direction === -1 && stageRef.current <= 0)
      ) {
        return;
      }

      e.preventDefault();
      touchStartYRef.current = null;
      alignSectionToNavbar();
      advanceStage(direction);
    };

    const handleTouchEnd = () => {
      touchStartYRef.current = null;
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      if (lockTimerRef.current !== null) {
        window.clearTimeout(lockTimerRef.current);
      }
    };
  }, [advanceStage, prefersReducedMotion]);

  const activeCardIndex = isDesktop ? Math.floor(stage / 2) : stage;
  const showDesktopText = isDesktop && stage % 2 === 1;

  const handleToggleMobileExpand = (id: string) => {
    if (window.innerWidth >= 1024) return;
    setExpandedId((prev) => (prev === id ? null : id));
  };

  if (prefersReducedMotion) {
    return (
      <section id="solutions" className="scroll-mt-16 bg-[#FFFDF9] py-8 sm:scroll-mt-[74px] sm:py-10">
        <Container className="mb-5">
          <div className="text-left">
            <h2 className="relative inline-block font-heading text-[24px] font-semibold leading-[1.2] tracking-[-0.02em] text-[#59061A] sm:text-[32px] lg:text-[38px]">
              <span>Complete School Apparel Solutions</span>
              <br />
              <span className="relative inline-block text-[#800020]">
                Under One Roof
                <svg
                  aria-hidden="true"
                  viewBox="0 0 260 14"
                  fill="none"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute -bottom-1.5 left-0 h-2.5 w-[92%]"
                >
                  <path
                    d="M 3 10 C 80 3, 182 3, 257 9"
                    stroke="#C9A227"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h2>
          </div>
        </Container>

        <div className="w-full space-y-5">
          {solutionsData.map((solution, index) => (
            <div key={solution.id} className="h-[360px] w-full overflow-hidden sm:h-[440px] lg:h-[520px]">
              <ShowcaseCard
                solution={solution}
                isFirst={index === 0}
                isActive={true}
                showDesktopText={true}
                isMobileExpanded={expandedId === solution.id}
                onToggleMobileExpand={() => handleToggleMobileExpand(solution.id)}
              />
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      id="solutions"
      aria-label="Complete School Apparel Solutions Under One Roof"
      className="relative flex h-[calc(100svh-64px)] w-full scroll-mt-16 flex-col overflow-hidden bg-[#FFFDF9] sm:h-[calc(100svh-74px)] sm:scroll-mt-[74px]"
    >
      {/* Top-Left Compact Section Heading Outside the Showcase */}
      <Container className="shrink-0 py-3.5 sm:py-4 lg:py-5">
        <div className="text-left">
          <h2 className="relative inline-block font-heading text-[22px] font-semibold leading-[1.2] tracking-[-0.02em] text-[#59061A] min-[375px]:text-[24px] sm:text-[30px] lg:text-[36px] xl:text-[40px]">
            <span>Complete School Apparel Solutions</span>
            <br />
            <span className="relative inline-block text-[#800020]">
              Under One Roof
              <svg
                aria-hidden="true"
                viewBox="0 0 260 14"
                fill="none"
                preserveAspectRatio="none"
                className="pointer-events-none absolute -bottom-1.5 left-0 h-2 w-[92%] sm:-bottom-2 sm:h-2.5"
              >
                <path
                  d="M 3 10 C 80 3, 182 3, 257 9"
                  stroke="#C9A227"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h2>
        </div>
      </Container>

      {/* Full-Screen Remaining Height Showcase (Zero Empty Space Below) */}
      <div className="relative min-h-0 w-full flex-1 overflow-hidden">
        {solutionsData.map((solution, index) => {
          const offsetPercent = (index - activeCardIndex) * 100;
          const isCurrent = index === activeCardIndex;

          return (
            <div
              key={solution.id}
              style={{ transform: `translate3d(0, ${offsetPercent}%, 0)` }}
              className={cn(
                'absolute inset-0 h-full w-full transition-transform duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform',
                isCurrent ? 'z-20' : index < activeCardIndex ? 'z-10' : 'z-10'
              )}
            >
              <ShowcaseCard
                solution={solution}
                isFirst={index === 0}
                isActive={isCurrent}
                showDesktopText={isCurrent && showDesktopText}
                isMobileExpanded={isCurrent && expandedId === solution.id}
                onToggleMobileExpand={() => handleToggleMobileExpand(solution.id)}
              />
            </div>
          );
        })}
      </div>

      {/* Hidden accessible stage indicator for screen readers */}
      <span className="sr-only" aria-live="polite">
        Showing {solutionsData[activeCardIndex]?.title} ({stage + 1} of {maxStage + 1})
      </span>
    </section>
  );
}
