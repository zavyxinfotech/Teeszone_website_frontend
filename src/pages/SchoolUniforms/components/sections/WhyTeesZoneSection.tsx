import { useRef } from 'react';
import { Container } from '../ui/Container';
import { BenefitsList } from './why-choose/BenefitsList';
import { WhyChooseContent } from './why-choose/WhyChooseContent';

export function WhyTeesZoneSection() {
  const sectionRef = useRef<HTMLElement>(null);

  return (
    <section
      ref={sectionRef}
      id="why-teeszone"
      className="relative scroll-mt-20 overflow-hidden bg-[#FFFDF9] py-10 sm:py-12 lg:py-14"
    >
      <Container>
        {/* Top Row: Badge + Heading (1-line on desktop, 2-lines on mobile) */}
        <WhyChooseContent />

        {/* Desktop 2-Column Content Row (>= 1024px) */}
        <div className="mt-6 hidden lg:grid lg:grid-cols-12 lg:items-center lg:gap-10 xl:gap-14">
          <div className="lg:col-span-5">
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

          <div className="lg:col-span-7 lg:pl-4">
            <BenefitsList sectionRef={sectionRef} />
          </div>
        </div>

        {/* Mobile & Tablet 2-Column Content Row (< 1024px) */}
        <div className="mt-6 flex items-center gap-3 sm:mt-8 sm:gap-6 lg:hidden">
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

          <div className="min-w-0 flex-1">
            <BenefitsList sectionRef={sectionRef} />
          </div>
        </div>
      </Container>
    </section>
  );
}
