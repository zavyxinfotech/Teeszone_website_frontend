import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowDownUp,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Filter,
  KeyRound,
  Loader2,
  LogOut,
  Mail,
  RotateCcw,
  Search,
  Trash2,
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
      return 'bg-burgundy-50 text-[#800020] border-[#800020]/25';
    case 'Contacted':
      return 'bg-amber-50 text-amber-800 border-amber-300';
    case 'Quotation Sent':
      return 'bg-sky-50 text-sky-800 border-sky-300';
    case 'Follow-up Required':
      return 'bg-orange-50 text-orange-800 border-orange-300';
    case 'Completed':
      return 'bg-emerald-50 text-emerald-800 border-emerald-300';
    case 'Cancelled':
      return 'bg-slate-100 text-slate-600 border-slate-300';
    default:
      return 'bg-slate-50 text-slate-700 border-slate-200';
  }
}

export function AdminDashboardPage() {
  const navigate = useNavigate();

  const [authChecking, setAuthChecking] = useState(true);
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);

  const [filters, setFilters] = useState<EnquiryFilters>(DEFAULT_ENQUIRY_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState<EnquiryFilters>(DEFAULT_ENQUIRY_FILTERS);
  const [showFilters, setShowFilters] = useState(true);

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

  // Debounce live search / text filter inputs slightly when typing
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
          <p className="mt-3 text-[14px] text-[#475569]">Verifying administrator session...</p>
        </div>
      </div>
    );
  }

  const summaryCards = [
    {
      label: 'Total Enquiries',
      value: stats.total,
      statusFilter: '',
      accent: 'border-l-[#800020]',
    },
    {
      label: 'New Enquiries',
      value: stats.new,
      statusFilter: 'New',
      accent: 'border-l-[#A41535]',
    },
    {
      label: 'Contacted',
      value: stats.contacted,
      statusFilter: 'Contacted',
      accent: 'border-l-[#C9A227]',
    },
    {
      label: 'Quotation Sent',
      value: stats.quotationSent,
      statusFilter: 'Quotation Sent',
      accent: 'border-l-sky-600',
    },
    {
      label: 'Completed',
      value: stats.completed,
      statusFilter: 'Completed',
      accent: 'border-l-emerald-600',
    },
  ];

  const startIdx =
    pagination.totalFiltered === 0 ? 0 : (pagination.page - 1) * pagination.perPage + 1;
  const endIdx = Math.min(pagination.page * pagination.perPage, pagination.totalFiltered);

  return (
    <div className="school-uniforms-landing min-h-screen bg-[#FCF8F3] text-[#0F172A]">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 border-b border-[#E8DCD0] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link to="/" aria-label="TeesZone Home" className="shrink-0">
              <img
                src="/assets/logo/teeszone-logo.webp"
                alt="TeesZone"
                className="h-9 w-auto object-contain sm:h-10"
              />
            </Link>
            <div className="hidden border-l border-[#E8DCD0] pl-3 sm:block">
              <h1 className="font-heading text-[15px] font-bold text-[#59061A]">
                School Uniform Enquiries Dashboard
              </h1>
              <p className="text-[12px] text-[#64748B]">
                Signed in as {adminUser?.name} ({adminUser?.email})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/school-uniform-enquiry"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden rounded-full border border-[#D9C7B8] bg-[#FFFDF9] px-3.5 py-1.5 text-[12.5px] font-semibold text-[#59061A] transition-colors hover:border-[#800020] sm:inline-flex"
            >
              Open Enquiry Form
            </Link>

            <button
              type="button"
              onClick={() => {
                setPasswordError(null);
                setPasswordSuccess(null);
                setPasswordModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D9C7B8] bg-white px-3.5 py-1.5 text-[12.5px] font-semibold text-[#1E293B] transition-colors hover:border-[#800020] hover:text-[#800020]"
            >
              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Change Password</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#800020] px-4 py-1.5 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#6B021C]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* Overview Summary Cards */}
        <section aria-label="Enquiry summary metrics">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 lg:gap-4">
            {summaryCards.map((card) => (
              <button
                key={card.label}
                type="button"
                onClick={() => updateFilter('enquiryStatus', card.statusFilter)}
                className={`rounded-xl border border-[#E8DCD0] border-l-4 ${card.accent} bg-white p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-soft`}
              >
                <span className="block text-[12px] font-semibold uppercase tracking-wider text-[#64748B]">
                  {card.label}
                </span>
                <span className="mt-1.5 block font-heading text-[26px] font-extrabold text-[#0F172A]">
                  {card.value}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Search, Export & Advanced Filters */}
        <section className="rounded-2xl border border-[#E8DCD0] bg-white p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Search Box */}
            <div className="relative flex-1 lg:max-w-md">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => updateFilter('search', e.target.value)}
                placeholder="Search by school name or contact person..."
                className="w-full rounded-full border border-[#D9C7B8] bg-[#FFFDF9] py-2 pl-10 pr-4 text-[13.5px] text-[#0F172A] focus:border-[#800020] focus:outline-none"
              />
            </div>

            {/* Action Bar: Toggle Filters, Clear, Sort, Download */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowFilters((p) => !p)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D9C7B8] bg-[#FFFDF9] px-3.5 py-2 text-[12.5px] font-semibold text-[#1E293B] hover:border-[#800020]"
              >
                <Filter className="h-3.5 w-3.5 text-[#800020]" aria-hidden="true" />
                <span>{showFilters ? 'Hide Filters' : 'Show Filters'}</span>
              </button>

              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D9C7B8] bg-white px-3.5 py-2 text-[12.5px] font-semibold text-[#475569] hover:border-[#800020] hover:text-[#800020]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear All Filters</span>
              </button>

              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D9C7B8] bg-[#FFFDF9] px-3 py-1.5">
                <ArrowDownUp className="h-3.5 w-3.5 text-[#800020]" aria-hidden="true" />
                <select
                  aria-label="Sort enquiries"
                  value={filters.sort}
                  onChange={(e) =>
                    updateFilter('sort', e.target.value as 'newest' | 'oldest')
                  }
                  className="bg-transparent text-[12.5px] font-semibold text-[#1E293B] focus:outline-none"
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
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#800020] px-4 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#6B021C]"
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
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-[13px] font-medium text-[#0F172A] hover:bg-[#FDF2F4]"
                    >
                      <span>Download Filtered (CSV)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownload('filtered', 'xlsx')}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-[13px] font-medium text-[#0F172A] hover:bg-[#FDF2F4]"
                    >
                      <span>Download Filtered (Excel .xlsx)</span>
                    </button>
                    <div className="my-1 border-t border-[#F0E2E5]" />
                    <button
                      type="button"
                      onClick={() => handleDownload('all', 'csv')}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-[13px] font-medium text-[#0F172A] hover:bg-[#FDF2F4]"
                    >
                      <span>Download All (CSV)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownload('all', 'xlsx')}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-[13px] font-medium text-[#0F172A] hover:bg-[#FDF2F4]"
                    >
                      <span>Download All (Excel .xlsx)</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Multi-Field Server-Side Filters Grid */}
          {showFilters && (
            <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#F0E2E5] pt-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              <div>
                <label className="mb-1 block text-[11.5px] font-semibold text-[#64748B]">
                  School Name
                </label>
                <input
                  type="text"
                  value={filters.schoolName}
                  onChange={(e) => updateFilter('schoolName', e.target.value)}
                  placeholder="Filter school name..."
                  className="w-full rounded-lg border border-[#D9C7B8] bg-[#FFFDF9] px-3 py-1.5 text-[13px] focus:border-[#800020] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11.5px] font-semibold text-[#64748B]">
                  Contact Person
                </label>
                <input
                  type="text"
                  value={filters.contactPerson}
                  onChange={(e) => updateFilter('contactPerson', e.target.value)}
                  placeholder="Filter contact person..."
                  className="w-full rounded-lg border border-[#D9C7B8] bg-[#FFFDF9] px-3 py-1.5 text-[13px] focus:border-[#800020] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11.5px] font-semibold text-[#64748B]">
                  Mobile Number
                </label>
                <input
                  type="text"
                  value={filters.mobileNumber}
                  onChange={(e) => updateFilter('mobileNumber', e.target.value)}
                  placeholder="Filter mobile..."
                  className="w-full rounded-lg border border-[#D9C7B8] bg-[#FFFDF9] px-3 py-1.5 text-[13px] focus:border-[#800020] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11.5px] font-semibold text-[#64748B]">
                  City / District
                </label>
                <input
                  type="text"
                  value={filters.cityDistrict}
                  onChange={(e) => updateFilter('cityDistrict', e.target.value)}
                  placeholder="Filter city/district..."
                  className="w-full rounded-lg border border-[#D9C7B8] bg-[#FFFDF9] px-3 py-1.5 text-[13px] focus:border-[#800020] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11.5px] font-semibold text-[#64748B]">
                  Uniform Requirements
                </label>
                <select
                  value={filters.uniformRequirement}
                  onChange={(e) => updateFilter('uniformRequirement', e.target.value)}
                  className="w-full rounded-lg border border-[#D9C7B8] bg-[#FFFDF9] px-3 py-1.5 text-[13px] focus:border-[#800020] focus:outline-none"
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
                <label className="mb-1 block text-[11.5px] font-semibold text-[#64748B]">
                  Student Strength
                </label>
                <select
                  value={filters.studentStrength}
                  onChange={(e) => updateFilter('studentStrength', e.target.value)}
                  className="w-full rounded-lg border border-[#D9C7B8] bg-[#FFFDF9] px-3 py-1.5 text-[13px] focus:border-[#800020] focus:outline-none"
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
                <label className="mb-1 block text-[11.5px] font-semibold text-[#64748B]">
                  Current Challenges
                </label>
                <select
                  value={filters.currentChallenge}
                  onChange={(e) => updateFilter('currentChallenge', e.target.value)}
                  className="w-full rounded-lg border border-[#D9C7B8] bg-[#FFFDF9] px-3 py-1.5 text-[13px] focus:border-[#800020] focus:outline-none"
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
                <label className="mb-1 block text-[11.5px] font-semibold text-[#64748B]">
                  Delivery Requirement
                </label>
                <select
                  value={filters.deliveryRequirement}
                  onChange={(e) => updateFilter('deliveryRequirement', e.target.value)}
                  className="w-full rounded-lg border border-[#D9C7B8] bg-[#FFFDF9] px-3 py-1.5 text-[13px] focus:border-[#800020] focus:outline-none"
                >
                  <option value="">All Delivery Options</option>
                  {DELIVERY_REQUIREMENT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-[11.5px] font-semibold text-[#64748B]">
                  Enquiry Status
                </label>
                <select
                  value={filters.enquiryStatus}
                  onChange={(e) => updateFilter('enquiryStatus', e.target.value)}
                  className="w-full rounded-lg border border-[#D9C7B8] bg-[#FFFDF9] px-3 py-1.5 text-[13px] focus:border-[#800020] focus:outline-none"
                >
                  <option value="">All Statuses</option>
                  {ENQUIRY_STATUS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-[11.5px] font-semibold text-[#64748B]">
                  Submission Date
                </label>
                <input
                  type="date"
                  value={filters.submissionDate}
                  onChange={(e) => updateFilter('submissionDate', e.target.value)}
                  className="w-full rounded-lg border border-[#D9C7B8] bg-[#FFFDF9] px-3 py-1.5 text-[13px] focus:border-[#800020] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11.5px] font-semibold text-[#64748B]">
                  Date Range From
                </label>
                <input
                  type="date"
                  value={filters.dateFrom}
                  onChange={(e) => updateFilter('dateFrom', e.target.value)}
                  className="w-full rounded-lg border border-[#D9C7B8] bg-[#FFFDF9] px-3 py-1.5 text-[13px] focus:border-[#800020] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11.5px] font-semibold text-[#64748B]">
                  Date Range To
                </label>
                <input
                  type="date"
                  value={filters.dateTo}
                  onChange={(e) => updateFilter('dateTo', e.target.value)}
                  className="w-full rounded-lg border border-[#D9C7B8] bg-[#FFFDF9] px-3 py-1.5 text-[13px] focus:border-[#800020] focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* Filtered Count & Page Size */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#F0E2E5] pt-3 text-[12.5px] text-[#475569]">
            <p>
              Showing <span className="font-bold text-[#0F172A]">{startIdx}</span>–
              <span className="font-bold text-[#0F172A]">{endIdx}</span> of{' '}
              <span className="font-bold text-[#800020]">{pagination.totalFiltered}</span> matching
              enquiries
            </p>
            <div className="flex items-center gap-2">
              <span>Rows per page:</span>
              <select
                value={filters.perPage}
                onChange={(e) => updateFilter('perPage', Number(e.target.value))}
                className="rounded border border-[#D9C7B8] bg-[#FFFDF9] px-2 py-1 text-[12.5px] font-semibold text-[#0F172A]"
              >
                <option value={10}>10</option>
                <option value={15}>15</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
            </div>
          </div>
        </section>

        {listError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-[13.5px] text-red-800"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
            <span>{listError}</span>
          </div>
        )}

        {/* Enquiry Management Table */}
        <section className="overflow-hidden rounded-2xl border border-[#E8DCD0] bg-white">
          <div className="overflow-x-auto">
            <table className="min-w-[1260px] w-full border-collapse text-left text-[13px]">
              <thead className="bg-[#59061A] text-[11.5px] font-semibold uppercase tracking-wider text-white">
                <tr>
                  <th className="px-3.5 py-3">ID</th>
                  <th className="px-3.5 py-3">School Name</th>
                  <th className="px-3.5 py-3">Contact Person</th>
                  <th className="px-3.5 py-3">Mobile Number</th>
                  <th className="px-3.5 py-3">City / District</th>
                  <th className="px-3.5 py-3">Uniform Requirements</th>
                  <th className="px-3.5 py-3">Student Strength</th>
                  <th className="px-3.5 py-3">Current Challenges</th>
                  <th className="px-3.5 py-3">Delivery Requirement</th>
                  <th className="px-3.5 py-3">Submission Date</th>
                  <th className="px-3.5 py-3">Enquiry Status</th>
                  <th className="px-3.5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0E2E5]">
                {loadingList ? (
                  <tr>
                    <td colSpan={12} className="px-4 py-12 text-center text-[#64748B]">
                      <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#800020]" />
                      <p className="mt-2">Loading enquiries from MySQL...</p>
                    </td>
                  </tr>
                ) : enquiries.length === 0 ? (
                  <tr>
                    <td colSpan={12} className="px-4 py-12 text-center text-[#64748B]">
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
                      <tr key={item.id} className="transition-colors hover:bg-[#FDF9F3]">
                        <td className="px-3.5 py-3 font-semibold text-[#59061A]">#{item.id}</td>
                        <td className="max-w-[200px] px-3.5 py-3 font-bold text-[#0F172A]">
                          {toUpperLabel(item.schoolName)}
                        </td>
                        <td className="max-w-[170px] px-3.5 py-3 font-medium text-[#1E293B]">
                          {toUpperLabel(item.contactPerson)}
                        </td>
                        <td className="whitespace-nowrap px-3.5 py-3 font-medium text-[#0F172A]">
                          {item.mobileNumber}
                        </td>
                        <td className="max-w-[140px] px-3.5 py-3 font-medium text-[#1E293B]">
                          {toUpperLabel(item.cityDistrict)}
                        </td>
                        <td className="max-w-[210px] px-3.5 py-3 text-[12px] text-[#334155]">
                          {item.uniformRequirements.join(', ')}
                        </td>
                        <td className="whitespace-nowrap px-3.5 py-3 text-[#334155]">
                          {item.studentStrength}
                        </td>
                        <td className="max-w-[190px] px-3.5 py-3 text-[12px] text-[#334155]">
                          {challengeLabels.length > 0 ? challengeLabels.join(', ') : '—'}
                        </td>
                        <td className="max-w-[165px] px-3.5 py-3 text-[12.5px] text-[#334155]">
                          <span>{item.deliveryRequirement}</span>
                          {item.specificDeliveryDate && (
                            <span className="mt-0.5 block text-[11.5px] font-semibold text-[#800020]">
                              {item.specificDeliveryDate}
                            </span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-3.5 py-3 text-[12px] text-[#475569]">
                          {formatDateTime(item.createdAt)}
                        </td>
                        <td className="px-3.5 py-3">
                          <select
                            aria-label={`Update status for enquiry #${item.id}`}
                            value={item.enquiryStatus}
                            disabled={updatingId === item.id}
                            onChange={(e) =>
                              handleStatusChange(item.id, e.target.value as EnquiryStatus)
                            }
                            className={`rounded-full border px-2.5 py-1 text-[11.5px] font-semibold focus:outline-none ${statusBadgeClass(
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
                        <td className="whitespace-nowrap px-3.5 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleOpenView(item.id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#D9C7B8] bg-white px-2.5 py-1 text-[12px] font-semibold text-[#59061A] hover:border-[#800020] hover:bg-[#FDF2F4]"
                            >
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>View</span>
                            </button>
                            <button
                              type="button"
                              disabled={deletingId === item.id}
                              onClick={() => handleDelete(item.id, item.schoolName)}
                              aria-label={`Delete enquiry #${item.id}`}
                              className="inline-flex items-center rounded-lg border border-red-200 bg-white p-1.5 text-red-600 hover:bg-red-50 disabled:opacity-50"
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

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-[#F0E2E5] px-4 py-3 text-[13px]">
              <span className="text-[#475569]">
                Page <span className="font-bold text-[#0F172A]">{pagination.page}</span> of{' '}
                <span className="font-bold text-[#0F172A]">{pagination.totalPages}</span>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() => updateFilter('page', pagination.page - 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#D9C7B8] px-3 py-1.5 text-[12.5px] font-semibold text-[#1E293B] hover:border-[#800020] disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => updateFilter('page', pagination.page + 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#D9C7B8] px-3 py-1.5 text-[12.5px] font-semibold text-[#1E293B] hover:border-[#800020] disabled:opacity-40"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* Detailed Enquiry Modal */}
      {viewModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-950/60 p-4 backdrop-blur-xs"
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
                <h2 className="font-heading text-[18px] font-bold text-[#59061A]">
                  {viewedEnquiry ? `Enquiry #${viewedEnquiry.id} Details` : 'Enquiry Details'}
                </h2>
                {viewedEnquiry && (
                  <p className="text-[12.5px] text-[#64748B]">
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
                <p className="mt-2 text-[13px]">Loading full enquiry record...</p>
              </div>
            ) : (
              <div className="mt-4 space-y-4 text-[13.5px]">
                <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#F0E2E5] bg-[#FDF9F3] p-4 sm:grid-cols-2">
                  <div>
                    <span className="block text-[11.5px] font-semibold uppercase text-[#64748B]">
                      School Name
                    </span>
                    <span className="mt-0.5 block font-bold text-[#0F172A]">
                      {toUpperLabel(viewedEnquiry.schoolName)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[11.5px] font-semibold uppercase text-[#64748B]">
                      Contact Person &amp; Designation
                    </span>
                    <span className="mt-0.5 block font-semibold text-[#0F172A]">
                      {toUpperLabel(viewedEnquiry.contactPerson)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[11.5px] font-semibold uppercase text-[#64748B]">
                      Mobile Number
                    </span>
                    <span className="mt-0.5 block font-semibold text-[#0F172A]">
                      {viewedEnquiry.mobileNumber}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[11.5px] font-semibold uppercase text-[#64748B]">
                      City / District
                    </span>
                    <span className="mt-0.5 block font-semibold text-[#0F172A]">
                      {toUpperLabel(viewedEnquiry.cityDistrict)}
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <span className="block text-[11.5px] font-semibold uppercase text-[#64748B]">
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
                      <span className="block text-[11.5px] font-semibold uppercase text-[#64748B]">
                        Approximate Student Strength
                      </span>
                      <span className="mt-0.5 block font-semibold text-[#0F172A]">
                        {viewedEnquiry.studentStrength}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11.5px] font-semibold uppercase text-[#64748B]">
                        Delivery Requirement
                      </span>
                      <span className="mt-0.5 block font-semibold text-[#0F172A]">
                        {viewedEnquiry.deliveryRequirement}
                        {viewedEnquiry.specificDeliveryDate
                          ? ` (${viewedEnquiry.specificDeliveryDate})`
                          : ''}
                      </span>
                    </div>
                  </div>

                  <div>
                    <span className="block text-[11.5px] font-semibold uppercase text-[#64748B]">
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
                        <span className="font-semibold text-[#59061A]">Other Specific Challenge: </span>
                        {toUpperLabel(viewedEnquiry.otherChallenge)}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F0E2E5] pt-3">
                    <div>
                      <span className="block text-[11.5px] font-semibold uppercase text-[#64748B]">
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
                        className={`mt-1 rounded-full border px-3 py-1 text-[12.5px] font-semibold ${statusBadgeClass(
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
                      <span className="mb-1.5 flex items-center gap-1.5 text-[11.5px] font-semibold uppercase text-[#64748B]">
                        <Mail className="h-3.5 w-3.5 text-[#800020]" />
                        <span>Email Notification Logs</span>
                      </span>
                      <div className="space-y-1.5">
                        {viewedEmailLogs.map((log) => (
                          <div
                            key={log.id}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#FFFDF9] px-3 py-2 text-[12px] border border-[#F0E2E5]"
                          >
                            <span>
                              To: <strong>{log.recipient_email}</strong> —{' '}
                              <span
                                className={
                                  log.status === 'sent'
                                    ? 'font-semibold text-emerald-700'
                                    : 'font-semibold text-red-700'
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-950/60 p-4 backdrop-blur-xs"
          onClick={() => setPasswordModalOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#E8DCD0] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#F0E2E5] pb-3">
              <h2 className="font-heading text-[18px] font-bold text-[#59061A]">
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
                <label className="mb-1 block text-[12.5px] font-semibold text-[#1E293B]">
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
                <label className="mb-1 block text-[12.5px] font-semibold text-[#1E293B]">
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
                <label className="mb-1 block text-[12.5px] font-semibold text-[#1E293B]">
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
                  className="rounded-full border border-[#D9C7B8] px-4 py-2 text-[13px] font-semibold text-[#475569] hover:border-[#800020]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={changingPassword}
                  className="inline-flex items-center gap-2 rounded-full bg-[#800020] px-5 py-2 text-[13px] font-semibold text-white hover:bg-[#6B021C] disabled:opacity-60"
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
