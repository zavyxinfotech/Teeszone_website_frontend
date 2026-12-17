export function HeroImage() {
  return (
    <>
      {/* Desktop Curved Image Composition (Right Half) */}
      <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[53%] overflow-hidden lg:block xl:w-[54%]">
        <svg className="absolute h-0 w-0" aria-hidden="true">
          <defs>
            <clipPath id="hero-desktop-curve" clipPathUnits="objectBoundingBox">
              <path d="M 0.25 0 C 0.06 0.24, 0.02 0.48, 0.14 0.78 C 0.18 0.88, 0.23 0.95, 0.27 1 L 1 1 L 1 0 Z" />
            </clipPath>
          </defs>
        </svg>

        {/* Subtle blue & yellow curved accents hugging the image boundary */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 640"
          fill="none"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        >
          {/* Upper-left burgundy curved accent */}
          <path
            d="M 142 0 C 26 160, 4 320, 74 495"
            stroke="#800020"
            strokeWidth="5"
            strokeLinecap="round"
            opacity="0.72"
          />
          {/* Lower-left subtle gold decorative curve */}
          <path
            d="M 52 465 C 76 520, 108 572, 152 624"
            stroke="#C9A227"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        </svg>

        <div
          className="animate-hero-image group pointer-events-auto relative h-full w-full"
          style={{ clipPath: 'url(#hero-desktop-curve)' }}
        >
          <img
            src="/images/hero-school-students.jpg"
            alt="School students wearing customised white and navy school uniforms on campus"
            className="h-full w-full object-cover object-[58%_16%] transition-transform duration-700 ease-out group-hover:scale-[1.02]"
            width={1200}
            height={675}
            fetchPriority="high"
          />
        </div>
      </div>

      {/* Mobile & Tablet Curved Image Composition (Top of Hero) */}
      <div className="relative w-full overflow-hidden lg:hidden">
        <svg className="absolute h-0 w-0" aria-hidden="true">
          <defs>
            <clipPath id="hero-mobile-curve" clipPathUnits="objectBoundingBox">
              <path d="M 0 0 L 1 0 L 1 0.80 C 0.72 0.99, 0.28 0.99, 0 0.88 Z" />
            </clipPath>
          </defs>
        </svg>

        <div className="relative h-[250px] w-full sm:h-[330px]">
          <div
            className="animate-hero-image h-full w-full"
            style={{ clipPath: 'url(#hero-mobile-curve)' }}
          >
            <img
              src="/images/hero-school-students.jpg"
              alt="School students wearing customised white and navy school uniforms on campus"
              className="h-full w-full object-cover object-[58%_16%]"
              width={1200}
              height={675}
              fetchPriority="high"
            />
          </div>

          {/* Decorative blue & yellow curves along mobile bottom arc */}
          <svg
            aria-hidden="true"
            viewBox="0 0 400 260"
            fill="none"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <path
              d="M 120 250 C 235 258, 330 236, 400 202"
              stroke="#800020"
              strokeWidth="4.5"
              strokeLinecap="round"
              opacity="0.78"
            />
            <path
              d="M 10 232 C 55 245, 110 252, 168 252"
              stroke="#C9A227"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>
    </>
  );
}
