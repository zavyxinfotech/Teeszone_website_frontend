import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardList } from 'lucide-react';
import { cn } from '@/lib/utils';

export function FloatingEnquiryButton() {
  const navigate = useNavigate();
  const [isExpanded, setIsExpanded] = useState(true);
  const collapseTimerRef = useRef<number | null>(null);

  const scheduleCollapse = (delayMs = 3500) => {
    if (collapseTimerRef.current !== null) {
      window.clearTimeout(collapseTimerRef.current);
    }
    collapseTimerRef.current = window.setTimeout(() => {
      setIsExpanded(false);
      collapseTimerRef.current = null;
    }, delayMs);
  };

  useEffect(() => {
    scheduleCollapse(3500);
    return () => {
      if (collapseTimerRef.current !== null) {
        window.clearTimeout(collapseTimerRef.current);
      }
    };
  }, []);

  const handleReveal = () => {
    if (collapseTimerRef.current !== null) {
      window.clearTimeout(collapseTimerRef.current);
      collapseTimerRef.current = null;
    }
    setIsExpanded(true);
  };

  const handleClick = () => {
    if (!isExpanded) {
      handleReveal();
      scheduleCollapse(4000);
      return;
    }

    const enquiryEl = document.getElementById('enquiry-campaign');
    if (enquiryEl) {
      enquiryEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      navigate('/school-uniform-enquiry');
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      onMouseEnter={handleReveal}
      onMouseLeave={() => scheduleCollapse(1800)}
      onFocus={handleReveal}
      onBlur={() => scheduleCollapse(1800)}
      aria-label="Enquiry Now"
      className="fixed bottom-[88px] right-0 z-40 flex items-center rounded-l-full border border-r-0 border-[#E2C799]/60 bg-[#800020] py-2.5 pl-3.5 pr-3 text-[#FFFDF9] shadow-[0_6px_20px_rgba(89,6,26,0.32)] transition-all duration-300 ease-out hover:bg-[#6B021C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2C799] sm:bottom-[96px]"
    >
      <ClipboardList className="h-4.5 w-4.5 shrink-0 stroke-[1.9] text-[#FBF2D8]" aria-hidden="true" />
      <span
        className={cn(
          'overflow-hidden whitespace-nowrap font-heading text-[12.5px] font-semibold tracking-wide transition-all duration-300 ease-out',
          isExpanded ? 'ml-2 max-w-[110px] opacity-100' : 'ml-0 max-w-0 opacity-0'
        )}
      >
        Enquiry Now
      </span>
    </button>
  );
}
