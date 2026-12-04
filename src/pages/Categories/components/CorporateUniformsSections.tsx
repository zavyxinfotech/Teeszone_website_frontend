import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Briefcase,
  Users,
  MapPin,
  Wrench,
  Layers,
  Shirt,
  Sparkles,
  ChevronDown,
  ArrowRight,
  Ruler,
  Info,
  X,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import {
  CORPORATE_INDUSTRY_APPLICATIONS,
  CORPORATE_GARMENT_CATEGORIES,
  CORPORATE_AEROSOFT_SPECS,
  CORPORATE_AEROSOFT_COLOURS,
  CORPORATE_CUSTOMIZATION_OPTIONS,
  CORPORATE_UNIFORMS_FAQS,
  AEROSOFT_BROCHURE_SIZE_CHART,
  AeroSoftBrochureColour,
} from '@/data/corporateUniforms';

interface CorporateUniformsSectionsProps {
  onQuoteClick: () => void;
}

const APPLICATION_ICONS = [Building2, Briefcase, Users, MapPin, Wrench, Layers] as const;

export const CorporateUniformsSections: React.FC<CorporateUniformsSectionsProps> = ({
  onQuoteClick,
}) => {
  const [selectedGarmentId, setSelectedGarmentId] = useState<string>(
    CORPORATE_GARMENT_CATEGORIES[0].id
  );
  const [selectedColour, setSelectedColour] = useState<AeroSoftBrochureColour>(
    CORPORATE_AEROSOFT_COLOURS[0]
  );
  const [isSizeChartOpen, setIsSizeChartOpen] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const selectedGarment =
    CORPORATE_GARMENT_CATEGORIES.find((g) => g.id === selectedGarmentId) ??
    CORPORATE_GARMENT_CATEGORIES[0];

  const toggleFaq = (idx: number) => {
    setOpenFaqIndex(openFaqIndex === idx ? null : idx);
  };

  return (
    <>
      {/* B. CORPORATE UNIFORM SOLUTIONS FOR EVERY WORKPLACE */}
      <section
        aria-labelledby="corp-uniform-solutions-heading"
        className="py-14 sm:py-18 bg-[#FAF7F2] border-y border-burgundy-100/60"
      >
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-3xl">
            <span className="text-xs font-heading font-bold uppercase tracking-wider text-burgundy-700 bg-burgundy-50 px-3.5 py-1 rounded-full inline-block">
              WORKPLACE UNIFORM SOLUTIONS
            </span>
            <h2
              id="corp-uniform-solutions-heading"
              className="text-2xl sm:text-3xl font-heading font-bold text-charcoal-900 mt-2.5"
            >
              Corporate Uniform Solutions for Every Workplace
            </h2>
            <p className="text-sm sm:text-base text-charcoal-600 mt-2 leading-relaxed">
              From branded polo T-shirts to customized workplace apparel, TeesZone supports
              businesses with corporate garment manufacturing and brand customization. Select
              suitable garment categories and customization options to create uniforms aligned with
              your organization&apos;s identity and requirements.
            </p>
          </div>

          {/* Industry Applications */}
          <div className="space-y-4">
            <h3 className="text-lg sm:text-xl font-heading font-bold text-charcoal-900">
              Industry Applications
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {CORPORATE_INDUSTRY_APPLICATIONS.map((app, idx) => {
                const Icon = APPLICATION_ICONS[idx % APPLICATION_ICONS.length];
                return (
                  <div
                    key={app.id}
                    className="bg-white rounded-2xl p-5 border border-burgundy-100/80 shadow-2xs hover:shadow-soft transition-shadow duration-300"
                  >
                    <div className="w-10 h-10 rounded-xl bg-burgundy-50 flex items-center justify-center text-burgundy-700 mb-3.5">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h4 className="font-heading font-bold text-base text-charcoal-900">
                      {app.name}
                    </h4>
                    <p className="text-xs sm:text-sm text-charcoal-600 mt-1.5 leading-relaxed">
                      {app.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Garment Categories */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-burgundy-100 shadow-soft space-y-5">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h3 className="text-xl sm:text-2xl font-heading font-bold text-charcoal-900">
                  Garment Categories
                </h3>
                <p className="text-xs sm:text-sm text-charcoal-600 mt-1">
                  Select a corporate garment category below to review suitability or submit an
                  availability and customization enquiry.
                </p>
              </div>
              <Link
                to={`/contact?product=${encodeURIComponent(
                  selectedGarment.id === 'polo-tshirts' ? 'Corporate Polo T-shirts' : 'Corporate Uniforms'
                )}&mode=inquiry&garment=${encodeURIComponent(selectedGarment.name)}`}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-burgundy-700 hover:bg-burgundy-800 text-white font-heading font-semibold text-xs sm:text-sm transition-colors self-start"
              >
                <span>Enquire for {selectedGarment.name}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
              {CORPORATE_GARMENT_CATEGORIES.map((item) => {
                const isActive = item.id === selectedGarmentId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setSelectedGarmentId(item.id)}
                    className={`text-left rounded-2xl p-4 border transition-all cursor-pointer flex flex-col ${
                      isActive
                        ? 'bg-[#FAF7F2] border-burgundy-700 ring-2 ring-burgundy-700/15 shadow-2xs'
                        : 'bg-white border-burgundy-100/80 hover:border-burgundy-300'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-lg bg-burgundy-50 flex items-center justify-center text-burgundy-700 mb-3">
                      <Shirt className="w-4 h-4" />
                    </div>
                    <h4 className="font-heading font-bold text-sm sm:text-base text-charcoal-900">
                      {item.name}
                    </h4>
                    <p className="text-xs text-charcoal-600 mt-1.5 leading-relaxed flex-1">
                      {item.description}
                    </p>
                    <span className="text-[11px] font-heading font-semibold text-burgundy-700 mt-3 block">
                      {item.fabricNote}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* C. AEROSOFT CORPORATE POLO T-SHIRTS SPECIFICATIONS */}
      <section
        aria-labelledby="corp-aerosoft-heading"
        className="py-14 sm:py-18 bg-[#FFFDF9]"
      >
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl p-6 sm:p-8 lg:p-10 border border-burgundy-100 shadow-soft space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-burgundy-100">
              <div className="max-w-3xl">
                <span className="text-xs font-heading font-bold uppercase tracking-wider text-burgundy-700 bg-burgundy-50 px-3.5 py-1 rounded-full inline-block">
                  BROCHURE PRODUCT SPECIFICATIONS
                </span>
                <h2
                  id="corp-aerosoft-heading"
                  className="text-2xl sm:text-3xl font-heading font-bold text-charcoal-900 mt-2.5"
                >
                  AeroSoft Corporate Polo T-Shirts
                </h2>
                <p className="text-sm sm:text-base text-charcoal-600 mt-1.5 leading-relaxed">
                  Create a consistent professional appearance with TeesZone AeroSoft Polo T-Shirts.
                  Designed for corporate branding and bulk uniform requirements, AeroSoft polos
                  combine lightweight micro-polyester fabric with customization options suitable
                  for branded workplace apparel.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsSizeChartOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#FAF7F2] hover:bg-burgundy-50 text-burgundy-700 border border-burgundy-200 font-heading font-semibold text-xs sm:text-sm transition-colors self-start lg:self-auto cursor-pointer shrink-0"
              >
                <Ruler className="w-4 h-4" />
                <span>View AeroSoft Size Chart</span>
              </button>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {CORPORATE_AEROSOFT_SPECS.map((spec) => {
                const isWide = spec.label === 'Bulk Production Timeline';
                return (
                  <div
                    key={spec.label}
                    className={`rounded-2xl bg-[#FAF7F2]/80 border border-burgundy-100/70 p-4 ${
                      isWide ? 'sm:col-span-2 lg:col-span-3' : ''
                    }`}
                  >
                    <dt className="text-[11px] font-heading font-bold text-charcoal-500 uppercase tracking-wider">
                      {spec.label}
                    </dt>
                    <dd className="text-sm sm:text-base font-medium text-charcoal-900 mt-1 leading-snug">
                      {spec.value}
                    </dd>
                  </div>
                );
              })}
            </dl>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <p className="text-xs text-charcoal-500">
                Note: Paid samples are available for evaluation before bulk order confirmation.
                Specifications above apply to AeroSoft Corporate Polo T-Shirts; other uniform
                garment categories carry style-specific fabrics and MOQs.
              </p>
              <Link
                to="/category/corporate"
                className="text-xs sm:text-sm font-heading font-semibold text-burgundy-700 hover:text-burgundy-800 underline underline-offset-4"
              >
                View Dedicated AeroSoft Polo Details →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* D. AEROSOFT COLOUR OPTIONS (20 BROCHURE COLOURS) */}
      <section
        aria-labelledby="corp-colours-heading"
        className="py-14 sm:py-18 bg-[#FAF7F2] border-y border-burgundy-100/60"
      >
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="max-w-3xl">
            <span className="text-xs font-heading font-bold uppercase tracking-wider text-burgundy-700 bg-burgundy-50 px-3.5 py-1 rounded-full inline-block">
              AEROSOFT BROCHURE PALETTE · 20+ COLOURS
            </span>
            <h2
              id="corp-colours-heading"
              className="text-2xl sm:text-3xl font-heading font-bold text-charcoal-900 mt-2.5"
            >
              AeroSoft Colour Options
            </h2>
            <p className="text-sm sm:text-base text-charcoal-600 mt-1.5 leading-relaxed">
              Reference shades visually matched to the AeroSoft Polo brochure swatch sheet. Colour
              availability is subject to active production batch and stock confirmation.
            </p>
          </div>

          {/* Active Colour Selection Preview */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-burgundy-100 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <div
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border border-charcoal-200 shadow-inner shrink-0"
                style={{ backgroundColor: selectedColour.swatchHex }}
                aria-label={`${selectedColour.name} swatch`}
              />
              <div>
                <span className="text-[11px] font-heading font-bold uppercase tracking-wider text-charcoal-500 block">
                  Selected Brochure Colour Reference #{selectedColour.number}
                </span>
                <h3 className="text-xl sm:text-2xl font-heading font-bold text-charcoal-900 mt-0.5">
                  {selectedColour.name}
                </h3>
                <p className="text-xs text-charcoal-600 mt-1">
                  MOQ: 100 Pieces per Colour · Batch availability confirmed prior to order approval.
                </p>
              </div>
            </div>

            <Link
              to={`/contact?product=Corporate%20Uniforms&mode=quote&colour=${encodeURIComponent(
                selectedColour.name
              )}`}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-burgundy-700 hover:bg-burgundy-800 text-white font-heading font-semibold text-xs sm:text-sm transition-colors shrink-0"
            >
              <span>Check Batch Availability ({selectedColour.name})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* 20 Brochure Swatch Cards */}
          <div
            className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4"
            role="list"
            aria-label="AeroSoft Polo Brochure Colour Options"
          >
            {CORPORATE_AEROSOFT_COLOURS.map((colour) => {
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
        </div>
      </section>

      {/* E. CORPORATE UNIFORM CUSTOMIZATION */}
      <section
        id="corporate-customization"
        aria-labelledby="corp-customization-heading"
        className="py-14 sm:py-18 bg-[#FFFDF9] scroll-mt-24"
      >
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-3xl">
            <span className="text-xs font-heading font-bold uppercase tracking-wider text-burgundy-700 bg-burgundy-50 px-3.5 py-1 rounded-full inline-block">
              UNIFORM CUSTOMIZATION
            </span>
            <h2
              id="corp-customization-heading"
              className="text-2xl sm:text-3xl font-heading font-bold text-charcoal-900 mt-2.5"
            >
              Custom Branding &amp; Uniform Personalization
            </h2>
            <p className="text-sm sm:text-base text-charcoal-600 mt-2 leading-relaxed">
              Customize corporate apparel to reflect your brand identity through suitable garment
              selection, logo placement, and available printing or embroidery techniques.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {CORPORATE_CUSTOMIZATION_OPTIONS.map((option) => (
              <div
                key={option.id}
                className="bg-white rounded-2xl p-5 border border-burgundy-100/80 shadow-2xs flex flex-col"
              >
                <div className="w-9 h-9 rounded-full bg-burgundy-50 flex items-center justify-center text-burgundy-700 mb-3">
                  <Sparkles className="w-4 h-4" />
                </div>
                <h3 className="font-heading font-bold text-base text-charcoal-900">
                  {option.title}
                </h3>
                <p className="text-xs sm:text-sm text-charcoal-600 mt-1.5 leading-relaxed">
                  {option.description}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-[#FAF7F2] border border-burgundy-100/80 p-4 flex items-start gap-3">
            <Info className="w-4 h-4 text-burgundy-700 shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-charcoal-600 leading-relaxed">
              Available customization methods vary by selected garment style, fabric type, and
              shade. Method suitability and logo placement are confirmed during artwork review and
              quotation.
            </p>
          </div>
        </div>
      </section>

      {/* FAQS */}
      <section
        aria-labelledby="corp-uniform-faq-heading"
        className="py-14 sm:py-18 bg-[#FAF7F2] border-t border-burgundy-100/60"
      >
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-14 items-center">
            <div className="lg:col-span-5 flex justify-center items-center">
              <img
                loading="lazy"
                decoding="async"
                src="/assets/images/faq-3d-illustration.webp"
                alt="Custom Corporate Uniforms Frequently Asked Questions Illustration"
                className="w-full max-w-[420px] sm:max-w-[480px] lg:max-w-full h-auto object-contain drop-shadow-md select-none"
              />
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div>
                <span className="text-xs font-heading font-bold uppercase tracking-wider text-burgundy-700 bg-burgundy-50 px-3.5 py-1 rounded-full inline-block">
                  CORPORATE UNIFORM FAQs
                </span>
                <h2
                  id="corp-uniform-faq-heading"
                  className="text-2xl sm:text-3xl font-heading font-bold text-charcoal-900 mt-2"
                >
                  Frequently Asked Questions About Custom Corporate Uniforms
                </h2>
              </div>

              <div className="space-y-3.5">
                {CORPORATE_UNIFORMS_FAQS.map((faq, idx) => {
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

      {/* G. CORPORATE UNIFORM CTA */}
      <section
        aria-labelledby="corp-final-cta-heading"
        className="py-12 sm:py-16 bg-[#FFFDF9] border-t border-burgundy-100/60"
      >
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl p-7 sm:p-10 lg:p-12 border border-burgundy-100 shadow-soft flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl space-y-2.5">
              <span className="text-xs font-heading font-bold uppercase tracking-wider text-burgundy-700 bg-burgundy-50 px-3.5 py-1 rounded-full inline-block">
                CORPORATE WORKWEAR ENQUIRY
              </span>
              <h2
                id="corp-final-cta-heading"
                className="text-2xl sm:text-3xl font-heading font-bold text-charcoal-900"
              >
                Looking for Custom Corporate Uniforms?
              </h2>
              <p className="text-sm sm:text-base text-charcoal-600 leading-relaxed">
                Get in touch with TeesZone for branded corporate apparel, bulk uniform manufacturing
                and customization options tailored to your organization&apos;s requirements.
              </p>
              <div className="pt-1 flex flex-wrap gap-4 text-xs font-heading font-semibold text-burgundy-700">
                <Link to="/products" className="hover:underline underline-offset-4">
                  Explore All Products
                </Link>
                <Link to="/category/corporate" className="hover:underline underline-offset-4">
                  Corporate Polo T-Shirts
                </Link>
                <Link to="/category/blank" className="hover:underline underline-offset-4">
                  Blank Apparel Wholesale
                </Link>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-3 shrink-0">
              <Button
                variant="primary"
                size="md"
                onClick={onQuoteClick}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-burgundy-700 hover:bg-burgundy-800 text-white font-heading font-semibold text-sm shadow-soft"
              >
                <span>Request a Corporate Uniform Quote</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
              <Link
                to="/contact?product=Corporate%20Uniforms&mode=inquiry"
                className="inline-flex items-center justify-center px-7 py-3.5 rounded-full bg-white hover:bg-burgundy-50 text-burgundy-700 border border-burgundy-700/50 font-heading font-semibold text-sm shadow-2xs transition-all text-center"
              >
                Enquire About Customization
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* AEROSOFT BROCHURE SIZE CHART MODAL */}
      {isSizeChartOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal-900/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="corp-aerosoft-sizechart-title"
        >
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 border border-burgundy-100 shadow-2xl space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[11px] font-heading font-bold uppercase tracking-wider text-burgundy-700">
                  AEROSOFT POLO BROCHURE CHART
                </span>
                <h3
                  id="corp-aerosoft-sizechart-title"
                  className="text-xl font-heading font-bold text-charcoal-900 mt-0.5"
                >
                  Men&apos;s AeroSoft Polo T-shirt Size Chart
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsSizeChartOpen(false)}
                aria-label="Close Size Chart"
                className="w-8 h-8 rounded-full bg-[#FAF7F2] hover:bg-burgundy-50 flex items-center justify-center text-charcoal-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-hidden rounded-2xl border border-burgundy-100">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-burgundy-700 text-white font-heading text-xs uppercase tracking-wider">
                    <th className="py-3 px-4">Label Size</th>
                    <th className="py-3 px-4">Chest</th>
                    <th className="py-3 px-4">Length</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-burgundy-50">
                  {AEROSOFT_BROCHURE_SIZE_CHART.map((row) => (
                    <tr key={row.size} className="bg-white even:bg-[#FAF7F2]/60">
                      <td className="py-2.5 px-4 font-heading font-bold text-charcoal-900">
                        {row.size}
                      </td>
                      <td className="py-2.5 px-4 text-charcoal-700">{row.chest}</td>
                      <td className="py-2.5 px-4 text-charcoal-700">{row.length}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="text-xs text-charcoal-600 leading-relaxed">
              Source: <span className="font-semibold">AeroSoft Polo Brochure</span>. Chest is
              measured across the fullest part of the chest; length from the highest part of the
              shoulder seam to the bottom hem.
            </p>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setIsSizeChartOpen(false)}
                className="px-6 py-2.5 rounded-full bg-burgundy-700 hover:bg-burgundy-800 text-white font-heading font-semibold text-xs sm:text-sm cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
