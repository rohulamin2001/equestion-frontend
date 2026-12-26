import {
  ArrowUpRight,
  CalendarDays,
  CalendarRange,
  CheckCircle2,
  Clock3,
  Layers,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { toBanglaDigits } from "../../hook/useCreatorDashboard";

const RANGE_OPTIONS = [
  { value: 7, label: "৭ দিন" },
  { value: 15, label: "১৫ দিন" },
  { value: 30, label: "৩০ দিন" },
];

const EMPTY_SUMMARY = { total: 0, approved: 0, pending: 0, rejected: 0 };

/**
 * Interactive daily & period question submission trend card for Question Creators.
 * Shows Today, 7-day, 15-day, and 30-day totals alongside a stacked bar chart
 * and selected-day breakdown (Asia/Dhaka UTC+6).
 */
export default function CreatorDailySubmissionsCard({ data = {} }) {
  const rawDays = data?.days;
  const allDays = useMemo(
    () => (Array.isArray(rawDays) ? rawDays : []),
    [rawDays],
  );
  const summary = data?.summary || {};
  const todayStats = summary.today || EMPTY_SUMMARY;
  const last7Stats = summary.last7Days || EMPTY_SUMMARY;
  const last15Stats = summary.last15Days || EMPTY_SUMMARY;
  const last30Stats = summary.last30Days || EMPTY_SUMMARY;

  const [rangeDays, setRangeDays] = useState(7);
  const [metricMode, setMetricMode] = useState("all"); // 'all' | 'pending'
  const [selectedKey, setSelectedKey] = useState(null);

  const visibleDays = useMemo(() => {
    if (allDays.length <= rangeDays) return allDays;
    return allDays.slice(allDays.length - rangeDays);
  }, [allDays, rangeDays]);

  const defaultDay =
    visibleDays[visibleDays.length - 1] || allDays[allDays.length - 1] || null;
  const activeDay =
    visibleDays.find((d) => d.key === selectedKey) || defaultDay;

  const maxBarValue = useMemo(() => {
    const values = visibleDays.map((d) =>
      metricMode === "pending" ? Number(d.pending) || 0 : Number(d.total) || 0,
    );
    return Math.max(1, ...values);
  }, [visibleDays, metricMode]);

  const rangeTotals = useMemo(
    () =>
      visibleDays.reduce(
        (acc, d) => {
          acc.total += Number(d.total) || 0;
          acc.approved += Number(d.approved) || 0;
          acc.pending += Number(d.pending) || 0;
          acc.rejected += Number(d.rejected) || 0;
          return acc;
        },
        { total: 0, approved: 0, pending: 0, rejected: 0 },
      ),
    [visibleDays],
  );

  const todayBucket = allDays[allDays.length - 1] || null;

  const periodChips = [
    {
      id: "today",
      label: "আজকে",
      stats: todayStats,
      icon: Clock3,
      boxClass: "bg-purple-50/75 border-purple-200/80 text-[#720A7B]",
      valClass: "text-[#720A7B]",
      active: Boolean(activeDay?.isToday),
      onClick: () => {
        if (todayBucket?.key) setSelectedKey(todayBucket.key);
      },
    },
    {
      id: "7d",
      label: "গত ৭ দিন",
      stats: last7Stats,
      icon: CalendarDays,
      boxClass: "bg-emerald-50/75 border-emerald-200/80 text-emerald-800",
      valClass: "text-emerald-700",
      active: rangeDays === 7 && !activeDay?.isToday,
      onClick: () => setRangeDays(7),
    },
    {
      id: "15d",
      label: "গত ১৫ দিন",
      stats: last15Stats,
      icon: CalendarRange,
      boxClass: "bg-amber-50/80 border-amber-200/80 text-amber-800",
      valClass: "text-amber-700",
      active: rangeDays === 15,
      onClick: () => setRangeDays(15),
    },
    {
      id: "30d",
      label: "গত ৩০ দিন (১ মাস)",
      stats: last30Stats,
      icon: Layers,
      boxClass: "bg-indigo-50/80 border-indigo-200/80 text-indigo-800",
      valClass: "text-indigo-700",
      active: rangeDays === 30,
      onClick: () => setRangeDays(30),
    },
  ];

  return (
    <section className="bg-white/85 backdrop-blur-md border border-slate-200/80 rounded-3xl p-5 sm:p-6 shadow-sm space-y-5 font-bengali">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="size-9 shrink-0 rounded-xl bg-purple-50 text-[#720A7B] border border-purple-200/70 flex items-center justify-center">
            <CalendarDays className="size-4" />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base lg:text-lg font-semibold text-slate-800 truncate">
              দৈনিক ও পিরিয়ডভিত্তিক প্রশ্ন সাবমিশন
            </h2>
            <p className="text-xs sm:text-sm font-normal text-slate-500">
              বাংলাদেশ সময় (UTC+6) অনুযায়ী আপনার প্রতিদিনের তৈরি ও জমাকৃত প্রশ্নের হিসাব
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:flex sm:flex-wrap sm:items-center gap-2 w-full lg:w-auto shrink-0">
          {/* Metric Mode Toggle */}
          <div className="grid grid-cols-2 sm:inline-flex w-full sm:w-auto rounded-xl border border-slate-200/80 bg-slate-50 p-0.5">
            <button
              type="button"
              onClick={() => setMetricMode("all")}
              className={`px-2.5 sm:px-3 py-1.5 sm:py-1 rounded-lg text-xs lg:text-[13px] font-normal text-center whitespace-nowrap transition cursor-pointer ${
                metricMode === "all"
                  ? "bg-[#720A7B] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              সকল প্রশ্ন
            </button>
            <button
              type="button"
              onClick={() => setMetricMode("pending")}
              className={`px-2.5 sm:px-3 py-1.5 sm:py-1 rounded-lg text-xs lg:text-[13px] font-normal text-center whitespace-nowrap transition cursor-pointer ${
                metricMode === "pending"
                  ? "bg-amber-500 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              শুধু অপেক্ষমাণ
            </button>
          </div>

          {/* Range Switcher */}
          <div className="grid grid-cols-3 sm:inline-flex w-full sm:w-auto rounded-xl border border-slate-200/80 bg-slate-50 p-0.5">
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setRangeDays(opt.value)}
                className={`px-2.5 sm:px-3 py-1.5 sm:py-1 rounded-lg text-xs lg:text-[13px] font-normal text-center whitespace-nowrap transition cursor-pointer ${
                  rangeDays === opt.value
                    ? "bg-white text-[#720A7B] shadow-xs border border-purple-200/70"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 4 Period Summary Chips (Today / 7d / 15d / 30d) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {periodChips.map((chip) => {
          const IconComp = chip.icon;
          const total = Number(chip.stats?.total) || 0;
          const approved = Number(chip.stats?.approved) || 0;
          const pending = Number(chip.stats?.pending) || 0;
          return (
            <button
              key={chip.id}
              type="button"
              onClick={chip.onClick}
              className={`text-left rounded-2xl border p-3.5 transition cursor-pointer flex items-start justify-between gap-2 ${
                chip.boxClass
              } ${
                chip.active
                  ? "ring-2 ring-[#900EB0]/25 shadow-xs"
                  : "hover:shadow-xs"
              }`}
            >
              <div className="min-w-0 space-y-0.5">
                <p className="text-xs lg:text-sm font-normal opacity-90 truncate">
                  {chip.label}
                </p>
                <p
                  className={`text-xl sm:text-2xl lg:text-[26px] font-semibold leading-tight ${chip.valClass}`}
                >
                  {toBanglaDigits(total)}{" "}
                  <span className="text-xs lg:text-sm font-normal opacity-80">টি</span>
                </p>
                <p className="text-[11px] lg:text-xs font-normal opacity-80 truncate">
                  {toBanglaDigits(approved)} অনুমোদিত •{" "}
                  {toBanglaDigits(pending)} পেন্ডিং
                </p>
              </div>
              <IconComp className="size-4.5 shrink-0 opacity-75 mt-0.5" />
            </button>
          );
        })}
      </div>

      {/* Interactive Stacked Bar Chart */}
      <div className="rounded-2xl border border-slate-200/75 bg-slate-50/70 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs lg:text-sm">
          <div className="flex flex-wrap items-center gap-2 text-slate-700 font-normal">
            <span>
              গত {toBanglaDigits(rangeDays)} দিনে:{" "}
              <span className="font-semibold text-slate-900">
                {toBanglaDigits(
                  metricMode === "pending"
                    ? rangeTotals.pending
                    : rangeTotals.total,
                )}{" "}
                টি
              </span>
            </span>
            {metricMode === "all" && (
              <span className="text-[11px] lg:text-xs font-normal text-slate-500">
                ({toBanglaDigits(rangeTotals.approved)} অনুমোদিত •{" "}
                {toBanglaDigits(rangeTotals.pending)} পেন্ডিং •{" "}
                {toBanglaDigits(rangeTotals.rejected)} বাতিল)
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px] lg:text-xs font-normal text-slate-500">
            {metricMode === "all" ? (
              <>
                <span className="inline-flex items-center gap-1">
                  <span className="size-2 rounded-full bg-emerald-500" />
                  অনুমোদিত
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="size-2 rounded-full bg-amber-400" />
                  অপেক্ষমাণ
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="size-2 rounded-full bg-rose-400" />
                  বাতিল
                </span>
              </>
            ) : (
              <span className="inline-flex items-center gap-1">
                <span className="size-2 rounded-full bg-amber-500" />
                অপেক্ষমাণ প্রশ্ন
              </span>
            )}
          </div>
        </div>

        {visibleDays.length === 0 ? (
          <p className="py-8 text-center text-xs font-normal text-slate-400">
            কোনো দৈনিক সাবমিশন তথ্য পাওয়া যায়নি।
          </p>
        ) : (
          <div className="overflow-x-auto px-1 py-1">
            <div
              className={`grid items-end h-40 pt-3 gap-1.5 sm:gap-2 ${
                rangeDays <= 7
                  ? "min-w-full"
                  : rangeDays <= 15
                    ? "min-w-[640px]"
                    : "min-w-[920px]"
              }`}
              style={{
                gridTemplateColumns: `repeat(${visibleDays.length}, minmax(0, 1fr))`,
              }}
            >
              {visibleDays.map((day) => {
                const total = Number(day.total) || 0;
                const approved = Number(day.approved) || 0;
                const pending = Number(day.pending) || 0;
                const rejected = Number(day.rejected) || 0;
                const displayVal = metricMode === "pending" ? pending : total;
                const barHeightPct =
                  displayVal > 0
                    ? Math.max(12, Math.round((displayVal / maxBarValue) * 100))
                    : 4;
                const isSelected = activeDay?.key === day.key;

                const approvedPct =
                  total > 0 ? (approved / total) * 100 : 0;
                const pendingPct =
                  total > 0 ? (pending / total) * 100 : 0;
                const rejectedPct =
                  total > 0 ? (rejected / total) * 100 : 0;

                return (
                  <button
                    key={day.key}
                    type="button"
                    onClick={() => setSelectedKey(day.key)}
                    title={`${day.label}${day.isToday ? " (আজ)" : ""}: মোট ${toBanglaDigits(total)} টি • অনুমোদিত ${toBanglaDigits(approved)} • পেন্ডিং ${toBanglaDigits(pending)} • বাতিল ${toBanglaDigits(rejected)}`}
                    className={`flex flex-col items-center justify-end gap-1 h-full rounded-xl px-1 py-1.5 border transition cursor-pointer ${
                      isSelected
                        ? "bg-purple-50/90 border-[#900EB0]/40"
                        : "border-transparent hover:bg-white/80"
                    }`}
                  >
                    <span
                      className={`text-[10px] lg:text-xs leading-none font-normal ${
                        isSelected ? "text-[#720A7B]" : "text-slate-500"
                      }`}
                    >
                      {toBanglaDigits(displayVal)}
                    </span>

                    <div className="w-full max-w-[34px] flex-1 flex items-end justify-center">
                      <div
                        style={{ height: `${barHeightPct}%` }}
                        className={`w-full rounded-t-md overflow-hidden flex flex-col justify-end transition-all ${
                          displayVal === 0 ? "bg-slate-200/80" : "bg-transparent"
                        }`}
                      >
                        {displayVal > 0 && metricMode === "pending" && (
                          <div className="h-full w-full bg-amber-500" />
                        )}
                        {displayVal > 0 && metricMode === "all" && (
                          <>
                            {rejected > 0 && (
                              <div
                                style={{ height: `${rejectedPct}%` }}
                                className="w-full bg-rose-400"
                              />
                            )}
                            {pending > 0 && (
                              <div
                                style={{ height: `${pendingPct}%` }}
                                className="w-full bg-amber-400"
                              />
                            )}
                            {approved > 0 && (
                              <div
                                style={{ height: `${approvedPct}%` }}
                                className="w-full bg-emerald-500"
                              />
                            )}
                          </>
                        )}
                      </div>
                    </div>

                    <span
                      className={`text-[10px] sm:text-[11px] lg:text-xs leading-tight whitespace-nowrap font-normal ${
                        isSelected ? "text-[#720A7B]" : "text-slate-600"
                      }`}
                    >
                      {day.isToday
                        ? "আজ"
                        : rangeDays === 30
                          ? day.shortDay
                          : day.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Selected Day Detail Strip */}
      {activeDay && (
        <div className="rounded-2xl border border-slate-200/75 bg-white/80 px-3.5 sm:px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 text-xs lg:text-sm font-normal">
            <div className="flex items-center justify-between sm:justify-start gap-2">
              <span className="inline-flex items-center gap-1.5 text-slate-700">
                <CheckCircle2 className="size-3.5 lg:size-4 text-[#900EB0] shrink-0" />
                <span>
                  {activeDay.label}
                  {activeDay.isToday ? " (আজ)" : ""}:
                </span>
              </span>
              <Link
                to="/dashboard/my-questions"
                className="inline-flex sm:hidden items-center gap-1 text-xs font-normal text-[#720A7B] hover:text-[#900EB0] hover:underline shrink-0 whitespace-nowrap"
              >
                <span>আমার প্রশ্ন দেখুন</span>
                <ArrowUpRight className="size-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="px-2.5 py-1 sm:py-0.5 rounded-full bg-purple-50 text-[#720A7B] border border-purple-200/70 text-center whitespace-nowrap">
                মোট {toBanglaDigits(activeDay.total)} টি
              </span>
              <span className="px-2.5 py-1 sm:py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70 text-center whitespace-nowrap">
                অনুমোদিত {toBanglaDigits(activeDay.approved)}
              </span>
              <span className="px-2.5 py-1 sm:py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200/70 text-center whitespace-nowrap">
                অপেক্ষমাণ {toBanglaDigits(activeDay.pending)}
              </span>
              <span className="px-2.5 py-1 sm:py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200/70 text-center whitespace-nowrap">
                বাতিল {toBanglaDigits(activeDay.rejected)}
              </span>
            </div>
          </div>

          <Link
            to="/dashboard/my-questions"
            className="hidden sm:inline-flex items-center gap-1 text-xs lg:text-sm font-normal text-[#720A7B] hover:text-[#900EB0] hover:underline shrink-0 whitespace-nowrap"
          >
            <span>আমার প্রশ্ন দেখুন</span>
            <ArrowUpRight className="size-3.5 lg:size-4" />
          </Link>
        </div>
      )}
    </section>
  );
}
