import type { SolutionItem } from '@/data/schoolUniforms/solutions';
import { cn } from '@/lib/utils';

interface ShowcaseCardProps {
  solution: SolutionItem;
  isFirst?: boolean;
  isActive: boolean;
  showDesktopText: boolean;
  isMobileExpanded: boolean;
  onToggleMobileExpand: () => void;
}

export function ShowcaseCard({
  solution,
  isFirst = false,
  isActive,
  showDesktopText,
  isMobileExpanded,
  onToggleMobileExpand,
}: ShowcaseCardProps) {
  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#FFFDF9] lg:flex-row">
      {/* Image Area (Desktop: 100% -> 55% on text stage; Mobile: full available height) */}
      <button
        type="button"
        onClick={onToggleMobileExpand}
        aria-expanded={isMobileExpanded}
        aria-label={`${solution.title}. ${isMobileExpanded ? 'Hide description' : 'View description'}`}
        className={cn(
          'relative block h-full w-full flex-1 overflow-hidden text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#800020] lg:flex-none lg:cursor-default',
          'transition-[width] duration-600 ease-[cubic-bezier(0.22,1,0.36,1)]',
          showDesktopText ? 'lg:w-[55%]' : 'lg:w-full'
        )}
      >
        {/* Desktop Image */}
        <img
          src={solution.image}
          alt={solution.imageAlt}
          style={{ objectPosition: solution.desktopObjectPosition || 'center center' }}
          className="hidden h-full w-full object-cover lg:block"
          width={1920}
          height={1080}
          loading={isFirst ? 'eager' : 'eager'}
          decoding="async"
        />

        {/* Mobile & Tablet Image */}
        <img
          src={solution.image}
          alt={solution.imageAlt}
          style={{ objectPosition: solution.mobileObjectPosition || 'center 20%' }}
          className="block h-full w-full object-cover lg:hidden"
          width={1200}
          height={750}
          loading={isFirst ? 'eager' : 'eager'}
          decoding="async"
        />

        {/* White Title Label Sliding In From Left Border */}
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute bottom-4 left-0 z-10 rounded-r-lg border-l-4 border-[#800020] bg-white px-4 py-2.5 shadow-[0_6px_20px_rgba(89,6,26,0.14)] transition-all duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] sm:bottom-6 sm:px-5 sm:py-3',
            isActive && !showDesktopText && !isMobileExpanded
              ? 'translate-x-0 opacity-100'
              : '-translate-x-full opacity-0'
          )}
        >
          <p className="font-heading text-[16px] font-semibold leading-snug tracking-[-0.01em] text-[#59061A] sm:text-[20px] lg:text-[22px]">
            {solution.title}
          </p>
        </div>
      </button>

      {/* Desktop Right-Side 45% Description Panel (Scroll-Triggered Only, No Hover) */}
      <div
        className={cn(
          'hidden overflow-hidden bg-[#FFFDF9] lg:flex lg:h-full lg:flex-col lg:justify-center',
          'transition-[width,opacity] duration-600 ease-[cubic-bezier(0.22,1,0.36,1)]',
          showDesktopText ? 'lg:w-[45%] lg:opacity-100' : 'pointer-events-none lg:w-0 lg:opacity-0'
        )}
      >
        <div
          className={cn(
            'w-full min-w-[340px] px-8 py-8 xl:px-14 transition-all duration-600 ease-[cubic-bezier(0.22,1,0.36,1)]',
            showDesktopText ? 'translate-x-0 opacity-100' : 'translate-x-10 opacity-0'
          )}
        >
          <h3 className="font-heading text-[28px] font-semibold leading-[1.22] tracking-[-0.02em] text-[#59061A] xl:text-[34px]">
            {solution.title}
          </h3>
          <div className="mt-3 h-[3px] w-16 rounded-full bg-[#C9A227]" aria-hidden="true" />
          <p className="mt-5 max-w-lg text-[16px] font-normal leading-[1.68] text-[#475569] xl:text-[17.5px]">
            {solution.description}
          </p>
        </div>
      </div>

      {/* Mobile & Tablet Description Panel (Below Image on Tap) */}
      <div
        className={cn(
          'grid bg-white transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:hidden',
          isMobileExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        )}
      >
        <div className="overflow-hidden">
          <div className="px-5 py-4 sm:px-7 sm:py-5">
            <h3 className="font-heading text-[18px] font-semibold leading-snug text-[#59061A] sm:text-[21px]">
              {solution.title}
            </h3>
            <div className="mt-2 h-[2.5px] w-12 rounded-full bg-[#C9A227]" aria-hidden="true" />
            <p className="mt-2 text-[14px] font-normal leading-[1.6] text-[#475569] sm:text-[15.5px]">
              {solution.description}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
