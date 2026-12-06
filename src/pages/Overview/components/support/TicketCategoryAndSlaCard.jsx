import { AlertTriangle, CheckCircle2, Layers, ShieldCheck } from "lucide-react";
import { toBanglaDigits } from "../../hook/useSupportDashboard";

const CATEGORY_LABELS = {
  "Billing & Subscription": "পেমেন্ট ও সাবস্ক্রিপশন",
  "Question & Content Error": "প্রশ্ন ও কন্টেন্ট সংশোধন",
  "Technical & Login": "লগইন ও কারিগরি সমস্যা",
  "Feature Request": "নতুন ফিচারের পরামর্শ",
  Other: "অন্যান্য বিষয়",
};

/**
 * Displays ticket category breakdown alongside SLA & status pipeline health.
 */
export default function TicketCategoryAndSlaCard({
  kpis = {},
  categoryBreakdown = [],
}) {
  const totalInCategories = Math.max(
    1,
    categoryBreakdown.reduce((sum, c) => sum + (Number(c.total) || 0), 0),
  );

  const activeOpenTotal = kpis?.activeOpenTotal ?? 0;
  const withinSlaCount = kpis?.withinSlaCount ?? 0;
  const slaBreachedCount = kpis?.slaBreachedCount ?? 0;
  const slaOnTimePct =
    activeOpenTotal > 0
      ? Math.round((withinSlaCount / activeOpenTotal) * 100)
      : 100;

  return (
    <div className="lg:col-span-5 bg-white/85 backdrop-blur-md border border-slate-200/80 rounded-3xl p-5 sm:p-6 shadow-sm space-y-5 font-bengali">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <span className="size-8 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-200/70 flex items-center justify-center">
            <ShieldCheck className="size-4" />
          </span>
          <h2 className="text-sm sm:text-base font-semibold text-slate-800">
            SLA স্বাস্থ্য ও ক্যাটাগরি বিশ্লেষণ
          </h2>
        </div>
      </div>

      {/* Status Pipeline */}
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="p-2.5 rounded-2xl bg-rose-50/70 border border-rose-200/70">
          <p className="text-[11px] text-rose-700">খোলা (Open)</p>
          <p className="text-base sm:text-lg font-semibold text-rose-800 mt-0.5">
            {toBanglaDigits(kpis?.openCount ?? 0)}
          </p>
        </div>
        <div className="p-2.5 rounded-2xl bg-amber-50/70 border border-amber-200/70">
          <p className="text-[11px] text-amber-700">প্রক্রিয়াধীন</p>
          <p className="text-base sm:text-lg font-semibold text-amber-800 mt-0.5">
            {toBanglaDigits(kpis?.inProgressCount ?? 0)}
          </p>
        </div>
        <div className="p-2.5 rounded-2xl bg-orange-50/70 border border-orange-200/70">
          <p className="text-[11px] text-orange-700">গ্রাহক উত্তর</p>
          <p className="text-base sm:text-lg font-semibold text-orange-800 mt-0.5">
            {toBanglaDigits(kpis?.waitingCount ?? 0)}
          </p>
        </div>
      </div>

      {/* SLA Health Strip */}
      <div className="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
            {slaBreachedCount > 0 ? (
              <AlertTriangle className="size-3.5 text-orange-600" />
            ) : (
              <CheckCircle2 className="size-3.5 text-emerald-600" />
            )}
            ২৪ ঘণ্টা SLA কমপ্লায়েন্স
          </span>
          <span className="font-semibold text-slate-800">
            {toBanglaDigits(slaOnTimePct)}%
          </span>
        </div>
        <div className="h-2 w-full bg-slate-200/70 rounded-full overflow-hidden">
          <div
            style={{ width: `${slaOnTimePct}%` }}
            className={`h-full rounded-full ${
              slaOnTimePct >= 80
                ? "bg-gradient-to-r from-emerald-500 to-teal-500"
                : "bg-gradient-to-r from-orange-500 to-rose-500"
            }`}
          />
        </div>
        <div className="flex items-center justify-between text-[11px] text-slate-500">
          <span>সময়ের মধ্যে: {toBanglaDigits(withinSlaCount)} টি</span>
          <span className={slaBreachedCount > 0 ? "text-rose-600 font-medium" : ""}>
            বিলম্বিত: {toBanglaDigits(slaBreachedCount)} টি
          </span>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="pt-2 border-t border-slate-100 space-y-2.5">
        <p className="text-xs font-normal text-slate-500 flex items-center gap-1.5">
          <Layers className="size-3.5 text-[#900EB0]" />
          ক্যাটাগরিভিত্তিক টিকিট সংখ্যা
        </p>

        <div className="space-y-2">
          {categoryBreakdown.map((item) => {
            const pct = Math.round((item.total / totalInCategories) * 100);
            return (
              <div key={item.category} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-700 truncate pr-2">
                    {CATEGORY_LABELS[item.category] || item.category}
                  </span>
                  <span className="text-slate-500 text-[11px] shrink-0">
                    {toBanglaDigits(item.open)} খোলা •{" "}
                    {toBanglaDigits(item.resolved)} সমাধান
                  </span>
                </div>
                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    style={{ width: `${item.total > 0 ? Math.max(8, pct) : 0}%` }}
                    className="h-full rounded-full bg-gradient-to-r from-[#720A7B] to-[#4F46E5]"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
