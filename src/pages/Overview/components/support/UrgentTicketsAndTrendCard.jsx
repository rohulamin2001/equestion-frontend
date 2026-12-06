import {
  AlertCircle,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  Clock3,
  ShieldAlert,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  formatShortBanglaDate,
  toBanglaDigits,
} from "../../hook/useSupportDashboard";

const CATEGORY_LABELS = {
  "Billing & Subscription": "পেমেন্ট ও সাবস্ক্রিপশন",
  "Question & Content Error": "প্রশ্ন ও কন্টেন্ট সংশোধন",
  "Technical & Login": "লগইন ও কারিগরি সমস্যা",
  "Feature Request": "নতুন ফিচারের পরামর্শ",
  Other: "অন্যান্য বিষয়",
};

const PRIORITY_BADGES = {
  VIP: {
    label: "VIP",
    className: "bg-purple-100 text-[#720A7B] border-purple-300 font-semibold",
  },
  High: {
    label: "জরুরি (High)",
    className: "bg-rose-50 text-rose-700 border-rose-200",
  },
  Medium: {
    label: "মাঝারি",
    className: "bg-blue-50 text-blue-700 border-blue-200",
  },
  Low: {
    label: "সাধারণ",
    className: "bg-slate-100 text-slate-600 border-slate-200",
  },
};

const STATUS_BADGES = {
  Open: "bg-rose-50 text-rose-700 border-rose-200",
  "In Progress": "bg-amber-50 text-amber-800 border-amber-200",
  "Waiting for Customer": "bg-orange-50 text-orange-700 border-orange-200",
};

const STATUS_LABELS = {
  Open: "খোলা",
  "In Progress": "প্রক্রিয়াধীন",
  "Waiting for Customer": "গ্রাহকের অপেক্ষায়",
};

/**
 * Displays 6-month ticket inflow vs resolution trend alongside the
 * prioritized urgent ticket queue (VIP, High, SLA-breached, unassigned first).
 */
