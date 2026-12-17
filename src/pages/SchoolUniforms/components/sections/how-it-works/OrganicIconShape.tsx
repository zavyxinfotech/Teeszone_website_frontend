import type { CSSProperties } from 'react';
import type { ProcessStep } from '@/data/schoolUniforms/process';
import { Icon } from '../../ui/Icon';

interface OrganicIconShapeProps {
  iconName: ProcessStep['iconName'];
  index: number;
  isVisible: boolean;
  size?: 'sm' | 'lg';
}

const MORPH_TIMINGS = [
  { duration: '6.8s', delay: '0s' },
  { duration: '7.5s', delay: '-1.8s' },
  { duration: '8.2s', delay: '-3.2s' },
  { duration: '7.1s', delay: '-0.9s' },
  { duration: '7.8s', delay: '-2.4s' },
];

export function OrganicIconShape({
  iconName,
  index,
  isVisible,
  size = 'lg',
}: OrganicIconShapeProps) {
  const isWarm = index % 2 === 1;
  const timing = MORPH_TIMINGS[index % MORPH_TIMINGS.length];
  const dimensions =
    size === 'sm' ? 'h-14 w-14 sm:h-16 sm:w-16' : 'h-[76px] w-[76px] xl:h-[84px] xl:w-[84px]';
  const iconSize = size === 'sm' ? 'h-5 w-5 sm:h-6 sm:w-6' : 'h-7 w-7';

  return (
    <div className={`relative flex shrink-0 items-center justify-center ${dimensions}`}>
      {/* Continuously morphing & gently floating organic background */}
      <div
        aria-hidden="true"
        style={
          {
            '--morph-duration': timing.duration,
            '--morph-delay': timing.delay,
          } as CSSProperties
        }
        className={`absolute inset-0 transition-transform duration-300 ease-out group-hover:scale-110 ${
          isVisible ? 'animate-organic-morph' : ''
        } ${isWarm ? 'bg-[#FBF2D8]' : 'bg-[#FDF2F4]'}`}
      />

      {/* Subtle thin golden decorative curve along lower-left contour */}
      <svg
        aria-hidden="true"
        viewBox="0 0 84 84"
        fill="none"
        className="pointer-events-none absolute -inset-1 h-[calc(100%+8px)] w-[calc(100%+8px)] transition-transform duration-300 ease-out group-hover:rotate-6"
      >
        <path
          d="M 10 48 C 12 64, 24 74, 42 76"
          stroke="#C9A227"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>

      {/* Sharp, stable burgundy line icon */}
      <Icon
        name={iconName}
        className={`relative z-10 stroke-[1.6] text-[#800020] transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:rotate-3 ${iconSize}`}
      />
    </div>
  );
}
