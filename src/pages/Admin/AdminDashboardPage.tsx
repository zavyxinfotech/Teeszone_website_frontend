import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowDownUp,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Download,
  Eye,
  Filter,
  KeyRound,
  Layers,
  Loader2,
  LogOut,
  Mail,
  MapPin,
  Menu,
  Phone,
  PhoneCall,
  Plus,
  RotateCcw,
  Search,
  Send,
  Shirt,
  Trash2,
  Truck,
  User,
  Users,
  X,
} from 'lucide-react';
import { usePageSEO } from '@/hooks/usePageSEO';
import {
  CURRENT_CHALLENGES_OPTIONS,
  DELIVERY_REQUIREMENT_OPTIONS,
  STUDENT_STRENGTH_RADIO_OPTIONS,
  UNIFORM_REQUIREMENT_OPTIONS,
} from '@/lib/schoolUniformsValidation';
import {
  UnauthorizedError,
  adminLogout,
  buildExportDownloadUrl,
  changeAdminPassword,
  deleteEnquiry,
  fetchEnquiries,
  getAdminSession,
  updateEnquiryStatus,
  viewEnquiry,
} from '@/services/adminApiService';
import {
  DEFAULT_ENQUIRY_FILTERS,
  ENQUIRY_STATUS_OPTIONS,
  type AdminUser,
  type EmailLogRecord,
  type EnquiryFilters,
  type EnquiryPagination,
  type EnquiryRecord,
  type EnquiryStats,
  type EnquiryStatus,
} from '@/types/adminEnquiry';
import '@/styles/schoolUniforms.css';

function toUpperLabel(val: string | null | undefined): string {
  return (val || '').trim().toLocaleUpperCase('en-IN');
}

