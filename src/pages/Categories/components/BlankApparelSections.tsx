import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Layers,
  Package,
  Truck,
  CreditCard,
  Ruler,
  Sparkles,
  AlertCircle,
  ChevronDown,
  ArrowRight,
  Shirt,
  Palette,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import {
  BLANK_CATEGORY_GROUPS,
  BLANK_APPAREL_PRODUCTS,
  BLANK_WHOLESALE_POLICIES,
  BLANK_APPAREL_FAQS,
  BlankCategoryGroupId,
  BlankApparelProduct,
  BlankColourOption,
} from '@/data/blankApparelCatalog';

interface BlankApparelSectionsProps {
  onQuoteClick: () => void;
}

const POLICY_ICONS = [
  Package,
  Sparkles,
  Ruler,
  CreditCard,
  Layers,
  Truck,
  Truck,
  Palette,
] as const;

const ColourChipGroup: React.FC<{
  title: string;
  badgeClass: string;
  colours: BlankColourOption[];
}> = ({ title, badgeClass, colours }) => {
  if (colours.length === 0) return null;
  return (
    <div className="space-y-2">
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-heading font-bold uppercase tracking-wider ${badgeClass}`}
      >
        {title} ({colours.length})
      </span>
      <div className="flex flex-wrap gap-2">
        {colours.map((colour) => (
          <div
            key={`${title}-${colour.name}`}
            className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-[#FAF7F2] border border-charcoal-200/70 text-xs text-charcoal-900"
          >
            <span
              className="w-4 h-4 rounded-md border border-charcoal-300/80 shrink-0"
              style={{ backgroundColor: colour.hex }}
              aria-hidden="true"
            />
            <span className="font-medium leading-none">{colour.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const BlankProductCard: React.FC<{ product: BlankApparelProduct }> = ({ product }) => {
  const [showSizeChart, setShowSizeChart] = useState(false);

  return (
    <article className="bg-white rounded-3xl p-6 sm:p-7 border border-burgundy-100 shadow-soft flex flex-col justify-between space-y-5">
      <div className="space-y-4">
        {/* Card Header */}
        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-burgundy-100">
          <div>
            <span className="text-[11px] font-heading font-bold uppercase tracking-wider text-burgundy-700 bg-burgundy-50 px-3 py-0.5 rounded-full inline-block">
              {product.categoryLabel}
            </span>
            <h3 className="text-xl sm:text-2xl font-heading font-bold text-charcoal-900 mt-2">
              {product.name}
            </h3>
          </div>
          <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-[#FAF7F2] border border-burgundy-200 text-xs font-heading font-bold text-charcoal-900">
            {product.gsm}
          </span>
        </div>

        {/* Individual Garment Specifications Grid */}
        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div className="rounded-2xl bg-[#FAF7F2]/80 border border-burgundy-100/60 p-3.5">
            <dt className="text-[10px] font-heading font-bold uppercase tracking-wider text-charcoal-500">
              Fabric
            </dt>
            <dd className="text-sm font-medium text-charcoal-900 mt-0.5">{product.fabric}</dd>
          </div>
          <div className="rounded-2xl bg-[#FAF7F2]/80 border border-burgundy-100/60 p-3.5">
            <dt className="text-[10px] font-heading font-bold uppercase tracking-wider text-charcoal-500">
              Construction &amp; Finish
            </dt>
            <dd className="text-sm font-medium text-charcoal-900 mt-0.5">
              {product.construction} · {product.finish}
            </dd>
          </div>
          <div className="rounded-2xl bg-[#FAF7F2]/80 border border-burgundy-100/60 p-3.5">
            <dt className="text-[10px] font-heading font-bold uppercase tracking-wider text-charcoal-500">
              {product.sizeLabel}
            </dt>
            <dd className="text-sm font-medium text-charcoal-900 mt-0.5">
              {product.sizes.join(', ')}
            </dd>
          </div>
          <div className="rounded-2xl bg-[#FAF7F2]/80 border border-burgundy-100/60 p-3.5">
            <dt className="text-[10px] font-heading font-bold uppercase tracking-wider text-charcoal-500">
              MOQ
            </dt>
            <dd className="text-sm font-medium text-charcoal-900 mt-0.5">
              {product.moq}
              {product.extraMoqNote && (
                <span className="block text-xs text-charcoal-600 mt-0.5">
                  ({product.extraMoqNote})
                </span>
              )}
            </dd>
          </div>
          <div className="rounded-2xl bg-[#FAF7F2]/80 border border-burgundy-100/60 p-3.5">
            <dt className="text-[10px] font-heading font-bold uppercase tracking-wider text-charcoal-500">
              Availability
            </dt>
            <dd className="text-sm font-medium text-charcoal-900 mt-0.5">{product.availability}</dd>
          </div>
          <div className="rounded-2xl bg-[#FAF7F2]/80 border border-burgundy-100/60 p-3.5">
            <dt className="text-[10px] font-heading font-bold uppercase tracking-wider text-charcoal-500">
              Colours Listed
            </dt>
            <dd className="text-sm font-medium text-charcoal-900 mt-0.5">
              {product.colourCountLabel}
            </dd>
          </div>
        </dl>

        {product.catalogueProperties && product.catalogueProperties.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <span className="text-xs font-heading font-bold text-charcoal-600 uppercase tracking-wider">
              Catalogue Properties:
            </span>
            {product.catalogueProperties.map((prop) => (
              <span
                key={prop}
                className="px-3 py-1 rounded-full bg-burgundy-50 border border-burgundy-100 text-xs font-heading font-semibold text-burgundy-700"
              >
                {prop}
              </span>
            ))}
          </div>
        )}

        {/* Per-Product Exact Brochure Colours */}
        <div className="pt-2 space-y-3 border-t border-burgundy-50">
          <span className="text-xs font-heading font-bold uppercase tracking-wider text-charcoal-500 block">
            Catalogue Colour Chart (Matched to Brochure)
          </span>
          <ColourChipGroup
            title="Ready Stock Colours"
            badgeClass="bg-emerald-50 text-emerald-800 border border-emerald-200"
            colours={product.readyStockColours}
          />
          <ColourChipGroup
            title="Make on Order Colours"
            badgeClass="bg-amber-50 text-amber-900 border border-amber-200"
            colours={product.makeOnOrderColours}
          />
          {product.catalogueNote && (
            <div className="flex items-start gap-2 rounded-xl bg-[#FAF7F2] border border-charcoal-200/70 p-3 text-xs text-charcoal-600">
              <AlertCircle className="w-4 h-4 text-burgundy-700 shrink-0 mt-0.5" />
              <span>{product.catalogueNote}</span>
            </div>
          )}
        </div>
      </div>

      {/* Size Chart Toggle & Enquiry Row */}
      <div className="space-y-3 pt-2 border-t border-burgundy-100">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setShowSizeChart((prev) => !prev)}
            aria-expanded={showSizeChart}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FAF7F2] hover:bg-burgundy-50 text-burgundy-700 border border-burgundy-200 font-heading font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
          >
            <Ruler className="w-4 h-4" />
            <span>{showSizeChart ? 'Hide Size Chart' : 'View Size Chart (Inches)'}</span>
          </button>

          <Link
            to={`/contact?product=Blank%20Apparel&mode=quote&style=${encodeURIComponent(
              product.name
            )}`}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-burgundy-700 hover:bg-burgundy-800 text-white font-heading font-semibold text-xs sm:text-sm transition-colors"
          >
            <span>Enquire About This Style</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {showSizeChart && (
          <div className="overflow-x-auto rounded-2xl border border-burgundy-100">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-burgundy-700 text-white font-heading text-[11px] uppercase tracking-wider">
                  <th className="py-2.5 px-3">Size</th>
                  <th className="py-2.5 px-3">Chest Width (in)</th>
                  <th className="py-2.5 px-3">Body Length (in)</th>
                  <th className="py-2.5 px-3">Sleeve Length (in)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-burgundy-50">
                {product.sizeChart.map((row) => (
                  <tr key={row.size} className="bg-white even:bg-[#FAF7F2]/60">
                    <td className="py-2 px-3 font-heading font-bold text-charcoal-900">
                      {row.size}
                    </td>
                    <td className="py-2 px-3 text-charcoal-700">{row.chestWidth}</td>
                    <td className="py-2 px-3 text-charcoal-700">{row.bodyLength}</td>
                    <td className="py-2 px-3 text-charcoal-700">{row.sleeveLength}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </article>
  );
};

export const BlankApparelSections: React.FC<BlankApparelSectionsProps> = ({ onQuoteClick }) => {
  const [activeGroup, setActiveGroup] = useState<'all' | BlankCategoryGroupId>('all');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const visibleProducts =
    activeGroup === 'all'
      ? BLANK_APPAREL_PRODUCTS
      : BLANK_APPAREL_PRODUCTS.filter((p) => p.categoryGroup === activeGroup);

  const toggleFaq = (idx: number) => {
    setOpenFaqIndex(openFaqIndex === idx ? null : idx);
  };

  return (
    <>
      {/* B. BLANK APPAREL PRODUCT CATEGORIES */}
      <section
        id="blank-collection"
        aria-labelledby="blank-collection-heading"
        className="py-14 sm:py-18 bg-[#FAF7F2] border-y border-burgundy-100/60 scroll-mt-24"
      >
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-3xl">
            <span className="text-xs font-heading font-bold uppercase tracking-wider text-burgundy-700 bg-burgundy-50 px-3.5 py-1 rounded-full inline-block">
              BLANK APPAREL CATALOGUE
            </span>
            <h2
              id="blank-collection-heading"
              className="text-2xl sm:text-3xl font-heading font-bold text-charcoal-900 mt-2.5"
            >
              Explore Our Blank Apparel Collection
            </h2>
            <p className="text-sm sm:text-base text-charcoal-600 mt-1.5 leading-relaxed">
              Browse all 6 wholesale blank apparel product categories and filter all 13 catalogue
              specifications below.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {BLANK_CATEGORY_GROUPS.map((group) => {
              const isSelected = activeGroup === group.id;
              const styleCount = BLANK_APPAREL_PRODUCTS.filter(
                (p) => p.categoryGroup === group.id
              ).length;
              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => setActiveGroup(isSelected ? 'all' : group.id)}
                  className={`text-left rounded-2xl p-5 bg-white border transition-all cursor-pointer flex items-start gap-4 ${
                    isSelected
                      ? 'border-burgundy-700 ring-2 ring-burgundy-700/20 shadow-soft'
                      : 'border-burgundy-100/80 hover:border-burgundy-400 shadow-2xs'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-burgundy-50 flex items-center justify-center text-burgundy-700 shrink-0 mt-0.5">
                    <Shirt className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-heading font-bold text-base text-charcoal-900">
                        {group.name}
                      </h3>
                      <span className="text-[11px] font-heading font-bold text-burgundy-700 shrink-0">
                        {styleCount} {styleCount === 1 ? 'Style' : 'Styles'}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-charcoal-600 mt-1 leading-relaxed">
                      {group.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* C, D & PART 5 — FABRIC OPTIONS & ALL 13 INDIVIDUAL PRODUCT SPECIFICATIONS */}
      <section
        aria-labelledby="blank-fabric-specs-heading"
        className="py-14 sm:py-18 bg-[#FFFDF9]"
      >
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="max-w-3xl">
              <span className="text-xs font-heading font-bold uppercase tracking-wider text-burgundy-700 bg-burgundy-50 px-3.5 py-1 rounded-full inline-block">
                PER-STYLE SPECIFICATIONS, COLOURS &amp; MOQ
              </span>
              <h2
                id="blank-fabric-specs-heading"
                className="text-2xl sm:text-3xl font-heading font-bold text-charcoal-900 mt-2.5"
              >
                Fabric Options for Every Apparel Requirement
              </h2>
              <p className="text-sm sm:text-base text-charcoal-600 mt-1.5 leading-relaxed">
                Choose from compact cotton, stretch cotton blends, cotton pique, micro polyester,
                French Terry and brushed fleece options available across the TeesZone blank apparel
                catalogue. Each product displays its individual GSM, sizes, MOQ, stock status and
                exact colour palette.
              </p>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveGroup('all')}
                className={`px-3.5 py-2 rounded-full text-xs font-heading font-bold transition-colors cursor-pointer ${
                  activeGroup === 'all'
                    ? 'bg-burgundy-700 text-white'
                    : 'bg-[#FAF7F2] text-charcoal-700 border border-burgundy-100 hover:border-burgundy-300'
                }`}
              >
                All ({BLANK_APPAREL_PRODUCTS.length})
              </button>
              {BLANK_CATEGORY_GROUPS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setActiveGroup(g.id)}
                  className={`px-3.5 py-2 rounded-full text-xs font-heading font-bold transition-colors cursor-pointer ${
                    activeGroup === g.id
                      ? 'bg-burgundy-700 text-white'
                      : 'bg-[#FAF7F2] text-charcoal-700 border border-burgundy-100 hover:border-burgundy-300'
                  }`}
                >
                  {g.name}
                </button>
              ))}
            </div>
          </div>

          {/* All 13 Product Specification & Swatch Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {visibleProducts.map((product) => (
              <BlankProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* PART 6 — BLANK APPAREL PACKING, PAYMENT & ORDER INFORMATION */}
      <section
        aria-labelledby="blank-policies-heading"
        className="py-14 sm:py-18 bg-[#FAF7F2] border-y border-burgundy-100/60"
      >
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-3xl">
            <span className="text-xs font-heading font-bold uppercase tracking-wider text-burgundy-700 bg-burgundy-50 px-3.5 py-1 rounded-full inline-block">
              CATALOGUE TERMS &amp; ORDERING DETAILS
            </span>
            <h2
              id="blank-policies-heading"
              className="text-2xl sm:text-3xl font-heading font-bold text-charcoal-900 mt-2.5"
            >
              Blank Apparel Packing, Payment &amp; Order Information
            </h2>
            <p className="text-sm sm:text-base text-charcoal-600 mt-1.5 leading-relaxed">
              Catalogue guidelines covering packing format, ready-garment customization, sizing
              tolerance, payment terms, dispatch and production line timelines.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {BLANK_WHOLESALE_POLICIES.map((item, idx) => {
              const Icon = POLICY_ICONS[idx % POLICY_ICONS.length];
              return (
                <div
                  key={item.title}
                  className="bg-white rounded-2xl p-5 border border-burgundy-100/80 shadow-2xs flex flex-col"
                >
                  <div className="w-9 h-9 rounded-xl bg-burgundy-50 flex items-center justify-center text-burgundy-700 mb-3">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="font-heading font-bold text-base text-charcoal-900">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-charcoal-600 mt-1.5 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQS */}
      <section
        aria-labelledby="blank-faq-heading"
        className="py-14 sm:py-18 bg-[#FAF7F2]"
      >
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-14 items-center">
            <div className="lg:col-span-5 flex justify-center items-center">
              <img
                loading="lazy"
                decoding="async"
                src="/assets/images/faq-3d-illustration.webp"
                alt="Blank Apparel Wholesale Frequently Asked Questions Illustration"
                className="w-full max-w-[420px] sm:max-w-[480px] lg:max-w-full h-auto object-contain drop-shadow-md select-none"
              />
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div>
                <span className="text-xs font-heading font-bold uppercase tracking-wider text-burgundy-700 bg-burgundy-50 px-3.5 py-1 rounded-full inline-block">
                  WHOLESALE BLANK FAQs
                </span>
                <h2
                  id="blank-faq-heading"
                  className="text-2xl sm:text-3xl font-heading font-bold text-charcoal-900 mt-2"
                >
                  Frequently Asked Questions About Blank Apparel Wholesale
                </h2>
              </div>

              <div className="space-y-3.5">
                {BLANK_APPAREL_FAQS.map((faq, idx) => {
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

      {/* PART 7 — BLANK APPAREL WHOLESALE CTA */}
      <section
        aria-labelledby="blank-final-cta-heading"
        className="py-12 sm:py-16 bg-[#FFFDF9] border-t border-burgundy-100/60"
      >
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl p-7 sm:p-10 lg:p-12 border border-burgundy-100 shadow-soft flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl space-y-2.5">
              <span className="text-xs font-heading font-bold uppercase tracking-wider text-burgundy-700 bg-burgundy-50 px-3.5 py-1 rounded-full inline-block">
                WHOLESALE BLANK ORDERS
              </span>
              <h2
                id="blank-final-cta-heading"
                className="text-2xl sm:text-3xl font-heading font-bold text-charcoal-900"
              >
                Source Blank Apparel for Your Brand
              </h2>
              <p className="text-sm sm:text-base text-charcoal-600 leading-relaxed">
                Looking for wholesale blank T-shirts, oversized apparel, polos or hoodies? Explore
                available styles, fabric options, colours and quantities with TeesZone to find
                suitable apparel for your brand, printing business or resale requirements.
              </p>
              <div className="pt-1 flex flex-wrap gap-4 text-xs font-heading font-semibold text-burgundy-700">
                <Link to="/products" className="hover:underline underline-offset-4">
                  Explore All Products
                </Link>
                <Link to="/category/corporate-uniforms" className="hover:underline underline-offset-4">
                  Custom Corporate Uniforms
                </Link>
                <Link to="/category/corporate" className="hover:underline underline-offset-4">
                  Corporate Polo T-Shirts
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
                <span>Get a Wholesale Quote</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
              <Link
                to="/contact?product=Blank%20Apparel&mode=inquiry"
                className="inline-flex items-center justify-center px-7 py-3.5 rounded-full bg-white hover:bg-burgundy-50 text-burgundy-700 border border-burgundy-700/50 font-heading font-semibold text-sm shadow-2xs transition-all text-center"
              >
                Enquire About Bulk Orders
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