export default function UrgentTicketsAndTrendCard({
  monthlyTrend = [],
  urgentTickets = [],
}) {
  const maxMonthTotal = Math.max(
    1,
    ...monthlyTrend.map((m) => Number(m.total) || 0),
  );

  return (
    <div className="lg:col-span-7 bg-white/85 backdrop-blur-md border border-slate-200/80 rounded-3xl p-5 sm:p-6 shadow-sm space-y-5 font-bengali">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <span className="size-9 rounded-xl bg-rose-50 text-rose-600 border border-rose-200/70 flex items-center justify-center">
            <ShieldAlert className="size-4" />
          </span>
          <div>
            <h2 className="text-sm sm:text-base font-semibold text-slate-800">
              অগ্রাধিকার টিকিট কিউ ও সমাধানের ধারা
            </h2>
            <p className="text-xs font-normal text-slate-500">
              VIP/জরুরি, SLA পেরিয়ে যাওয়া ও আন-অ্যাসাইনড টিকিটের তালিকা
            </p>
          </div>
        </div>

        <Link
          to="/dashboard/support-management"
          className="text-xs font-normal text-[#720A7B] hover:text-[#900EB0] bg-purple-50 hover:bg-purple-100 px-3 py-1.5 rounded-xl border border-purple-200/70 transition"
        >
          সবগুলো দেখুন →
        </Link>
      </div>

      {/* 6-Month Ticket Inflow vs Resolved Chart */}
      <div className="rounded-2xl border border-slate-200/75 bg-slate-50/70 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
            <BarChart3 className="size-3.5 text-[#900EB0]" />
            মাসিক আগত বনাম সমাধানকৃত টিকিট
          </span>
          <div className="flex items-center gap-3 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <span className="size-2 rounded-full bg-purple-300" /> মোট টিকিট
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="size-2 rounded-full bg-[#10B981]" /> সমাধানকৃত
            </span>
          </div>
        </div>

        <div className="grid grid-cols-6 gap-2 sm:gap-3 items-end h-28 pt-2">
          {monthlyTrend.map((m) => {
            const total = Number(m.total) || 0;
            const resolved = Number(m.resolved) || 0;
            const totalHeightPct =
              total > 0
                ? Math.max(14, Math.round((total / maxMonthTotal) * 100))
                : 6;
            const resolvedSharePct =
              total > 0 ? Math.round((resolved / total) * 100) : 0;

            return (
              <div
                key={m.key}
                className="flex flex-col items-center gap-1.5 h-full justify-end"
              >
                <span className="text-[10px] font-medium text-slate-500">
                  {toBanglaDigits(total)}
                </span>
                <div className="w-full max-w-[32px] flex-1 flex items-end">
                  <div
                    style={{ height: `${totalHeightPct}%` }}
                    title={`${m.label}: মোট ${toBanglaDigits(total)} টি, সমাধানকৃত ${toBanglaDigits(resolved)} টি`}
                    className={`w-full rounded-t-lg overflow-hidden flex items-end ${
                      total > 0 ? "bg-purple-200/80" : "bg-slate-200/80"
                    }`}
                  >
                    {resolved > 0 && (
                      <div
                        style={{ height: `${resolvedSharePct}%` }}
                        className="w-full bg-gradient-to-t from-emerald-600 to-emerald-400"
                      />
                    )}
                  </div>
                </div>
                <span className="text-[11px] font-medium text-slate-600">
                  {m.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Urgent Ticket Queue */}
      {urgentTickets.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/40 p-6 sm:p-8 text-center space-y-2">
          <CheckCircle2 className="size-9 text-emerald-600 mx-auto" />
          <p className="text-sm font-semibold text-slate-800">
            কোনো খোলা টিকিট বাকি নেই!
          </p>
          <p className="text-xs text-slate-500">
            গ্রাহকদের সকল সাপোর্ট টিকিট বর্তমানে সমাধান করা হয়েছে।
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {urgentTickets.map((t) => {
            const pBadge = PRIORITY_BADGES[t.priority] || PRIORITY_BADGES.Medium;
            const statusClass =
              STATUS_BADGES[t.status] || "bg-slate-100 text-slate-700";

            return (
              <div
                key={t._id}
                className={`p-3.5 rounded-2xl border transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  t.isSlaBreached || t.priority === "VIP"
                    ? "border-rose-200/80 bg-rose-50/30 hover:bg-rose-50/55"
                    : "border-slate-200/80 bg-white hover:border-purple-200 hover:bg-purple-50/20"
                }`}
              >
                <div className="min-w-0 space-y-1 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    {t.ticketId && (
                      <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700 font-mono font-semibold">
                        #{t.ticketId}
                      </span>
                    )}
                    <span
                      className={`px-2 py-0.5 rounded-full border ${pBadge.className}`}
                    >
                      {pBadge.label}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full border ${statusClass}`}>
                      {STATUS_LABELS[t.status] || t.status}
                    </span>
                    {t.isSlaBreached && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-100 text-orange-800 border border-orange-200">
                        <AlertCircle className="size-3" />
                        SLA অতিক্রান্ত
                      </span>
                    )}
                  </div>

                  <p className="text-xs sm:text-[13px] font-medium text-slate-800 truncate">
                    {t.subject}
                  </p>

                  <p className="text-[11px] text-slate-500 flex flex-wrap items-center gap-x-2">
                    <span className="text-slate-700">{t.requesterName}</span>
                    <span>•</span>
                    <span>{CATEGORY_LABELS[t.category] || t.category}</span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock3 className="size-3" />
                      {t.waitingHours > 0
                        ? `${toBanglaDigits(t.waitingHours)} ঘণ্টা আগে`
                        : formatShortBanglaDate(t.lastRepliedAt)}
                    </span>
                    {!t.assignedName && (
                      <span className="text-rose-600 font-medium">
                        • আন-অ্যাসাইনড
                      </span>
                    )}
                  </p>
                </div>

                <Link
                  to={`/dashboard/support-management?ticketId=${t._id}`}
                  className="px-3.5 py-2 rounded-xl bg-[#900EB0] hover:bg-[#720A7B] text-white text-xs font-medium inline-flex items-center gap-1 shadow-sm transition shrink-0 self-start sm:self-center"
                >
                  <span>উত্তর দিন</span>
                  <ArrowUpRight className="size-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