function formatDateTime(dateStr: string): string {
  if (!dateStr) return '—';
  const normalized = dateStr.includes('T') ? dateStr : dateStr.replace(' ', 'T');
  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function statusBadgeClass(status: EnquiryStatus): string {
  switch (status) {
    case 'New':
      return 'bg-[#FDF2F4] text-[#800020] border-[#800020]/25';
    case 'Contacted':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'Quotation Sent':
      return 'bg-sky-50 text-sky-800 border-sky-200';
    case 'Follow-up Required':
      return 'bg-orange-50 text-orange-800 border-orange-200';
    case 'Completed':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'Cancelled':
      return 'bg-slate-100 text-slate-600 border-slate-200';
    default:
      return 'bg-slate-50 text-slate-700 border-slate-200';
  }
}

export function AdminDashboardPage() {
  const navigate = useNavigate();

  const [authChecking, setAuthChecking] = useState(true);
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [filters, setFilters] = useState<EnquiryFilters>(DEFAULT_ENQUIRY_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState<EnquiryFilters>(DEFAULT_ENQUIRY_FILTERS);
  const [showFilters, setShowFilters] = useState(false);

  const [stats, setStats] = useState<EnquiryStats>({
    total: 0,
    new: 0,
    contacted: 0,
    quotationSent: 0,
    completed: 0,
  });
  const [pagination, setPagination] = useState<EnquiryPagination>({
    page: 1,
    perPage: 15,
    totalFiltered: 0,
    totalPages: 1,
  });
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [listError, setListError] = useState<string | null>(null);

  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [viewLoading, setViewLoading] = useState(false);
  const [viewedEnquiry, setViewedEnquiry] = useState<EnquiryRecord | null>(null);
  const [viewedEmailLogs, setViewedEmailLogs] = useState<EmailLogRecord[]>([]);

  const [downloadMenuOpen, setDownloadMenuOpen] = useState(false);

  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [changingPassword, setChangingPassword] = useState(false);

  usePageSEO({
    title: 'Admin Dashboard — School Uniform Enquiries | TeesZone',
    description: 'TeesZone School Uniform Enquiry Management Dashboard.',
    canonicalPath: '/admin/dashboard',
  });

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const session = await getAdminSession();
        if (!active) return;
        if (!session.authenticated || !session.user) {
          navigate('/admin/login', { replace: true });
          return;
        }
        setAdminUser(session.user);
      } catch {
        if (active) navigate('/admin/login', { replace: true });
      } finally {
        if (active) setAuthChecking(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [navigate]);

  const loadEnquiries = useCallback(
    async (targetFilters: EnquiryFilters) => {
      setLoadingList(true);
      setListError(null);
      try {
        const res = await fetchEnquiries(targetFilters);
        setStats(res.stats);
        setPagination(res.pagination);
        setEnquiries(res.enquiries);
      } catch (err) {
        if (err instanceof UnauthorizedError) {
          navigate('/admin/login', { replace: true });
          return;
        }
        setListError(err instanceof Error ? err.message : 'Failed to load enquiries.');
      } finally {
        setLoadingList(false);
      }
    },
    [navigate]
  );

  useEffect(() => {
    if (!authChecking && adminUser) {
      loadEnquiries(appliedFilters);
    }
  }, [authChecking, adminUser, appliedFilters, loadEnquiries]);

  // Debounce live search / text filter inputs when typing
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setAppliedFilters((prev) => {
        if (JSON.stringify(prev) === JSON.stringify(filters)) return prev;
        return filters;
      });
    }, 280);
    return () => window.clearTimeout(timer);
  }, [filters]);

  const updateFilter = <K extends keyof EnquiryFilters>(key: K, value: EnquiryFilters[K]) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: key === 'page' ? (value as number) : 1,
    }));
  };

  const handleClearFilters = () => {
    setFilters(DEFAULT_ENQUIRY_FILTERS);
    setAppliedFilters(DEFAULT_ENQUIRY_FILTERS);
  };

  const handleStatusChange = async (id: number, newStatus: EnquiryStatus) => {
    setUpdatingId(id);
    setListError(null);
    try {
      const res = await updateEnquiryStatus(id, newStatus);
      setEnquiries((prev) => prev.map((row) => (row.id === id ? res.enquiry : row)));
      if (viewedEnquiry?.id === id) {
        setViewedEnquiry(res.enquiry);
      }
      await loadEnquiries(appliedFilters);
    } catch (err) {
      if (err instanceof UnauthorizedError) {
        navigate('/admin/login', { replace: true });
        return;
      }
      setListError(err instanceof Error ? err.message : 'Failed to update status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleOpenView = async (id: number) => {
    setViewModalOpen(true);
    setViewLoading(true);
    setViewedEnquiry(null);
    setViewedEmailLogs([]);
    try {
      const res = await viewEnquiry(id);
      setViewedEnquiry(res.enquiry);
      setViewedEmailLogs(res.emailLogs || []);
    } catch (err) {
      if (err instanceof UnauthorizedError) {
        navigate('/admin/login', { replace: true });
        return;
      }
      setListError(err instanceof Error ? err.message : 'Failed to load enquiry details.');
      setViewModalOpen(false);
    } finally {
      setViewLoading(false);
    }
  };

  const handleDelete = async (id: number, schoolName: string) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete Enquiry #${id} (${toUpperLabel(schoolName)})? This action cannot be undone.`
    );
    if (!confirmed) return;

    setDeletingId(id);
    setListError(null);
    try {
      await deleteEnquiry(id);
      if (viewedEnquiry?.id === id) {
        setViewModalOpen(false);
      }
      await loadEnquiries(appliedFilters);
    } catch (err) {
      if (err instanceof UnauthorizedError) {
        navigate('/admin/login', { replace: true });
        return;
      }
      setListError(err instanceof Error ? err.message : 'Failed to delete enquiry.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleLogout = async () => {
    try {
      await adminLogout();
    } catch {
      // Ignore errors and redirect to login
    }
    navigate('/admin/login', { replace: true });
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    if (!currentPassword || newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    setChangingPassword(true);
    try {
      const res = await changeAdminPassword({ currentPassword, newPassword });
      setPasswordSuccess(res.message);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err) {
      if (err instanceof UnauthorizedError) {
        navigate('/admin/login', { replace: true });
        return;
      }
      setPasswordError(err instanceof Error ? err.message : 'Failed to change password.');
    } finally {
      setChangingPassword(false);
    }
  };

  const handleDownload = (scope: 'all' | 'filtered', format: 'csv' | 'xlsx') => {
    setDownloadMenuOpen(false);
    const url = buildExportDownloadUrl(scope, format, appliedFilters);
    window.open(url, '_blank', 'noopener');
  };

  if (authChecking) {
    return (
      <div className="school-uniforms-landing flex min-h-screen items-center justify-center bg-[#FFFDF9]">
        <div className="text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-[#800020]" />
          <p className="mt-3 text-[14px] font-normal text-[#475569]">
            Verifying administrator session...
          </p>
        </div>
      </div>
    );
  }

  const summaryCards = [
    {
      label: 'Total Enquiries',
      value: stats.total,
      statusFilter: '',
      icon: Users,
      bubbleBg: 'from-[#FFFFFF] to-[#FDF2F4]',
      bubbleBorder: '#F2D6DC',
      bubbleFill: '#FDF2F4',
      iconColor: 'text-[#800020]',
      mobileAccent: 'text-[#800020]',
    },
    {
      label: 'New Enquiries',
      value: stats.new,
      statusFilter: 'New',
      icon: Plus,
      bubbleBg: 'from-[#FFFFFF] to-[#FCEEF1]',
      bubbleBorder: '#EFCFD6',
      bubbleFill: '#FCEEF1',
      iconColor: 'text-[#800020]',
      mobileAccent: 'text-[#800020]',
    },
    {
      label: 'Contacted',
      value: stats.contacted,
      statusFilter: 'Contacted',
      icon: PhoneCall,
      bubbleBg: 'from-[#FFFFFF] to-[#FDF6E7]',
      bubbleBorder: '#F0DFBA',
      bubbleFill: '#FDF6E7',
      iconColor: 'text-amber-700',
      mobileAccent: 'text-amber-700',
    },
    {
      label: 'Quotation Sent',
      value: stats.quotationSent,
      statusFilter: 'Quotation Sent',
      icon: Send,
      bubbleBg: 'from-[#FFFFFF] to-[#F3F8FC]',
      bubbleBorder: '#D4E4F2',
      bubbleFill: '#F3F8FC',
      iconColor: 'text-sky-700',
      mobileAccent: 'text-sky-700',
    },
    {
      label: 'Completed',
      value: stats.completed,
      statusFilter: 'Completed',
      icon: CheckCircle2,
      bubbleBg: 'from-[#FFFFFF] to-[#F1FAF5]',
      bubbleBorder: '#CDEBD9',
      bubbleFill: '#F1FAF5',
      iconColor: 'text-emerald-700',
      mobileAccent: 'text-emerald-700',
    },
  ];

  const underlineFieldClass =
    'w-full rounded-none border-0 border-b border-[#800020]/30 bg-transparent px-0 py-1.5 text-[13px] font-normal text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:border-[#800020] focus:outline-none focus:ring-0';

  return (
    <div className="school-uniforms-landing relative min-h-screen overflow-x-hidden bg-[#FFFDF9] text-[#0F172A]">
      {/* Subtle Ambient Background Wave Curves */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 hidden overflow-hidden md:block"
      >
        <svg
          viewBox="0 0 1440 900"
          fill="none"
          preserveAspectRatio="none"
          className="h-full w-full opacity-55"
        >
          <path
            d="M0 150 C340 60, 760 220, 1440 80 L1440 0 L0 0 Z"
            fill="#FDF9F3"
          />
          <path
            d="M0 900 C420 790, 980 860, 1440 760 L1440 900 Z"
            fill="#FDF2F4"
            opacity="0.65"
          />
        </svg>
      </div>

      {/* Top Navigation Header */}
      <header className="sticky top-0 z-30 bg-[#FFFDF9]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          {/* TeesZone Brand Logo */}
          <Link to="/" aria-label="TeesZone Home" className="shrink-0">
            <img
              src="/assets/logo/teeszone-logo.webp"
              alt="TeesZone"
              className="h-9 w-auto object-contain sm:h-11"
            />
          </Link>

          {/* Desktop Burgundy Navigation Pill Bar */}
          <nav
            aria-label="Admin account actions"
            className="hidden items-center gap-1.5 rounded-full bg-gradient-to-r from-[#800020] to-[#59061A] px-3 py-1.5 text-white shadow-[0_6px_18px_-6px_rgba(89,6,26,0.35)] md:flex lg:px-4"
          >
            <button
              type="button"
              onClick={() => {
                setPasswordError(null);
                setPasswordSuccess(null);
                setPasswordModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-normal text-white/95 transition-colors hover:bg-white/10"
            >
              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Change Password</span>
            </button>

            <span className="h-4 w-px bg-white/25" aria-hidden="true" />

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-normal text-white/95 transition-colors hover:bg-white/10"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </nav>

          {/* Mobile Hamburger Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#59061A] transition-colors hover:bg-[#FDF2F4] md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Hamburger Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="border-t border-[#F0E2E5] bg-[#FFFDF9] px-4 py-3 md:hidden">
            <div className="flex flex-col gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setPasswordError(null);
                  setPasswordSuccess(null);
                  setPasswordModalOpen(true);
                }}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13.5px] font-normal text-[#1E293B] hover:bg-[#FDF2F4]"
              >
                <KeyRound className="h-4 w-4 text-[#800020]" aria-hidden="true" />
                <span>Change Password</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13.5px] font-normal text-[#800020] hover:bg-[#FDF2F4]"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="relative z-10 mx-auto max-w-[1440px] space-y-6 px-4 pb-10 pt-3 sm:px-6 lg:space-y-7 lg:px-8 lg:pt-5">
        {/* Dashboard Title Row + Open Enquiry Form Button */}
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="font-heading text-[22px] font-semibold tracking-tight text-[#59061A] sm:text-[26px]">
              School Uniform Enquiries Dashboard
            </h1>
            <p className="mt-0.5 text-[13px] font-normal text-[#64748B]">
              Signed in as {adminUser?.name} ({adminUser?.email})
            </p>
          </div>

          <Link
            to="/school-uniform-enquiry"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#800020] px-5 py-2.5 text-[13.5px] font-medium text-white transition-all hover:-translate-y-0.5 hover:bg-[#6B021C] md:w-auto"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Open Enquiry Form</span>
          </Link>
        </div>

        {/* DESKTOP Statistics Row: 5 Message / Chat-Bubble Cards in One Row */}
        <section aria-label="Enquiry summary metrics" className="hidden md:block">
          <div className="grid grid-cols-5 gap-4 lg:gap-5">
            {summaryCards.map((card) => {
              const IconComp = card.icon;
              const isSelected = filters.enquiryStatus === card.statusFilter;
              return (
                <button
                  key={card.label}
                  type="button"
                  onClick={() => updateFilter('enquiryStatus', card.statusFilter)}
                  className={`group relative flex items-center gap-3.5 rounded-[20px] border bg-gradient-to-br ${card.bubbleBg} px-4 py-4 text-left transition-all duration-200 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020] lg:px-5 lg:py-[18px] ${
                    isSelected ? 'ring-1 ring-[#800020]/35' : ''
                  }`}
                  style={{
                    borderColor: card.bubbleBorder,
                    boxShadow:
                      '0 8px 18px -6px rgba(89, 6, 26, 0.1), 0 2px 6px rgba(15, 23, 42, 0.04)',
                  }}
                >
                  {/* Layered Subtle Inner Highlight */}
                  <span
                    aria-hidden="true"
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/80 ${card.iconColor} transition-transform duration-200 group-hover:scale-105`}
                  >
                    <IconComp className="h-5 w-5 stroke-[1.75]" />
                  </span>

                  <div className="min-w-0">
                    <span className="block text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
                      {card.label}
                    </span>
                    <span className="mt-0.5 block font-heading text-[24px] font-semibold leading-tight text-[#0F172A]">
                      {card.value}
                    </span>
                  </div>

                  {/* Speech-Bubble Tail (Bottom-Left) */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 14"
                    className="pointer-events-none absolute -bottom-[11px] left-6 h-[12px] w-[22px]"
                  >
                    <path
                      d="M2 0 L20 0 L6 13 C4 14.5 2 13.5 2 11 Z"
                      fill={card.bubbleFill}
                    />
                    <path
                      d="M2 0 L2 11 C2 13.5 4 14.5 6 13 L20 0"
                      fill="none"
                      stroke={card.bubbleBorder}
                      strokeWidth="1.2"
                    />
                  </svg>
                </button>
              );
            })}
          </div>
        </section>

        {/* MOBILE Statistics: Simplified Flat List (No cards, no bubbles, no borders, no shadows) */}
        <section aria-label="Enquiry summary metrics mobile" className="md:hidden">
          <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 py-1">
            {summaryCards.map((card, idx) => {
              const IconComp = card.icon;
              const isSelected = filters.enquiryStatus === card.statusFilter;
              return (
                <button
                  key={card.label}
                  type="button"
                  onClick={() => updateFilter('enquiryStatus', card.statusFilter)}
                  className={`flex items-center gap-2 py-1 text-left transition-opacity ${
                    idx === 4 ? 'col-span-2' : ''
                  } ${isSelected ? 'opacity-100' : 'opacity-90'}`}
                >
                  <IconComp
                    className={`h-4 w-4 shrink-0 stroke-[1.8] ${card.mobileAccent}`}
                    aria-hidden="true"
                  />
                  <div className="flex min-w-0 items-baseline gap-1.5">
                    <span className="truncate text-[12px] font-normal text-[#475569]">
                      {card.label}:
                    </span>
                    <span className="font-heading text-[16px] font-semibold text-[#0F172A]">
                      {card.value}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Search & Filter Controls (Borderless and outline-free) */}
        <section className="py-1">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Minimal Borderless Main Search Bar */}
            <div className="relative flex-1 lg:max-w-md">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#800020]/70"
                aria-hidden="true"
              />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => updateFilter('search', e.target.value)}
                placeholder="Search by school name or contact person..."
                className="w-full rounded-full border-0 bg-[#F9F3EC] py-2.5 pl-10 pr-4 text-[13.5px] font-normal text-[#0F172A] placeholder:text-[#64748B] transition-colors focus:bg-[#F4EAE0] focus:outline-none focus:ring-0"
              />
            </div>

            {/* Action Buttons: Show/Hide Filters, Clear All, Sort, Download */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
              <button
                type="button"
                onClick={() => setShowFilters((p) => !p)}
                aria-expanded={showFilters}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF9F3] px-3.5 py-2 text-[12.5px] font-medium text-[#59061A] transition-colors hover:bg-[#FDF2F4] md:border md:border-[#E8DCD0]"
              >
                <Filter className="h-3.5 w-3.5 text-[#800020]" aria-hidden="true" />
                <span>{showFilters ? 'Hide Filters' : 'Show Filters'}</span>
              </button>

              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex items-center gap-1.5 rounded-full bg-transparent px-3.5 py-2 text-[12.5px] font-normal text-[#475569] transition-colors hover:text-[#800020] md:border md:border-[#E8DCD0] md:bg-white"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear All Filters</span>
              </button>

              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF9F3] px-3 py-1.5 md:border md:border-[#E8DCD0]">
                <ArrowDownUp className="h-3.5 w-3.5 text-[#800020]" aria-hidden="true" />
                <select
                  aria-label="Sort enquiries"
                  value={filters.sort}
                  onChange={(e) =>
                    updateFilter('sort', e.target.value as 'newest' | 'oldest')
                  }
                  className="bg-transparent text-[12.5px] font-medium text-[#1E293B] focus:outline-none"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                </select>
              </div>

              {/* Download Menu */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setDownloadMenuOpen((p) => !p)}
                  aria-expanded={downloadMenuOpen}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#800020] px-4 py-2 text-[12.5px] font-medium text-white transition-colors hover:bg-[#6B021C]"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Download</span>
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>

                {downloadMenuOpen && (
                  <div className="absolute right-0 z-20 mt-2 w-60 rounded-xl border border-[#E8DCD0] bg-white p-1.5 shadow-soft-lg">
                    <button
                      type="button"
                      onClick={() => handleDownload('filtered', 'csv')}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-[13px] font-normal text-[#0F172A] hover:bg-[#FDF2F4]"
                    >
                      <span>Download Filtered (CSV)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownload('filtered', 'xlsx')}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-[13px] font-normal text-[#0F172A] hover:bg-[#FDF2F4]"
                    >
                      <span>Download Filtered (Excel .xlsx)</span>
                    </button>
                    <div className="my-1 border-t border-[#F0E2E5]" />
                    <button
                      type="button"
                      onClick={() => handleDownload('all', 'csv')}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-[13px] font-normal text-[#0F172A] hover:bg-[#FDF2F4]"
                    >
                      <span>Download All (CSV)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownload('all', 'xlsx')}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-[13px] font-normal text-[#0F172A] hover:bg-[#FDF2F4]"
                    >
                      <span>Download All (Excel .xlsx)</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Collapsible 8 Underline-Style Filters Grid (Collapsed by Default) */}
          {showFilters && (
            <div className="mt-5 grid grid-cols-1 gap-x-6 gap-y-4 pt-3 sm:grid-cols-2 lg:grid-cols-4 md:border-t md:border-[#F2E5DF] md:pt-5">
              <div>
                <label className="mb-1 flex items-center gap-1.5 text-[12px] font-medium text-[#59061A]">
                  <Building2 className="h-3.5 w-3.5 text-[#800020]" aria-hidden="true" />
                  <span>School Name</span>
                </label>
                <input
                  type="text"
                  value={filters.schoolName}
                  onChange={(e) => updateFilter('schoolName', e.target.value)}
                  placeholder="Filter school name..."
                  className={underlineFieldClass}
                />
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1.5 text-[12px] font-medium text-[#59061A]">
                  <User className="h-3.5 w-3.5 text-[#800020]" aria-hidden="true" />
                  <span>Contact Person</span>
                </label>
                <input
                  type="text"
                  value={filters.contactPerson}
                  onChange={(e) => updateFilter('contactPerson', e.target.value)}
                  placeholder="Filter contact person..."
                  className={underlineFieldClass}
                />
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1.5 text-[12px] font-medium text-[#59061A]">
                  <Phone className="h-3.5 w-3.5 text-[#800020]" aria-hidden="true" />
                  <span>Mobile Number</span>
                </label>
                <input
                  type="text"
                  value={filters.mobileNumber}
                  onChange={(e) => updateFilter('mobileNumber', e.target.value)}
                  placeholder="Filter mobile..."
                  className={underlineFieldClass}
                />
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1.5 text-[12px] font-medium text-[#59061A]">
                  <MapPin className="h-3.5 w-3.5 text-[#800020]" aria-hidden="true" />
                  <span>City / District</span>
                </label>
                <input
                  type="text"
                  value={filters.cityDistrict}
                  onChange={(e) => updateFilter('cityDistrict', e.target.value)}
                  placeholder="Filter city/district..."
                  className={underlineFieldClass}
                />
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1.5 text-[12px] font-medium text-[#59061A]">
                  <Shirt className="h-3.5 w-3.5 text-[#800020]" aria-hidden="true" />
                  <span>Uniform Requirements</span>
                </label>
                <select
                  value={filters.uniformRequirement}
                  onChange={(e) => updateFilter('uniformRequirement', e.target.value)}
                  className={underlineFieldClass}
                >
                  <option value="">All Uniform Types</option>
                  {UNIFORM_REQUIREMENT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1.5 text-[12px] font-medium text-[#59061A]">
                  <Users className="h-3.5 w-3.5 text-[#800020]" aria-hidden="true" />
                  <span>Student Strength</span>
                </label>
                <select
                  value={filters.studentStrength}
                  onChange={(e) => updateFilter('studentStrength', e.target.value)}
                  className={underlineFieldClass}
                >
                  <option value="">All Strengths</option>
                  {STUDENT_STRENGTH_RADIO_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1.5 text-[12px] font-medium text-[#59061A]">
                  <Layers className="h-3.5 w-3.5 text-[#800020]" aria-hidden="true" />
                  <span>Current Challenges</span>
                </label>
                <select
                  value={filters.currentChallenge}
                  onChange={(e) => updateFilter('currentChallenge', e.target.value)}
                  className={underlineFieldClass}
                >
                  <option value="">All Challenges</option>
                  {CURRENT_CHALLENGES_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1.5 text-[12px] font-medium text-[#59061A]">
                  <Truck className="h-3.5 w-3.5 text-[#800020]" aria-hidden="true" />
                  <span>Delivery Requirement</span>
                </label>
                <select
                  value={filters.deliveryRequirement}
                  onChange={(e) => updateFilter('deliveryRequirement', e.target.value)}
                  className={underlineFieldClass}
                >
                  <option value="">All Delivery Options</option>
                  {DELIVERY_REQUIREMENT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </section>

        {listError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl bg-red-50 p-4 text-[13.5px] font-normal text-red-800 md:border md:border-red-200"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
            <span>{listError}</span>
          </div>
        )}

        {/* Enquiry Management Table (Clean List-Style) */}
        <section aria-label="Enquiries list" className="scroll-mt-24">
          <div className="overflow-hidden rounded-xl bg-white md:border md:border-[#EFE2DA]">
            <div className="w-full overflow-x-auto">
              <table className="min-w-[1140px] w-full border-collapse text-left text-[13px] font-normal">
                <thead className="bg-gradient-to-r from-[#800020] to-[#59061A] text-[11px] font-medium uppercase tracking-wider text-white">
                  <tr>
                    <th className="px-4 py-3.5">ID</th>
                    <th className="px-4 py-3.5">School Name</th>
                    <th className="px-4 py-3.5">Contact Person</th>
                    <th className="px-4 py-3.5">Mobile Number</th>
                    <th className="px-4 py-3.5">City / District</th>
                    <th className="px-4 py-3.5">Uniform Requirements</th>
                    <th className="px-4 py-3.5">Student Strength</th>
                    <th className="px-4 py-3.5">Current Challenges</th>
                    <th className="px-4 py-3.5">Delivery Requirement</th>
                    <th className="px-4 py-3.5">Enquiry Status</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3EAE4]">
                  {loadingList ? (
                    <tr>
                      <td colSpan={11} className="px-4 py-12 text-center text-[#64748B]">
                        <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#800020]" />
                        <p className="mt-2 font-normal">Loading enquiries from MySQL...</p>
                      </td>
                    </tr>
                  ) : enquiries.length === 0 ? (
                    <tr>
                      <td colSpan={11} className="px-4 py-12 text-center text-[#64748B]">
                        No school uniform enquiries match the selected filters.
                      </td>
                    </tr>
                  ) : (
                    enquiries.map((item) => {
                      const challengeLabels = [
                        ...item.currentChallenges,
                        ...(item.otherChallenge ? [`(${toUpperLabel(item.otherChallenge)})`] : []),
                      ];
                      return (
                        <tr key={item.id} className="transition-colors hover:bg-[#FDF9F3]/80">
                          <td className="px-4 py-3.5 font-medium text-[#800020]">#{item.id}</td>
                          <td className="max-w-[190px] px-4 py-3.5 font-medium text-[#0F172A]">
                            {toUpperLabel(item.schoolName)}
                          </td>
                          <td className="max-w-[160px] px-4 py-3.5 font-normal text-[#1E293B]">
                            {toUpperLabel(item.contactPerson)}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 font-normal text-[#0F172A]">
                            {item.mobileNumber}
                          </td>
                          <td className="max-w-[130px] px-4 py-3.5 font-normal text-[#1E293B]">
                            {toUpperLabel(item.cityDistrict)}
                          </td>
                          <td className="max-w-[210px] px-4 py-3.5 text-[12px] font-normal text-[#334155]">
                            {item.uniformRequirements.join(', ')}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 font-normal text-[#334155]">
                            {item.studentStrength}
                          </td>
                          <td className="max-w-[180px] px-4 py-3.5 text-[12px] font-normal text-[#334155]">
                            {challengeLabels.length > 0 ? challengeLabels.join(', ') : '—'}
                          </td>
                          <td className="max-w-[165px] px-4 py-3.5 text-[12.5px] font-normal text-[#334155]">
                            <span>{item.deliveryRequirement}</span>
                            {item.specificDeliveryDate && (
                              <span className="mt-0.5 block text-[11.5px] font-medium text-[#800020]">
                                {item.specificDeliveryDate}
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3.5">
                            <select
                              aria-label={`Update status for enquiry #${item.id}`}
                              value={item.enquiryStatus}
                              disabled={updatingId === item.id}
                              onChange={(e) =>
                                handleStatusChange(item.id, e.target.value as EnquiryStatus)
                              }
                              className={`rounded-full border px-3 py-1 text-[12px] font-medium focus:outline-none ${statusBadgeClass(
                                item.enquiryStatus
                              )}`}
                            >
                              {ENQUIRY_STATUS_OPTIONS.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleOpenView(item.id)}
                                className="inline-flex items-center gap-1 rounded-full border border-[#E8DCD0] bg-white px-3 py-1 text-[12px] font-medium text-[#59061A] transition-colors hover:border-[#800020] hover:bg-[#FDF2F4]"
                              >
                                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>View</span>
                              </button>
                              <button
                                type="button"
                                disabled={deletingId === item.id}
                                onClick={() => handleDelete(item.id, item.schoolName)}
                                aria-label={`Delete enquiry #${item.id}`}
                                className="inline-flex items-center rounded-full border border-red-200 bg-white p-1.5 text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Rows Per Page & Pagination */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 px-1 text-[12.5px] text-[#475569]">
            <div className="flex items-center gap-2">
              <span className="font-normal">Rows per page:</span>
              <select
                aria-label="Rows per page"
                value={filters.perPage}
                onChange={(e) => updateFilter('perPage', Number(e.target.value))}
                className="rounded-lg border border-[#E8DCD0] bg-white px-2.5 py-1 text-[12.5px] font-medium text-[#0F172A] focus:border-[#800020] focus:outline-none"
              >
                <option value={10}>10</option>
                <option value={15}>15</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => updateFilter('page', 1)}
                aria-label="First page"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E8DCD0] bg-white text-[#59061A] transition-colors hover:border-[#800020] disabled:opacity-40"
              >
                <ChevronsLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => updateFilter('page', pagination.page - 1)}
                aria-label="Previous page"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E8DCD0] bg-white text-[#59061A] transition-colors hover:border-[#800020] disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>

              <span className="inline-flex h-8 min-w-[32px] items-center justify-center rounded-lg bg-[#800020] px-2.5 text-[12.5px] font-medium text-white">
                {pagination.page}
              </span>
              {pagination.totalPages > 1 && (
                <span className="px-1 text-[12px] font-normal text-[#64748B]">
                  / {pagination.totalPages}
                </span>
              )}

              <button
                type="button"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => updateFilter('page', pagination.page + 1)}
                aria-label="Next page"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E8DCD0] bg-white text-[#59061A] transition-colors hover:border-[#800020] disabled:opacity-40"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => updateFilter('page', pagination.totalPages)}
                aria-label="Last page"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E8DCD0] bg-white text-[#59061A] transition-colors hover:border-[#800020] disabled:opacity-40"
              >
                <ChevronsRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Detailed Enquiry Modal */}
      {viewModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-950/60 p-4 backdrop-blur-sm"
          onClick={() => setViewModalOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E8DCD0] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#F0E2E5] pb-3.5">
              <div>
                <h2 className="font-heading text-[18px] font-semibold text-[#59061A]">
                  {viewedEnquiry ? `Enquiry #${viewedEnquiry.id} Details` : 'Enquiry Details'}
                </h2>
                {viewedEnquiry && (
                  <p className="text-[12.5px] font-normal text-[#64748B]">
                    Submitted on {formatDateTime(viewedEnquiry.createdAt)}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setViewModalOpen(false)}
                aria-label="Close details"
                className="rounded-full p-1.5 text-[#64748B] hover:bg-[#FDF2F4] hover:text-[#800020]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {viewLoading || !viewedEnquiry ? (
              <div className="py-10 text-center text-[#64748B]">
                <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#800020]" />
                <p className="mt-2 text-[13px] font-normal">Loading full enquiry record...</p>
              </div>
            ) : (
              <div className="mt-4 space-y-4 text-[13.5px] font-normal">
                <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#F0E2E5] bg-[#FDF9F3] p-4 sm:grid-cols-2">
                  <div>
                    <span className="block text-[11.5px] font-medium uppercase text-[#64748B]">
                      School Name
                    </span>
                    <span className="mt-0.5 block font-medium text-[#0F172A]">
                      {toUpperLabel(viewedEnquiry.schoolName)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[11.5px] font-medium uppercase text-[#64748B]">
                      Contact Person &amp; Designation
                    </span>
                    <span className="mt-0.5 block font-medium text-[#0F172A]">
                      {toUpperLabel(viewedEnquiry.contactPerson)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[11.5px] font-medium uppercase text-[#64748B]">
                      Mobile Number
                    </span>
                    <span className="mt-0.5 block font-medium text-[#0F172A]">
                      {viewedEnquiry.mobileNumber}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[11.5px] font-medium uppercase text-[#64748B]">
                      City / District
                    </span>
                    <span className="mt-0.5 block font-medium text-[#0F172A]">
                      {toUpperLabel(viewedEnquiry.cityDistrict)}
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <span className="block text-[11.5px] font-medium uppercase text-[#64748B]">
                      Uniform Requirements
                    </span>
                    <ul className="mt-1 list-disc space-y-1 pl-5 text-[#1E293B]">
                      {viewedEnquiry.uniformRequirements.map((req) => (
                        <li key={req}>{req}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <span className="block text-[11.5px] font-medium uppercase text-[#64748B]">
                        Approximate Student Strength
                      </span>
                      <span className="mt-0.5 block font-medium text-[#0F172A]">
                        {viewedEnquiry.studentStrength}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11.5px] font-medium uppercase text-[#64748B]">
                        Delivery Requirement
                      </span>
                      <span className="mt-0.5 block font-medium text-[#0F172A]">
                        {viewedEnquiry.deliveryRequirement}
                        {viewedEnquiry.specificDeliveryDate
                          ? ` (${viewedEnquiry.specificDeliveryDate})`
                          : ''}
                      </span>
                    </div>
                  </div>

                  <div>
                    <span className="block text-[11.5px] font-medium uppercase text-[#64748B]">
                      Current Challenges
                    </span>
                    {viewedEnquiry.currentChallenges.length === 0 ? (
                      <p className="mt-0.5 text-[#64748B]">None specified</p>
                    ) : (
                      <ul className="mt-1 list-disc space-y-1 pl-5 text-[#1E293B]">
                        {viewedEnquiry.currentChallenges.map((ch) => (
                          <li key={ch}>{ch}</li>
                        ))}
                      </ul>
                    )}
                    {viewedEnquiry.otherChallenge && (
                      <p className="mt-1.5 rounded-lg border border-[#E8DCD0] bg-[#FFFDF9] p-2.5 text-[13px] text-[#0F172A]">
                        <span className="font-medium text-[#59061A]">Other Specific Challenge: </span>
                        {toUpperLabel(viewedEnquiry.otherChallenge)}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F0E2E5] pt-3">
                    <div>
                      <span className="block text-[11.5px] font-medium uppercase text-[#64748B]">
                        Enquiry Status
                      </span>
                      <select
                        value={viewedEnquiry.enquiryStatus}
                        disabled={updatingId === viewedEnquiry.id}
                        onChange={(e) =>
                          handleStatusChange(
                            viewedEnquiry.id,
                            e.target.value as EnquiryStatus
                          )
                        }
                        className={`mt-1 rounded-full border px-3 py-1 text-[12.5px] font-medium ${statusBadgeClass(
                          viewedEnquiry.enquiryStatus
                        )}`}
                      >
                        {ENQUIRY_STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="text-right text-[12px] text-[#64748B]">
                      <span>Last Updated: {formatDateTime(viewedEnquiry.updatedAt)}</span>
                    </div>
                  </div>

                  {viewedEmailLogs.length > 0 && (
                    <div className="border-t border-[#F0E2E5] pt-3">
                      <span className="mb-1.5 flex items-center gap-1.5 text-[11.5px] font-medium uppercase text-[#64748B]">
                        <Mail className="h-3.5 w-3.5 text-[#800020]" />
                        <span>Email Notification Logs</span>
                      </span>
                      <div className="space-y-1.5">
                        {viewedEmailLogs.map((log) => (
                          <div
                            key={log.id}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#F0E2E5] bg-[#FFFDF9] px-3 py-2 text-[12px]"
                          >
                            <span>
                              To: <span className="font-medium">{log.recipient_email}</span> —{' '}
                              <span
                                className={
                                  log.status === 'sent'
                                    ? 'font-medium text-emerald-700'
                                    : 'font-medium text-red-700'
                                }
                              >
                                {log.status.toUpperCase()}
                              </span>
                            </span>
                            <span className="text-[#64748B]">{formatDateTime(log.created_at)}</span>
                            {log.error_message && (
                              <span className="w-full text-[11.5px] text-red-700">
                                Error: {log.error_message}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {passwordModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-950/60 p-4 backdrop-blur-sm"
          onClick={() => setPasswordModalOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#E8DCD0] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#F0E2E5] pb-3">
              <h2 className="font-heading text-[18px] font-semibold text-[#59061A]">
                Change Admin Password
              </h2>
              <button
                type="button"
                onClick={() => setPasswordModalOpen(false)}
                aria-label="Close modal"
                className="rounded-full p-1.5 text-[#64748B] hover:bg-[#FDF2F4] hover:text-[#800020]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handlePasswordSubmit} className="mt-4 space-y-3.5" noValidate>
              {passwordError && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-[13px] text-red-800">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  <span>{passwordError}</span>
                </div>
              )}
              {passwordSuccess && (
                <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-[13px] text-emerald-900">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{passwordSuccess}</span>
                </div>
              )}

              <div>
                <label className="mb-1 block text-[12.5px] font-medium text-[#1E293B]">
                  Current Password
                </label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  className="w-full rounded-lg border border-[#D9C7B8] bg-[#FFFDF9] px-3.5 py-2 text-[14px] focus:border-[#800020] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[12.5px] font-medium text-[#1E293B]">
                  New Password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  required
                  className="w-full rounded-lg border border-[#D9C7B8] bg-[#FFFDF9] px-3.5 py-2 text-[14px] focus:border-[#800020] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[12.5px] font-medium text-[#1E293B]">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  required
                  className="w-full rounded-lg border border-[#D9C7B8] bg-[#FFFDF9] px-3.5 py-2 text-[14px] focus:border-[#800020] focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPasswordModalOpen(false)}
                  className="rounded-full border border-[#D9C7B8] px-4 py-2 text-[13px] font-medium text-[#475569] hover:border-[#800020]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={changingPassword}
                  className="inline-flex items-center gap-2 rounded-full bg-[#800020] px-5 py-2 text-[13px] font-medium text-white hover:bg-[#6B021C] disabled:opacity-60"
                >
                  {changingPassword && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Update Password</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboardPage;
