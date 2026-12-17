import { Container } from '../ui/Container';
import { HeroContent } from './hero/HeroContent';
import { HeroDecorations } from './hero/HeroDecorations';
import { HeroImage } from './hero/HeroImage';

export function HeroSection() {
  return (
    <section
      id="hero"
      className="relative overflow-hidden bg-[#FFFDF9] py-8 sm:py-10 lg:py-0"
    >
      <HeroDecorations />

      {/* Desktop Right-Half Curved Image + Mobile Top Curved Image */}
      <div className="relative lg:min-h-[580px] xl:min-h-[600px]">
        <HeroImage />

        <Container className="relative z-10 pt-5 pb-4 sm:pt-7 sm:pb-6 lg:py-16 xl:py-20">
          <div className="lg:w-[50%] xl:w-[49%]">
            <HeroContent />
          </div>
        </Container>
      </div>
    </section>
  );
}
