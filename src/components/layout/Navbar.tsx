import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { navigationLinks } from '@/data/navigation';
import { Button } from '@/components/common/Button';
import { MobileMenu } from './MobileMenu';
import { Menu } from 'lucide-react';
import { useScrollProgress } from '@/hooks/useScrollProgress';
import { trackEvent } from '@/utils/analytics';
import { prefetchRouteResources } from '@/utils/mediaPreload';

interface NavbarProps {
  onOpenQuote?: () => void;
  sticky?: boolean;
  forceSolid?: boolean;
  ctaLabel?: string;
  ctaLabelCompact?: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenQuote,
  sticky = false,
  forceSolid = false,
  ctaLabel = 'Request a Corporate Uniform Quote',
  ctaLabelCompact = 'Request Quote',
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isScrolled } = useScrollProgress();
  const navigate = useNavigate();

  const handleQuoteClick = () => {
    trackEvent('quote_cta_click', { cta_location: 'navbar_header' });
    if (onOpenQuote) {
      onOpenQuote();
    } else {
      navigate('/contact');
    }
  };

  return (
    <>
      <header
        className={`${sticky ? 'sticky' : 'fixed'} top-0 left-0 right-0 z-40 w-full transition-all duration-300 border-none shadow-none ${
          isScrolled || forceSolid
            ? 'bg-white/95 backdrop-blur-md py-2.5 sm:py-3 md:py-4 border-b border-burgundy-100/50'
            : 'bg-transparent py-3.5 sm:py-4 md:py-5 lg:py-6'
        }`}
      >
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            {/* Brand Logo - Larger on Desktop only */}
            <Link to="/" className="flex items-center group shrink-0" aria-label="TeesZone Home">
              <img loading="eager" decoding="async" src="/assets/logo/teeszone-logo.webp"
                alt="TeesZone - elevate your style with custom tees"
                className="h-9 xs:h-10 sm:h-11 md:h-12 lg:h-[58px] xl:h-[62px] w-auto object-contain transition-transform duration-300 group-hover:scale-102"
              />
            </Link>

            {/* Desktop Navigation Links - Sized cleanly for tablets (md) and desktops (lg/xl) */}
            <nav className="hidden md:flex items-center gap-1 md:gap-1.5 lg:gap-3 xl:gap-4">
              {navigationLinks.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onMouseEnter={() => prefetchRouteResources(item.path)}
                  onFocus={() => prefetchRouteResources(item.path)}
                  className={({ isActive }) =>
                    `px-2 md:px-2.5 lg:px-4 xl:px-5 py-1.5 lg:py-2.5 rounded-full font-heading text-[14px] md:text-[14.5px] lg:text-[16.5px] xl:text-[17.5px] font-medium transition-all duration-200 whitespace-nowrap ${
                      isActive
                        ? 'text-burgundy-700 bg-burgundy-50 font-semibold'
                        : 'text-charcoal-800 hover:text-burgundy-700 hover:bg-burgundy-50/50'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            {/* Right Action: Get a Quote */}
            <div className="hidden md:flex items-center gap-2 lg:gap-3 shrink-0">
              <Button
                variant="primary"
                size="md"
                onClick={handleQuoteClick}
                withArrow
                className="rounded-full px-4 md:px-4 lg:px-6 py-2 md:py-2 lg:py-3 text-[13px] md:text-[13.5px] lg:text-[15.5px] font-heading font-medium bg-burgundy-700 hover:bg-burgundy-800 text-white shadow-soft hover:shadow-soft-lg transition-all whitespace-nowrap"
              >
                <span className="lg:hidden">{ctaLabelCompact}</span>
                <span className="hidden lg:inline">{ctaLabel}</span>
              </Button>
            </div>

            {/* Mobile Hamburger Button */}
            <div className="flex md:hidden items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="p-1.5 xs:p-2 text-charcoal-900 hover:text-burgundy-700 hover:bg-burgundy-50 rounded-lg transition-colors cursor-pointer"
                aria-label="Open menu"
                aria-expanded={mobileMenuOpen}
              >
                <Menu className="w-6 h-6 stroke-[2.2]" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <MobileMenu
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        onOpenQuote={handleQuoteClick}
        ctaLabel={ctaLabel === 'Request a Corporate Uniform Quote' ? 'Get a Free Quote' : ctaLabelCompact}
      />
    </>
  );
};
