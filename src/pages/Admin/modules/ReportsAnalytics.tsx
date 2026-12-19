import React from 'react';
import { Download } from 'lucide-react';
import { getUnifiedExportUrl } from '@/services/adminV2Service';
import {
  ENQUIRY_CATEGORY_LABELS,
  type EnquiryCategory,
  type UnifiedEnquiryStats,
} from '@/types/adminDashboard';

interface ReportsAnalyticsProps {
  stats: UnifiedEnquiryStats;
  categoryBreakdown: { category: string; count: number }[];
  monthlyTrend: { month: string; count: number }[];
}

export const ReportsAnalytics: React.FC<ReportsAnalyticsProps> = ({
  stats,
  categoryBreakdown,
  monthlyTrend,
}) => {
  const conversionRate =
    stats.total > 0
      ? Math.round(((stats.confirmed + stats.completed) / stats.total) * 100)
      : 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-xl font-semibold text-[#0F172A]">Reports & Data Export</h1>
          <p className="text-[13px] text-slate-500">
            Enquiry conversion performance, category distribution, and Excel/CSV exports.
          </p>
        </div>
        <div className="flex gap-2">
          <a
            href={getUnifiedExportUrl('csv', 'all', '')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8DCD0] bg-white px-4 py-2 text-[13px] font-medium text-[#0F172A] hover:bg-[#FDF9F3]"
          >
            <Download className="h-4 w-4 text-[#800020]" /> Export All (CSV)
          </a>
          <a
            href={getUnifiedExportUrl('xlsx', 'all', '')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#800020] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#59061A]"
          >
            <Download className="h-4 w-4" /> Export All (Excel)
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#E8DCD0] bg-white p-5">
          <div className="text-[12px] text-slate-500">Total Enquiries</div>
          <div className="mt-1 text-2xl font-semibold text-[#0F172A]">{stats.total}</div>
        </div>
        <div className="rounded-2xl border border-[#E8DCD0] bg-white p-5">
          <div className="text-[12px] text-slate-500">Confirmed + Completed Orders</div>
          <div className="mt-1 text-2xl font-semibold text-emerald-700">
            {stats.confirmed + stats.completed}
          </div>
        </div>
        <div className="rounded-2xl border border-[#E8DCD0] bg-white p-5">
          <div className="text-[12px] text-slate-500">Enquiry-to-Order Conversion</div>
          <div className="mt-1 text-2xl font-semibold text-[#800020]">{conversionRate}%</div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E8DCD0] bg-white p-5">
          <h2 className="mb-3 text-[15px] font-semibold text-[#0F172A]">Enquiries by Category</h2>
          <div className="divide-y divide-[#F1E7DC] text-[13px]">
            {categoryBreakdown.map((c) => (
              <div key={c.category} className="flex items-center justify-between py-2.5">
                <span className="font-medium text-[#0F172A]">
                  {ENQUIRY_CATEGORY_LABELS[c.category as EnquiryCategory] || c.category}
                </span>
                <span className="font-semibold text-[#800020]">{c.count}</span>
              </div>
            ))}
            {categoryBreakdown.length === 0 && (
              <p className="py-6 text-center text-slate-400">No data available.</p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E8DCD0] bg-white p-5">
          <h2 className="mb-3 text-[15px] font-semibold text-[#0F172A]">Monthly Enquiry Counts</h2>
          <div className="divide-y divide-[#F1E7DC] text-[13px]">
            {monthlyTrend.map((m) => (
              <div key={m.month} className="flex items-center justify-between py-2.5">
                <span className="text-[#0F172A]">{m.month}</span>
                <span className="font-semibold text-[#800020]">{m.count}</span>
              </div>
            ))}
            {monthlyTrend.length === 0 && (
              <p className="py-6 text-center text-slate-400">No monthly data available.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
