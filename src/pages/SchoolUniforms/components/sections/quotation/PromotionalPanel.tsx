import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

interface PromotionalPanelProps {
  isVisible: boolean;
}

export function PromotionalPanel({ isVisible }: PromotionalPanelProps) {
  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-[#6B021C] via-[#59061A] to-[#34010C] px-6 py-10 text-white transition-all duration-700 ease-out sm:px-10 sm:py-12 lg:px-14 lg:py-14 ${
        isVisible ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'
      }`}
    >
      {/* Top-right & bottom-left subtle golden decorative curved accents */}
      <svg
        aria-hidden="true"
        viewBox="0 0 180 120"
        fill="none"
        className="pointer-events-none absolute right-0 top-0 h-24 w-36 select-none sm:h-28 sm:w-40"
      >
        <path
          d="M 180 0 C 122 18, 72 52, 24 102 C 62 72, 118 42, 180 28 Z"
          fill="#D4AF37"
          opacity="0.88"
        />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 180 100"
        fill="none"
        className="pointer-events-none absolute bottom-0 left-0 h-20 w-36 select-none"
      >
        <path
          d="M 0 100 C 52 72, 108 54, 166 50 C 110 66, 54 84, 0 100 Z"
          fill="#D4AF37"
          opacity="0.85"
        />
      </svg>

      <div className="relative z-10 mx-auto flex max-w-[1320px] flex-col items-center justify-between gap-8 lg:flex-row lg:gap-12">
        {/* Left Text Content */}
        <div className="max-w-xl text-left">
          <p className="text-[12.5px] font-medium uppercase tracking-[0.14em] text-[#E5C158] sm:text-[13.5px]">
            PLANNING FOR THE
          </p>

          <h2 className="mt-2 font-heading text-[30px] font-semibold uppercase leading-[1.12] tracking-[-0.015em] text-white sm:text-[36px] xl:text-[42px]">
            2027–28
            <br />
            <span className="relative inline-block">
              ACADEMIC YEAR?
              <svg
                aria-hidden="true"
                viewBox="0 0 240 12"
                fill="none"
                preserveAspectRatio="none"
                className="pointer-events-none absolute -bottom-1.5 left-0 h-2.5 w-[78%]"
              >
                <path
                  d="M 2 9 C 72 3, 162 3, 238 8"
                  stroke="#D4AF37"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h2>

          <p className="mt-4 text-[15px] font-normal leading-[1.55] text-white/95 sm:text-[16.5px]">
            Start planning your school&apos;s apparel requirements with TeesZone.
          </p>
          <p className="mt-1.5 text-[14px] font-normal leading-[1.55] text-rose-100/85 sm:text-[15.5px]">
            Let&apos;s create uniforms that represent your institution with pride.
          </p>

          <div className="mt-6">
            <Link
              to="/school-uniform-enquiry"
              className="group inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-full bg-[#FFF7ED] px-7 py-3 text-[13.5px] font-heading font-semibold uppercase tracking-[0.04em] text-[#6B021C] shadow-[0_6px_18px_rgba(0,0,0,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_10px_24px_rgba(0,0,0,0.28)] active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C158] focus-visible:ring-offset-2 focus-visible:ring-offset-[#59061A] sm:w-auto sm:text-[14.5px]"
            >
              <span>Explore School Uniform Solutions</span>
              <ArrowRight
                className="h-4 w-4 stroke-[1.85] transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>

        {/* Right Folded School Uniform Product Image */}
        <div
          className={`relative z-10 mx-auto w-full max-w-[270px] transition-all duration-700 ease-out sm:max-w-[320px] lg:mx-0 lg:max-w-[360px] ${
            isVisible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
          }`}
          style={{ transitionDelay: '150ms' }}
        >
          <img
            src="/images/folded-school-uniform.png"
            alt="Folded school uniform polo shirt with matching shorts"
            className="block h-auto w-full object-contain drop-shadow-[0_18px_32px_rgba(20,0,6,0.45)]"
            width={800}
            height={640}
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>
    </div>
  );
}
