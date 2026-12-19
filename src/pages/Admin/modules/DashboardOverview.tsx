import React from 'react';
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileEdit,
  Image as ImageIcon,
  Package,
  PhoneCall,
  Send,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  ENQUIRY_CATEGORY_LABELS,
  type AdminModuleKey,
  type EnquiryCategory,
  type UnifiedEnquiryRecord,
  type UnifiedEnquiryStats,
} from '@/types/adminDashboard';

interface DashboardOverviewProps {
  stats: UnifiedEnquiryStats;
  categoryBreakdown: { category: string; count: number }[];
  monthlyTrend: { month: string; count: number }[];
  recentEnquiries: UnifiedEnquiryRecord[];
  pendingFollowUps: Partial<UnifiedEnquiryRecord>[];
  dateFrom: string;
  dateTo: string;
  selectedCategory: EnquiryCategory;
  onFilterChange: (patch: { dateFrom?: string; dateTo?: string; category?: EnquiryCategory }) => void;
  onNavigate: (mod: AdminModuleKey, sub?: string) => void;
  onViewEnquiry: (id: number) => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  stats,
  categoryBreakdown,
  monthlyTrend,
  recentEnquiries,
  pendingFollowUps,
  dateFrom,
  dateTo,
  selectedCategory,
  onFilterChange,
  onNavigate,
  onViewEnquiry,
}) => {
  const kpis = [
    { label: 'Total Enquiries', value: stats.total, icon: ClipboardList, tone: 'bg-[#FDF2F4] text-[#800020]' },
    { label: 'New Enquiries', value: stats.new, icon: Sparkles, tone: 'bg-rose-50 text-rose-700' },
    { label: 'Pending Follow-up', value: stats.pending, icon: Clock, tone: 'bg-amber-50 text-amber-700' },
    { label: 'Contacted', value: stats.contacted, icon: PhoneCall, tone: 'bg-sky-50 text-sky-700' },
    { label: 'Quotations Sent', value: stats.quotationSent, icon: Send, tone: 'bg-indigo-50 text-indigo-700' },
    { label: 'Orders Confirmed', value: stats.confirmed, icon: Package, tone: 'bg-teal-50 text-teal-700' },
    { label: 'Completed', value: stats.completed, icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-700' },
    { label: 'Cancelled', value: stats.cancelled, icon: XCircle, tone: 'bg-slate-100 text-slate-600' },
  ];

  const maxMonthly = Math.max(1, ...monthlyTrend.map((m) => Number(m.count) || 0));
  const totalCat = Math.max(1, categoryBreakdown.reduce((acc, c) => acc + (Number(c.count) || 0), 0));

  return (
    <div className="space-y-6">
      {/* Header + Quick Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-xl font-semibold text-[#0F172A] sm:text-2xl">
            TeesZone Website Overview
          </h1>
          <p className="text-[13px] text-slate-500">
            Centralized view of all enquiry forms, follow-ups, and website management shortcuts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedCategory}
            onChange={(e) => onFilterChange({ category: e.target.value as EnquiryCategory })}
            className="rounded-xl border border-[#E8DCD0] bg-white px-3 py-2 text-[12.5px] text-[#0F172A] focus:border-[#800020] focus:outline-none"
          >
            {Object.entries(ENQUIRY_CATEGORY_LABELS).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => onFilterChange({ dateFrom: e.target.value })}
            aria-label="Date from"
            className="rounded-xl border border-[#E8DCD0] bg-white px-2.5 py-1.5 text-[12.5px] text-[#0F172A] focus:border-[#800020] focus:outline-none"
          />
          <input
            type="date"
            value={dateTo}
            onChange={(e) => onFilterChange({ dateTo: e.target.value })}
            aria-label="Date to"
            className="rounded-xl border border-[#E8DCD0] bg-white px-2.5 py-1.5 text-[12.5px] text-[#0F172A] focus:border-[#800020] focus:outline-none"
          />
        </div>
      </div>

      {/* 8 Compact KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-2xl border border-[#E8DCD0] bg-white p-3.5 transition-colors hover:border-[#800020]/40"
            >
              <div className={`mb-2 inline-flex rounded-lg p-1.5 ${kpi.tone}`}>
                <Icon className="h-4 w-4" />
              </div>
              <div className="text-xl font-semibold text-[#0F172A]">{kpi.value}</div>
              <div className="mt-0.5 text-[11.5px] text-slate-500">{kpi.label}</div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigate('enquiries', 'all')}
          className="flex items-center justify-between rounded-2xl border border-[#E8DCD0] bg-white px-4 py-3 text-left text-[13px] font-medium text-[#0F172A] hover:border-[#800020] hover:bg-[#FDF9F3]"
        >
          <span className="flex items-center gap-2.5">
            <ClipboardList className="h-4 w-4 text-[#800020]" />
            Manage Enquiries
          </span>
          <ArrowRight className="h-4 w-4 text-slate-400" />
        </button>
        <button
          type="button"
          onClick={() => onNavigate('content', 'home')}
          className="flex items-center justify-between rounded-2xl border border-[#E8DCD0] bg-white px-4 py-3 text-left text-[13px] font-medium text-[#0F172A] hover:border-[#800020] hover:bg-[#FDF9F3]"
        >
          <span className="flex items-center gap-2.5">
            <FileEdit className="h-4 w-4 text-[#800020]" />
            Edit Website Content
          </span>
          <ArrowRight className="h-4 w-4 text-slate-400" />
        </button>
        <button
          type="button"
          onClick={() => onNavigate('products')}
          className="flex items-center justify-between rounded-2xl border border-[#E8DCD0] bg-white px-4 py-3 text-left text-[13px] font-medium text-[#0F172A] hover:border-[#800020] hover:bg-[#FDF9F3]"
        >
          <span className="flex items-center gap-2.5">
            <Package className="h-4 w-4 text-[#800020]" />
            Manage Products
          </span>
          <ArrowRight className="h-4 w-4 text-slate-400" />
        </button>
        <button
          type="button"
          onClick={() => onNavigate('media')}
          className="flex items-center justify-between rounded-2xl border border-[#E8DCD0] bg-white px-4 py-3 text-left text-[13px] font-medium text-[#0F172A] hover:border-[#800020] hover:bg-[#FDF9F3]"
        >
          <span className="flex items-center gap-2.5">
            <ImageIcon className="h-4 w-4 text-[#800020]" />
            Media Library
          </span>
          <ArrowRight className="h-4 w-4 text-slate-400" />
        </button>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E8DCD0] bg-white p-5 lg:col-span-7">
          <h2 className="text-[15px] font-semibold text-[#0F172A]">Monthly Enquiry Trend</h2>
          <p className="mb-4 text-[12px] text-slate-500">Enquiry volume across all forms (last 12 months)</p>
          {monthlyTrend.length === 0 ? (
            <div className="flex h-44 items-center justify-center text-[13px] text-slate-400">
              No monthly trend data yet.
            </div>
          ) : (
            <div className="flex h-44 items-end gap-2 pt-4">
              {monthlyTrend.map((m) => {
                const pct = Math.max(8, Math.round(((Number(m.count) || 0) / maxMonthly) * 100));
                return (
                  <div key={m.month} className="flex flex-1 flex-col items-center gap-1.5">
                    <span className="text-[11px] font-medium text-[#59061A]">{m.count}</span>
                    <div
                      className="w-full max-w-[36px] rounded-t-lg bg-[#800020] transition-all"
                      style={{ height: `${pct}%` }}
                      title={`${m.month}: ${m.count} enquiries`}
                    />
                    <span className="text-[10px] text-slate-500">{m.month.slice(2)}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#E8DCD0] bg-white p-5 lg:col-span-5">
          <h2 className="text-[15px] font-semibold text-[#0F172A]">Category Breakdown</h2>
          <p className="mb-4 text-[12px] text-slate-500">Distribution by enquiry source</p>
          <div className="space-y-3">
            {categoryBreakdown.length === 0 ? (
              <p className="py-8 text-center text-[13px] text-slate-400">No enquiries recorded yet.</p>
            ) : (
              categoryBreakdown.map((c) => {
                const count = Number(c.count) || 0;
                const pct = Math.round((count / totalCat) * 100);
                const label = ENQUIRY_CATEGORY_LABELS[c.category as EnquiryCategory] || c.category;
                return (
                  <div key={c.category}>
                    <div className="mb-1 flex justify-between text-[12.5px]">
                      <span className="font-medium text-[#0F172A]">{label}</span>
                      <span className="text-slate-500">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#FAF1E6]">
                      <div className="h-full rounded-full bg-[#800020]" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Recent Enquiries + Pending Follow-ups */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E8DCD0] bg-white p-5 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-[#0F172A]">Recent Enquiries</h2>
            <button
              type="button"
              onClick={() => onNavigate('enquiries', 'all')}
              className="text-[12.5px] font-medium text-[#800020] hover:underline"
            >
              View All
            </button>
          </div>
          <div className="divide-y divide-[#F1E7DC]">
            {recentEnquiries.slice(0, 6).map((enq) => (
              <div
                key={enq.id}
                onClick={() => onViewEnquiry(enq.id)}
                className="flex cursor-pointer items-center justify-between gap-3 py-2.5 hover:bg-[#FFFDF9]"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-medium text-[#800020]">
                      {enq.reference_no}
                    </span>
                    <span className="truncate text-[13.5px] font-medium text-[#0F172A]">
                      {enq.organization_name || enq.customer_name}
                    </span>
                  </div>
                  <div className="text-[12px] text-slate-500">
                    {ENQUIRY_CATEGORY_LABELS[enq.category] || enq.category} • {enq.phone}
                  </div>
                </div>
                <span className="shrink-0 rounded-full border border-[#E8DCD0] bg-[#FDF9F3] px-2.5 py-0.5 text-[11px] font-medium text-[#59061A]">
                  {enq.status}
                </span>
              </div>
            ))}
            {recentEnquiries.length === 0 && (
              <p className="py-6 text-center text-[13px] text-slate-400">No recent enquiries.</p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E8DCD0] bg-white p-5 lg:col-span-5">
          <div className="mb-3 flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-[#800020]" />
            <h2 className="text-[15px] font-semibold text-[#0F172A]">Pending Follow-ups</h2>
          </div>
          <div className="divide-y divide-[#F1E7DC]">
            {pendingFollowUps.map((f) => (
              <div
                key={f.id}
                onClick={() => f.id && onViewEnquiry(f.id)}
                className="flex cursor-pointer items-center justify-between gap-3 py-2.5 hover:bg-[#FFFDF9]"
              >
                <div className="min-w-0">
                  <div className="truncate text-[13px] font-medium text-[#0F172A]">
                    {f.organization_name || f.customer_name}
                  </div>
                  <div className="text-[11.5px] text-slate-500">
                    {f.reference_no} • {f.assigned_name || 'Unassigned'}
                  </div>
                </div>
                <span className="shrink-0 rounded-lg bg-amber-50 px-2 py-1 text-[11px] font-medium text-amber-800">
                  {f.follow_up_date}
                </span>
              </div>
            ))}
            {pendingFollowUps.length === 0 && (
              <p className="py-6 text-center text-[13px] text-slate-400">
                No scheduled follow-ups pending.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
