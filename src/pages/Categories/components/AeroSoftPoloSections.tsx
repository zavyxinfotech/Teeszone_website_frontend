import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Building2,
  Store,
  TrendingUp,
  Factory,
  Headphones,
  Megaphone,
  ChevronDown,
  ArrowRight,
} from 'lucide-react';
import { AeroSoftFabricShowcase } from './AeroSoftFabricShowcase';
import { AeroSoftSpecsInfographic } from './AeroSoftSpecsInfographic';
import {
  AEROSOFT_COLOURS,
  AEROSOFT_APPLICATIONS,
  AEROSOFT_FAQS,
  AeroSoftColour,
} from '@/data/aerosoftPolo';

interface AeroSoftPoloSectionsProps {
  onQuoteClick: () => void;
}

const APPLICATION_ICONS = [
  Briefcase,
  Building2,
  Store,
  TrendingUp,
  Factory,
  Headphones,
  Megaphone,
] as const;

export const AeroSoftPoloSections: React.FC<AeroSoftPoloSectionsProps> = ({ onQuoteClick }) => {
  const [selectedColour, setSelectedColour] = useState<AeroSoftColour>(AEROSOFT_COLOURS[0]);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const toggleFaq = (idx: number) => {
    setOpenFaqIndex(openFaqIndex === idx ? null : idx);
  };

  return (
    <>
      {/* 2. AEROSOFT FABRIC FEATURES — CINEMATIC 3D SHOWCASE */}
      <AeroSoftFabricShowcase />

      {/* 3. PRODUCT SPECIFICATIONS & CUSTOM LOGO INFOGRAPHIC */}
      <AeroSoftSpecsInfographic onQuoteClick={onQuoteClick} />

      {/* 4. EXACT AEROSOFT 20-COLOUR COLLECTION (Matches Corporate Uniforms Colour Layout) */}
      <section
        id="aerosoft-colours"
        aria-labelledby="aerosoft-colours-heading"
        className="py-14 sm:py-18 bg-[#FAF7F2] border-y border-burgundy-100/60"
      >
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="max-w-3xl">
            <span className="text-xs font-heading font-bold uppercase tracking-wider text-burgundy-700 bg-burgundy-50 px-3.5 py-1 rounded-full inline-block">
              BROCHURE COLOUR OPTIONS · MOQ 100 PCS / COLOUR
            </span>
            <h2
              id="aerosoft-colours-heading"
              className="text-2xl sm:text-3xl font-heading font-bold text-charcoal-900 mt-2.5"
            >
              Explore 20 Colours of AeroSoft Polo T-Shirts
            </h2>
            <p className="text-sm sm:text-base text-charcoal-600 mt-1.5 leading-relaxed">
              Reference shades visually matched to the AeroSoft Polo brochure swatch sheet. Colour
              availability is subject to active production batch and stock confirmation.
            </p>
          </div>

          {/* 20 Brochure Swatch Cards Matching Corporate Uniforms Visual Presentation */}
          <div
            className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4"
            role="list"
            aria-label="20 AeroSoft Polo T-Shirt Colours"
          >
            {AEROSOFT_COLOURS.map((colour) => {
              const isSelected = selectedColour.number === colour.number;
              return (
                <button
                  key={colour.number}
                  type="button"
                  role="listitem"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedColour(colour)}
                  className={`text-left rounded-2xl p-3 bg-white border transition-all cursor-pointer flex items-center gap-3 ${
                    isSelected
                      ? 'border-burgundy-700 ring-2 ring-burgundy-700/20 shadow-soft'
                      : 'border-burgundy-100/80 hover:border-burgundy-400 shadow-2xs'
                  }`}
                >
                  <span
                    className="w-10 h-10 rounded-xl border border-charcoal-200/80 shrink-0 shadow-2xs"
                    style={{ backgroundColor: colour.swatchHex }}
                    aria-hidden="true"
                  />
                  <span className="min-w-0">
                    <span className="text-[10px] font-heading font-bold text-charcoal-400 block">
                      #{colour.number}
                    </span>
                    <span className="text-[11px] sm:text-sm font-heading font-bold text-charcoal-900 block leading-tight">
                      {colour.name}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* Compact Selected Colour Action Row (Preserves Functionality Without Selected Reference #01 Box) */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <p className="text-xs sm:text-sm text-charcoal-600">
              MOQ: 100 Pieces Per Colour · Batch availability confirmed prior to order approval.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to={`/contact?product=Corporate%20Polo%20T-shirts&mode=sample&colour=${encodeURIComponent(selectedColour.name)}`}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-burgundy-700 hover:bg-burgundy-800 text-white font-heading font-semibold text-xs sm:text-sm shadow-2xs transition-colors"
              >
                <span>Request Paid Sample ({selectedColour.name})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <button
                type="button"
                onClick={onQuoteClick}
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-white hover:bg-burgundy-50 text-burgundy-700 border border-burgundy-700/40 font-heading font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
              >
                Get Bulk Quote for This Colour
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 7. CORPORATE APPLICATIONS */}
      <section
        aria-labelledby="aerosoft-applications-heading"
        className="py-14 sm:py-18 bg-[#FFFDF9]"
      >
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8 sm:mb-10">
            <div className="max-w-2xl">
              <span className="text-xs font-heading font-bold uppercase tracking-wider text-burgundy-700 bg-burgundy-50 px-3.5 py-1 rounded-full inline-block">
                INDUSTRY APPLICATIONS
              </span>
              <h2
                id="aerosoft-applications-heading"
                className="text-2xl sm:text-3xl font-heading font-bold text-charcoal-900 mt-2.5"
              >
                Corporate Polo T-Shirts for Every Professional Environment
              </h2>
              <p className="text-sm sm:text-base text-charcoal-600 mt-1.5 leading-relaxed">
                Trusted custom corporate polo T-shirts engineered for diverse workplace teams,
                hospitality roles, retail floors, and branded corporate events.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 text-xs sm:text-sm font-heading font-semibold">
              <Link
                to="/category/corporate-uniforms"
                className="text-burgundy-700 hover:text-burgundy-800 underline underline-offset-4"
              >
                Explore Custom Corporate Uniforms
              </Link>
              <span className="text-charcoal-300" aria-hidden="true">
                |
              </span>
              <Link
                to="/gallery"
                className="text-burgundy-700 hover:text-burgundy-800 underline underline-offset-4"
              >
                View Client Portfolio
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {AEROSOFT_APPLICATIONS.map((app, idx) => {
              const Icon = APPLICATION_ICONS[idx % APPLICATION_ICONS.length];
              return (
                <div
                  key={app.id}
                  className="bg-white rounded-2xl p-5 border border-burgundy-100/80 shadow-2xs hover:shadow-soft transition-shadow duration-300"
                >
                  <div className="w-10 h-10 rounded-xl bg-burgundy-50 flex items-center justify-center text-burgundy-700 mb-3.5">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-heading font-bold text-base text-charcoal-900">
                    {app.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-charcoal-600 mt-1.5 leading-relaxed">
                    {app.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. PRODUCT FAQ */}
      <section
        aria-labelledby="aerosoft-faq-heading"
        className="py-14 sm:py-18 bg-[#FAF7F2] border-t border-burgundy-100/60"
      >
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-14 items-start">
            {/* Left: 3D FAQ Illustration */}
            <div className="lg:col-span-5 flex justify-center items-center lg:sticky lg:top-28">
              <img
                loading="lazy"
                decoding="async"
                src="/assets/images/faq-3d-illustration.webp"
                alt="AeroSoft Polo T-Shirts Frequently Asked Questions Illustration"
                className="w-full max-w-[400px] sm:max-w-[460px] lg:max-w-full h-auto object-contain drop-shadow-md select-none"
              />
            </div>

            {/* Right: All 11 SEO FAQs */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <span className="text-xs font-heading font-bold uppercase tracking-wider text-burgundy-700 bg-burgundy-50 px-3.5 py-1 rounded-full inline-block">
                  AEROSOFT POLO FAQs
                </span>
                <h2
                  id="aerosoft-faq-heading"
                  className="text-2xl sm:text-3xl font-heading font-bold text-charcoal-900 mt-2"
                >
                  Frequently Asked Questions About AeroSoft Polo T-Shirts
                </h2>
              </div>

              <div className="space-y-3">
                {AEROSOFT_FAQS.map((faq, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <div
                      key={faq.question}
                      className="bg-white rounded-2xl border border-burgundy-100/80 overflow-hidden shadow-2xs transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => toggleFaq(idx)}
                        aria-expanded={isOpen}
                        className="w-full flex items-center justify-between p-5 text-left font-heading font-bold text-sm sm:text-base text-charcoal-900 hover:text-burgundy-700 transition-colors cursor-pointer"
                      >
                        <span>{faq.question}</span>
                        <ChevronDown
                          className={`w-5 h-5 text-burgundy-700 transition-transform duration-200 shrink-0 ml-4 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-charcoal-600 leading-relaxed border-t border-burgundy-50">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 10. FINAL BULK ENQUIRY CTA */}
      <section
        aria-labelledby="aerosoft-final-cta-heading"
        className="py-12 sm:py-16 bg-[#FFFDF9] border-t border-burgundy-100/60"
      >
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl p-7 sm:p-10 lg:p-12 border border-burgundy-100 shadow-soft flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl space-y-2.5">
              <span className="text-xs font-heading font-bold uppercase tracking-wider text-burgundy-700 bg-burgundy-50 px-3.5 py-1 rounded-full inline-block">
                BULK POLO UNIFORM ENQUIRY
              </span>
              <h2
                id="aerosoft-final-cta-heading"
                className="text-2xl sm:text-3xl font-heading font-bold text-charcoal-900"
              >
                Create Custom Corporate Polo T-Shirts for Your Team
              </h2>
              <p className="text-sm sm:text-base text-charcoal-600 leading-relaxed">
                Looking for professional branded polo T-shirts for your organization? Connect with
                TeesZone to discuss your preferred colours, fit, customization, and bulk
                requirements.
              </p>
              <div className="pt-1 flex flex-wrap gap-4 text-xs font-heading font-semibold text-burgundy-700">
                <Link to="/products" className="hover:underline underline-offset-4">
                  All Apparel Collections
                </Link>
                <Link to="/category/corporate-uniforms" className="hover:underline underline-offset-4">
                  Custom Corporate Uniforms
                </Link>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-3 shrink-0">
              <button
                type="button"
                onClick={onQuoteClick}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-burgundy-700 hover:bg-burgundy-800 text-white font-heading font-semibold text-sm shadow-soft transition-all cursor-pointer"
              >
                <span>Request Bulk Quotation</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <Link
                to="/contact?product=Corporate%20Polo%20T-shirts&mode=inquiry"
                className="inline-flex items-center justify-center px-7 py-3.5 rounded-full bg-white hover:bg-burgundy-50 text-burgundy-700 border border-burgundy-700/50 font-heading font-semibold text-sm shadow-2xs transition-all text-center"
              >
                Enquire About Customization
              </Link>
            </div>
          </div>
        </div>
      </section>

    </>
  );
};
