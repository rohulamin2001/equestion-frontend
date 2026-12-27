import {
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Layers,
  Table2,
  Users,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { toBanglaDigits } from "../../hook/useAdminDashboard";

const RANGE_OPTIONS = [
  { value: 7, label: "৭ দিন" },
  { value: 15, label: "১৫ দিন" },
  { value: 30, label: "৩০ দিন" },
  { value: 180, label: "৬ মাস" },
];

/**
 * Interactive daily question submission trend (total vs pending/approved/rejected)
 * with selectable-day creator breakdown and a 7-day creator matrix view.
 */
export default function DailyQuestionSubmissionsCard({ data = {} }) {
  const rawDays = data?.days;
  const allDays = useMemo(
    () => (Array.isArray(rawDays) ? rawDays : []),
    [rawDays],
  );
  const rawMonths6 = data?.months6;
  const months6 = useMemo(
    () => (Array.isArray(rawMonths6) ? rawMonths6 : []),
    [rawMonths6],
  );
  const [rangeDays, setRangeDays] = useState(7);
  const [metricMode, setMetricMode] = useState("all"); // 'all' | 'pending'
  const [creatorView, setCreatorView] = useState("day"); // 'day' | 'matrix'
  const [selectedKey, setSelectedKey] = useState(null);

  const isSixMonths = rangeDays === 180;
  const today = data?.today || {
    total: 0,
    approved: 0,
    pending: 0,
    rejected: 0,
    activeCreators: 0,
  };

  const visibleDays = useMemo(() => {
    if (isSixMonths) return months6;
    if (allDays.length <= rangeDays) return allDays;
    return allDays.slice(allDays.length - rangeDays);
  }, [allDays, months6, isSixMonths, rangeDays]);

  const last7Days = useMemo(() => {
    if (allDays.length <= 7) return allDays;
    return allDays.slice(allDays.length - 7);
  }, [allDays]);

  const defaultDay =
    visibleDays[visibleDays.length - 1] || allDays[allDays.length - 1] || null;
  const activeDay = isSixMonths
    ? allDays[allDays.length - 1] || null
    : visibleDays.find((d) => d.key === selectedKey) || defaultDay;

  const maxBarValue = useMemo(() => {
    const values = visibleDays.map((d) =>
      metricMode === "pending" ? Number(d.pending) || 0 : Number(d.total) || 0,
    );
    return Math.max(1, ...values);
  }, [visibleDays, metricMode]);

  const rangeTotals = useMemo(() => {
    return visibleDays.reduce(
      (acc, d) => {
        acc.total += Number(d.total) || 0;
        acc.approved += Number(d.approved) || 0;
        acc.pending += Number(d.pending) || 0;
        acc.rejected += Number(d.rejected) || 0;
        return acc;
      },
      { total: 0, approved: 0, pending: 0, rejected: 0 },
    );
  }, [visibleDays]);

  // Creator × last 7 days matrix
  const creatorMatrix = useMemo(() => {
    const map = new Map();
    for (const day of last7Days) {
      for (const c of day.creators || []) {
        if (!map.has(c.creatorId)) {
          map.set(c.creatorId, {
            creatorId: c.creatorId,
            fullName: c.fullName,
            role: c.role,
            total: 0,
            pending: 0,
            approved: 0,
            byDay: {},
          });
        }
        const row = map.get(c.creatorId);
        row.total += Number(c.total) || 0;
        row.pending += Number(c.pending) || 0;
        row.approved += Number(c.approved) || 0;
        row.byDay[day.key] = {
          total: Number(c.total) || 0,
          pending: Number(c.pending) || 0,
          approved: Number(c.approved) || 0,
        };
      }
    }
    return Array.from(map.values()).sort(
      (a, b) => b.total - a.total || b.pending - a.pending,
    );
  }, [last7Days]);

  const summaryChips = [
    {
      label: "আজ মোট জমা",
      value: today.total,
      unit: "টি",
      icon: Layers,
      boxClass: "bg-purple-50/75 border-purple-200/80 text-[#720A7B]",
      valClass: "text-[#720A7B]",
    },
    {
      label: "আজ অপেক্ষমাণ",
      value: today.pending,
      unit: "টি",
      icon: Clock3,
      boxClass: "bg-amber-50/80 border-amber-200/80 text-amber-800",
      valClass: "text-amber-700",
    },
    {
      label: "আজ অনুমোদিত",
      value: today.approved,
      unit: "টি",
      icon: CheckCircle2,
      boxClass: "bg-emerald-50/80 border-emerald-200/80 text-emerald-800",
      valClass: "text-emerald-700",
    },
    {
      label: "আজ সক্রিয় ক্রিয়েটর",
      value: today.activeCreators,
      unit: "জন",
      icon: Users,
      boxClass: "bg-indigo-50/80 border-indigo-200/80 text-indigo-800",
      valClass: "text-indigo-700",
    },
  ];

  const activeDayCreators = activeDay?.creators || [];

  return (
    <section className="bg-white/85 backdrop-blur-md border border-slate-200/80 rounded-3xl p-4 sm:p-6 shadow-sm space-y-5 font-bengali">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="size-9 shrink-0 rounded-xl bg-amber-50 text-amber-600 border border-amber-200/70 flex items-center justify-center">
            <CalendarDays className="size-4" />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base lg:text-lg font-semibold text-slate-800 truncate">
              দৈনিক প্রশ্ন সাবমিশন ও ক্রিয়েটর কার্যক্রম
            </h2>
            <p className="text-xs sm:text-sm font-normal text-slate-500">
              বাংলাদেশ সময় (UTC+6) অনুযায়ী প্রতিদিনের মোট জমা ও অপেক্ষমাণ প্রশ্নের হিসাব
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:flex sm:flex-wrap sm:items-center gap-2 w-full lg:w-auto shrink-0">
          {/* Metric Mode Toggle */}
          <div className="grid grid-cols-2 sm:inline-flex w-full sm:w-auto rounded-xl border border-slate-200/80 bg-slate-50 p-0.5">
            <button
              type="button"
              onClick={() => setMetricMode("all")}
              className={`px-2.5 sm:px-3 py-1.5 sm:py-1 rounded-lg text-[11px] sm:text-xs lg:text-[13px] font-medium text-center whitespace-nowrap transition cursor-pointer ${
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
              className={`px-2.5 sm:px-3 py-1.5 sm:py-1 rounded-lg text-[11px] sm:text-xs lg:text-[13px] font-medium text-center whitespace-nowrap transition cursor-pointer ${
                metricMode === "pending"
                  ? "bg-amber-500 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              শুধু অপেক্ষমাণ
            </button>
          </div>

          {/* Range Switcher */}
          <div className="grid grid-cols-4 sm:inline-flex w-full sm:w-auto rounded-xl border border-slate-200/80 bg-slate-50 p-0.5">
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setRangeDays(opt.value)}
                className={`px-2 sm:px-2.5 py-1.5 sm:py-1 rounded-lg text-[11px] sm:text-xs lg:text-[13px] font-medium text-center whitespace-nowrap transition cursor-pointer ${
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

      {/* Today Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        {summaryChips.map((chip) => {
          const IconComp = chip.icon;
          return (
            <div
              key={chip.label}
              className={`rounded-2xl border p-3 sm:p-3.5 flex items-center justify-between gap-2 ${chip.boxClass}`}
            >
              <div className="min-w-0">
                <p className="text-[11px] lg:text-xs font-medium opacity-85 truncate">
                  {chip.label}
                </p>
                <p className={`text-xl sm:text-2xl lg:text-[26px] font-semibold mt-0.5 ${chip.valClass}`}>
                  {toBanglaDigits(chip.value)}{" "}
                  <span className="text-xs lg:text-sm font-normal opacity-80">
                    {chip.unit}
                  </span>
                </p>
              </div>
              <IconComp className="size-4.5 sm:size-5 shrink-0 opacity-75" />
            </div>
          );
        })}
      </div>

      {/* Interactive Stacked Bar Chart */}
      <div className="rounded-2xl border border-slate-200/75 bg-slate-50/70 p-3.5 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs lg:text-sm">
          <div className="flex flex-wrap items-center gap-2 text-slate-700 font-medium">
            <span>
              {isSixMonths
                ? "গত ৬ মাসে"
                : `গত ${toBanglaDigits(rangeDays)} দিনে`}
              :{" "}
              <strong className="text-slate-900">
                {toBanglaDigits(
                  metricMode === "pending"
                    ? rangeTotals.pending
                    : rangeTotals.total,
                )}{" "}
                টি
              </strong>
            </span>
            {metricMode === "all" && (
              <span className="text-[11px] lg:text-xs font-normal text-slate-500">
                ({toBanglaDigits(rangeTotals.approved)} অনুমোদিত •{" "}
                {toBanglaDigits(rangeTotals.pending)} পেন্ডিং •{" "}
                {toBanglaDigits(rangeTotals.rejected)} বাতিল)
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px] lg:text-xs text-slate-500">
            {metricMode === "all" && (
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
            )}
            {metricMode === "pending" && (
              <span className="inline-flex items-center gap-1">
                <span className="size-2 rounded-full bg-amber-500" />
                অপেক্ষমাণ প্রশ্ন
              </span>
            )}
          </div>
        </div>

        {visibleDays.length === 0 ? (
          <p className="py-8 text-center text-xs text-slate-400">
            কোনো দৈনিক সাবমিশন তথ্য পাওয়া যায়নি।
          </p>
        ) : (
          <div className="overflow-x-auto px-1 py-1">
            <div
              className={`grid items-end h-40 pt-3 gap-1.5 sm:gap-2 ${
                rangeDays <= 7
                  ? "min-w-full"
                  : rangeDays <= 14
                    ? "min-w-[600px]"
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
                    onClick={() => {
                      if (!isSixMonths) {
                        setSelectedKey(day.key);
                        setCreatorView("day");
                      }
                    }}
                    title={`${day.label}${!isSixMonths && day.isToday ? " (আজ)" : ""}: মোট ${toBanglaDigits(total)} টি • অনুমোদিত ${toBanglaDigits(approved)} • পেন্ডিং ${toBanglaDigits(pending)} • বাতিল ${toBanglaDigits(rejected)}`}
                    className={`flex flex-col items-center justify-end gap-1 h-full rounded-xl px-1 py-1.5 border transition ${
                      isSixMonths ? "cursor-default" : "cursor-pointer"
                    } ${
                      !isSixMonths && isSelected
                        ? "bg-purple-50/90 border-[#900EB0]/40"
                        : "border-transparent hover:bg-white/80"
                    }`}
                  >
                    <span
                      className={`text-[10px] lg:text-xs leading-none font-medium ${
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
                      className={`text-[10px] sm:text-[11px] lg:text-xs leading-tight whitespace-nowrap ${
                        !isSixMonths && isSelected
                          ? "font-semibold text-[#720A7B]"
                          : "font-normal text-slate-600"
                      }`}
                    >
                      {isSixMonths
                        ? day.label
                        : day.isToday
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

      {/* Creator Breakdown Section */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center justify-between sm:justify-start gap-2 min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <Users className="size-4 text-[#900EB0] shrink-0" />
              <h3 className="text-xs sm:text-sm lg:text-base font-semibold text-slate-800 truncate">
                {creatorView === "day"
                  ? `ক্রিয়েটরভিত্তিক জমা: ${activeDay?.label || ""}${activeDay?.isToday ? " (আজ)" : ""}`
                  : "গত ৭ দিনের ক্রিয়েটর × তারিখ টেবিল"}
              </h3>
            </div>
            <Link
              to="/dashboard/question-approval"
              className="inline-flex sm:hidden items-center gap-0.5 text-xs font-medium text-[#720A7B] hover:text-[#900EB0] hover:underline shrink-0 whitespace-nowrap"
            >
              রিভিউ কিউ <ArrowUpRight className="size-3.5" />
            </Link>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="grid grid-cols-2 sm:inline-flex w-full sm:w-auto rounded-xl border border-slate-200/80 bg-slate-50 p-0.5">
              <button
                type="button"
                onClick={() => setCreatorView("day")}
                className={`px-2.5 sm:px-3 py-1.5 sm:py-1 rounded-lg text-[11px] lg:text-xs font-medium text-center whitespace-nowrap transition cursor-pointer ${
                  creatorView === "day"
                    ? "bg-white text-[#720A7B] shadow-xs border border-purple-200/70"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                দিনের তালিকা
              </button>
              <button
                type="button"
                onClick={() => setCreatorView("matrix")}
                className={`inline-flex items-center justify-center gap-1 px-2.5 sm:px-3 py-1.5 sm:py-1 rounded-lg text-[11px] lg:text-xs font-medium whitespace-nowrap transition cursor-pointer ${
                  creatorView === "matrix"
                    ? "bg-white text-[#720A7B] shadow-xs border border-purple-200/70"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Table2 className="size-3 lg:size-3.5" />
                ৭ দিনের টেবিল
              </button>
            </div>

            <Link
              to="/dashboard/question-approval"
              className="hidden sm:inline-flex items-center gap-0.5 text-xs lg:text-sm font-medium text-[#720A7B] hover:text-[#900EB0] hover:underline shrink-0 whitespace-nowrap"
            >
              রিভিউ কিউ <ArrowUpRight className="size-3.5 lg:size-4" />
            </Link>
          </div>
        </div>

        {creatorView === "day" ? (
          activeDayCreators.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-6 text-center text-xs lg:text-sm text-slate-500">
              এই দিনে ({activeDay?.label || "নির্বাচিত"}) কোনো প্রশ্ন সাবমিট হয়নি। অন্য দিনের বারে ক্লিক করে দেখতে পারেন।
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-200/75">
              <table className="w-full text-left border-collapse text-xs lg:text-sm">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 border-b border-slate-200/75">
                    <th className="py-2.5 px-3 font-medium">ক্রিয়েটর</th>
                    <th className="py-2.5 px-3 font-medium hidden sm:table-cell">
                      রোল
                    </th>
                    <th className="py-2.5 px-3 font-medium text-right">
                      মোট জমা
                    </th>
                    <th className="py-2.5 px-3 font-medium text-right">
                      অনুমোদিত
                    </th>
                    <th className="py-2.5 px-3 font-medium text-right">
                      অপেক্ষমাণ
                    </th>
                    <th className="py-2.5 px-3 font-medium text-right hidden sm:table-cell">
                      বাতিল
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {activeDayCreators.map((creator) => (
                    <tr
                      key={creator.creatorId}
                      className="hover:bg-purple-50/25 transition"
                    >
                      <td className="py-2.5 px-3">
                        <p className="font-medium text-slate-800">
                          {creator.fullName}
                        </p>
                        <p className="text-[10px] text-slate-500 sm:hidden">
                          {creator.role}
                        </p>
                      </td>
                      <td className="py-2.5 px-3 hidden sm:table-cell">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-[10px] lg:text-xs border ${
                            creator.role === "Question Creator"
                              ? "bg-purple-50 text-[#720A7B] border-purple-200/80"
                              : "bg-slate-50 text-slate-600 border-slate-200"
                          }`}
                        >
                          {creator.role}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-semibold text-slate-800 whitespace-nowrap">
                        {toBanglaDigits(creator.total)} টি
                      </td>
                      <td className="py-2.5 px-3 text-right text-emerald-700 font-medium">
                        {toBanglaDigits(creator.approved)}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <span
                          className={`inline-flex items-center justify-end px-2 py-0.5 rounded-full text-[11px] lg:text-xs font-medium ${
                            creator.pending > 0
                              ? "bg-amber-50 text-amber-800 border border-amber-200/80"
                              : "text-slate-400"
                          }`}
                        >
                          {toBanglaDigits(creator.pending)}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right text-rose-600 hidden sm:table-cell">
                        {toBanglaDigits(creator.rejected)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : creatorMatrix.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-6 text-center text-xs lg:text-sm text-slate-500">
            গত ৭ দিনে কোনো প্রশ্ন সাবমিট হয়নি।
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-200/75">
            <table className="w-full min-w-[660px] text-left border-collapse text-xs lg:text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-500 border-b border-slate-200/75">
                  <th className="py-2.5 px-3 font-medium">ক্রিয়েটর</th>
                  {last7Days.map((day) => (
                    <th
                      key={day.key}
                      className={`py-2.5 px-2 font-medium text-center whitespace-nowrap ${
                        day.isToday ? "text-[#720A7B] bg-purple-50/60" : ""
                      }`}
                    >
                      {day.isToday ? "আজ" : day.label}
                    </th>
                  ))}
                  <th className="py-2.5 px-3 font-medium text-right">
                    মোট (পেন্ডিং)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {creatorMatrix.map((row) => (
                  <tr
                    key={row.creatorId}
                    className="hover:bg-purple-50/20 transition"
                  >
                    <td className="py-2.5 px-3">
                      <p className="font-medium text-slate-800 whitespace-nowrap">
                        {row.fullName}
                      </p>
                      <p className="text-[10px] text-slate-500">{row.role}</p>
                    </td>
                    {last7Days.map((day) => {
                      const cell = row.byDay[day.key];
                      const val =
                        metricMode === "pending"
                          ? cell?.pending || 0
                          : cell?.total || 0;
                      const cellPending = cell?.pending || 0;
                      return (
                        <td
                          key={day.key}
                          className={`py-2.5 px-2 text-center ${
                            day.isToday ? "bg-purple-50/35" : ""
                          }`}
                        >
                          {val > 0 ? (
                            <span
                              title={`মোট ${toBanglaDigits(cell.total)} • অনুমোদিত ${toBanglaDigits(cell.approved)} • পেন্ডিং ${toBanglaDigits(cellPending)}`}
                              className={`inline-flex items-center justify-center min-w-[28px] px-1.5 py-0.5 rounded-lg text-[11px] font-medium ${
                                cellPending > 0
                                  ? "bg-amber-50 text-amber-800 border border-amber-200/80"
                                  : "bg-emerald-50 text-emerald-700 border border-emerald-200/70"
                              }`}
                            >
                              {toBanglaDigits(val)}
                            </span>
                          ) : (
                            <span className="text-slate-300">০</span>
                          )}
                        </td>
                      );
                    })}
                    <td className="py-2.5 px-3 text-right whitespace-nowrap">
                      <span className="font-semibold text-slate-800">
                        {toBanglaDigits(row.total)}
                      </span>
                      {row.pending > 0 && (
                        <span className="ml-1 text-[10px] text-amber-700 font-medium">
                          ({toBanglaDigits(row.pending)})
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
