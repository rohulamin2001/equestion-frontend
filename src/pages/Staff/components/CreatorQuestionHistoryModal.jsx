import { ModalCancelButton } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import apiClient from "@/lib/apiClient";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, BarChart3, Calendar, Info, Loader2 } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_CUSTOM_DAYS = 366;

const RANGE_TABS = [
  { value: "7d", label: "৭ দিন" },
  { value: "15d", label: "১৫ দিন" },
  { value: "30d", label: "৩০ দিন" },
  { value: "6m", label: "৬ মাস" },
];

const CATEGORY_LABELS = {
  MCQ: "বহুনির্বাচনি (MCQ)",
  Creative: "সৃজনশীল (CQ)",
  Other: "অন্যান্য প্রশ্ন",
};

function toBn(val) {
  return Number(val || 0).toLocaleString("bn-BD");
}

function getTodayDhakaYmd() {
  const shifted = new Date(Date.now() + DHAKA_OFFSET_MS);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, "0");
  const d = String(shifted.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function shiftYmd(ymd, deltaDays) {
  const [y, m, d] = ymd.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d) + deltaDays * DAY_MS);
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`;
}

function formatBnDate(ymd) {
  if (!ymd || !/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return "";
  const [y, m, d] = ymd.split("-");
  const digits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  const conv = (s) => s.replace(/\d/g, (ch) => digits[Number(ch)] ?? ch);
  return `${conv(d)}/${conv(m)}/${conv(y)}`;
}

function validateCustomDates(startDate, endDate, todayYmd) {
  if (!startDate || !endDate) {
    return "শুরুর তারিখ এবং শেষ তারিখ—দুটিই নির্বাচন করুন।";
  }
  if (startDate > endDate) {
    return "শুরুর তারিখ শেষ তারিখের পরে হতে পারবে না।";
  }
  if (endDate > todayYmd) {
    return "ভবিষ্যতের তারিখ নির্বাচন করা যাবে না।";
  }
  const [sy, sm, sd] = startDate.split("-").map(Number);
  const [ey, em, ed] = endDate.split("-").map(Number);
  const dayCount =
    Math.round(
      (Date.UTC(ey, em - 1, ed) - Date.UTC(sy, sm - 1, sd)) / DAY_MS,
    ) + 1;
  if (dayCount > MAX_CUSTOM_DAYS) {
    return `সর্বোচ্চ ${toBn(MAX_CUSTOM_DAYS)} দিনের তারিখ সীমা নির্বাচন করা যাবে।`;
  }
  return "";
}

export default function CreatorQuestionHistoryModal({ member, open, onClose }) {
  const todayYmd = getTodayDhakaYmd();
  const [range, setRange] = useState("30d");
  const [customOpen, setCustomOpen] = useState(false);
  const [draftStart, setDraftStart] = useState(() => shiftYmd(todayYmd, -14));
  const [draftEnd, setDraftEnd] = useState(todayYmd);
  const [appliedCustom, setAppliedCustom] = useState({
    startDate: "",
    endDate: "",
  });
  const [customError, setCustomError] = useState("");
  const [activeBucketKey, setActiveBucketKey] = useState(null);

  const isCustomActive =
    range === "custom" &&
    Boolean(appliedCustom.startDate && appliedCustom.endDate);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: [
      "creatorQuestionHistory",
      member?._id,
      range,
      isCustomActive ? appliedCustom.startDate : "",
      isCustomActive ? appliedCustom.endDate : "",
    ],
    queryFn: async () => {
      const params = isCustomActive
        ? {
            startDate: appliedCustom.startDate,
            endDate: appliedCustom.endDate,
          }
        : { range };
      const res = await apiClient.get(
        `/users/staff/${member._id}/question-history`,
        { params },
      );
      return res.data;
    },
    enabled: Boolean(
      open &&
        member?._id &&
        (range !== "custom" ||
          (appliedCustom.startDate && appliedCustom.endDate)),
    ),
    staleTime: 20_000,
  });

  const handlePresetClick = (value) => {
    setRange(value);
    setCustomOpen(false);
    setCustomError("");
    setActiveBucketKey(null);
  };

  const handleToggleCustom = () => {
    if (!customOpen) {
      if (appliedCustom.startDate && appliedCustom.endDate) {
        setDraftStart(appliedCustom.startDate);
        setDraftEnd(appliedCustom.endDate);
      } else if (data?.startDate && data?.endDate) {
        setDraftStart(data.startDate);
        setDraftEnd(data.endDate);
      }
      setCustomError("");
    }
    setCustomOpen((prev) => !prev);
  };

  const handleApplyCustom = () => {
    const validationMsg = validateCustomDates(draftStart, draftEnd, todayYmd);
    if (validationMsg) {
      setCustomError(validationMsg);
      return;
    }
    setCustomError("");
    setAppliedCustom({ startDate: draftStart, endDate: draftEnd });
    setRange("custom");
    setActiveBucketKey(null);
  };

  const summary = data?.summary || {
    total: 0,
    approved: 0,
    pending: 0,
    rejected: 0,
  };
  const series = data?.series || [];
  const categoryBreakdown = data?.categoryBreakdown || [];
  const mode = data?.mode || (range === "6m" ? "monthly" : "daily");
  const maxBar = Math.max(1, ...series.map((s) => Number(s.total) || 0));

  const dateRangeLabel =
    data?.startDate && data?.endDate
      ? `${formatBnDate(data.startDate)} – ${formatBnDate(data.endDate)}`
      : "";

  const bankLink = (() => {
    if (!member?._id) return "/dashboard/bank";
    const params = new URLSearchParams();
    params.set("creatorId", member._id);
    if (data?.startDate && data?.endDate) {
      params.set("startDate", data.startDate);
      params.set("endDate", data.endDate);
    }
    return `/dashboard/bank?${params.toString()}`;
  })();

  const isDenseChart = series.length > 12;
  const labelStep =
    series.length <= 12
      ? 1
      : series.length <= 16
        ? 2
        : series.length <= 31
          ? 5
          : 7;

  const shouldShowTickLabel = (idx) => {
    if (labelStep === 1) return true;
    const lastIdx = series.length - 1;
    if (idx === 0 || idx === lastIdx) return true;
    if (idx % labelStep !== 0) return false;
    // Prevent penultimate tick from crowding the final edge label
    return lastIdx - idx >= Math.max(2, Math.floor(labelStep * 0.6));
  };

  const formatBucketDetailTitle = (bucket) => {
    if (!bucket) return "";
    if (mode === "daily" && /^\d{4}-\d{2}-\d{2}$/.test(bucket.key)) {
      return formatBnDate(bucket.key);
    }
    return bucket.label;
  };

  const activeBucket =
    series.find((b) => b.key === activeBucketKey) || null;

  return (
    <Dialog open={open} onOpenChange={(val) => !val && onClose?.()}>
      <DialogContent
        showCloseButton={false}
        className="max-w-3xl p-0 rounded-2xl overflow-hidden bg-white border border-slate-200 shadow-2xl"
      >
        <div className="px-6 py-4 border-b border-slate-200 bg-white flex flex-wrap items-start justify-between gap-3 font-bengali">
          <div className="flex items-start gap-3 min-w-0">
            <span className="size-9 rounded-xl bg-purple-50 text-primary border border-purple-200/70 flex items-center justify-center shrink-0">
              <BarChart3 className="size-4" />
            </span>
            <div className="min-w-0">
              <DialogTitle className="text-base sm:text-lg font-medium text-slate-900 truncate">
                {member?.fullName || "ক্রিয়েটর"} — প্রশ্ন তৈরির রিপোর্ট
              </DialogTitle>
              <DialogDescription className="text-xs sm:text-sm font-normal text-slate-500 mt-0.5">
                {member?.phoneNumber || ""} • সময়সীমা অনুযায়ী সাবমিশন ও অনুমোদনের
                ইতিহাস
              </DialogDescription>
            </div>
          </div>

          <div className="inline-flex flex-wrap items-center rounded-xl border border-slate-200 bg-slate-50 p-1 shrink-0 gap-0.5">
            {RANGE_TABS.map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => handlePresetClick(tab.value)}
                className={`px-3 py-1 rounded-lg text-xs font-normal cursor-pointer whitespace-nowrap ${
                  range === tab.value && !customOpen
                    ? "bg-white text-primary font-medium border border-purple-200/70"
                    : "text-slate-600"
                }`}
              >
                {tab.label}
              </button>
            ))}
            <button
              type="button"
              onClick={handleToggleCustom}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-normal cursor-pointer whitespace-nowrap ${
                range === "custom" || customOpen
                  ? "bg-white text-primary font-medium border border-purple-200/70"
                  : "text-slate-600"
              }`}
            >
              <Calendar className="size-3.5" />
              <span>কাস্টম</span>
            </button>
          </div>
        </div>

        {(customOpen || range === "custom") && (
          <div className="px-6 py-3 border-b border-slate-200 bg-slate-50 font-bengali space-y-2">
            <div className="flex flex-wrap items-end gap-2.5">
              <label className="flex flex-col gap-1 text-xs font-normal text-slate-600">
                <span>শুরুর তারিখ</span>
                <input
                  type="date"
                  value={draftStart}
                  max={draftEnd && draftEnd < todayYmd ? draftEnd : todayYmd}
                  onChange={(e) => {
                    setDraftStart(e.target.value);
                    if (customError) setCustomError("");
                  }}
                  className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-normal text-slate-800"
                />
              </label>
              <label className="flex flex-col gap-1 text-xs font-normal text-slate-600">
                <span>শেষ তারিখ</span>
                <input
                  type="date"
                  value={draftEnd}
                  min={draftStart || undefined}
                  max={todayYmd}
                  onChange={(e) => {
                    setDraftEnd(e.target.value);
                    if (customError) setCustomError("");
                  }}
                  className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-normal text-slate-800"
                />
              </label>
              <button
                type="button"
                onClick={handleApplyCustom}
                className="h-9 px-4 rounded-lg bg-primary text-white text-xs font-normal cursor-pointer whitespace-nowrap"
              >
                প্রয়োগ করুন
              </button>
              <span className="text-[11px] text-slate-500 font-normal pb-2">
                সর্বোচ্চ ৩৬৬ দিন (৪৫ দিন পর্যন্ত দৈনিক, এর বেশি হলে মাসভিত্তিক
                চার্ট)
              </span>
            </div>
            {customError && (
              <p className="text-xs font-normal text-rose-700">{customError}</p>
            )}
          </div>
        )}

        <div className="max-h-[70vh] overflow-y-auto p-5 sm:p-6 space-y-5 bg-slate-50/40 font-bengali">
          {isLoading ? (
            <div className="flex items-center justify-center py-14 text-slate-500 gap-2 text-sm">
              <Loader2 className="size-5 animate-spin" />
              <span>রিপোর্ট লোড হচ্ছে...</span>
            </div>
          ) : isError ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center space-y-2">
              <p className="text-sm text-rose-700">
                {error?.response?.data?.error ||
                  "ক্রিয়েটরের রিপোর্ট লোড করতে ব্যর্থ হয়েছে।"}
              </p>
              <button
                type="button"
                onClick={() => refetch()}
                className="px-4 py-1.5 rounded-lg border border-rose-300 bg-white text-xs text-rose-700 cursor-pointer"
              >
                আবার চেষ্টা করুন
              </button>
            </div>
          ) : (
            <>
              {/* KPI Summary */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                  <p className="text-xs text-slate-500">মোট জমা</p>
                  <p className="text-xl font-semibold text-slate-900 mt-1 tabular-nums">
                    {toBn(summary.total)} টি
                  </p>
                </div>
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5">
                  <p className="text-xs text-emerald-700">অনুমোদিত</p>
                  <p className="text-xl font-semibold text-emerald-800 mt-1 tabular-nums">
                    {toBn(summary.approved)} টি
                  </p>
                </div>
                <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5">
                  <p className="text-xs text-amber-700">অপেক্ষমাণ</p>
                  <p className="text-xl font-semibold text-amber-800 mt-1 tabular-nums">
                    {toBn(summary.pending)} টি
                  </p>
                </div>
                <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-3.5">
                  <p className="text-xs text-rose-700">বাতিল</p>
                  <p className="text-xl font-semibold text-rose-800 mt-1 tabular-nums">
                    {toBn(summary.rejected)} টি
                  </p>
                </div>
              </div>

              {/* Bar Chart */}
              <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                  <span className="font-medium text-slate-800">
                    {mode === "monthly"
                      ? `মাসভিত্তিক প্রশ্ন জমার চিত্র${dateRangeLabel ? ` (${dateRangeLabel})` : ""}`
                      : `দৈনিক প্রশ্ন জমার চিত্র${dateRangeLabel ? ` (${dateRangeLabel})` : ""}`}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <span className="size-2 rounded-full bg-emerald-500" />
                      অনুমোদিত
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="size-2 rounded-full bg-amber-400" />
                      পেন্ডিং
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="size-2 rounded-full bg-rose-400" />
                      বাতিল
                    </span>
                  </div>
                </div>

                {series.length === 0 ? (
                  <p className="py-8 text-center text-xs text-slate-400">
                    কোনো তথ্য পাওয়া যায়নি।
                  </p>
                ) : (
                  <div className="space-y-3">
                    <div
                      className={`grid items-end h-40 pt-3 w-full ${
                        series.length <= 7
                          ? "gap-2"
                          : series.length <= 16
                            ? "gap-1.5"
                            : series.length <= 31
                              ? "gap-1"
                              : "gap-[3px]"
                      }`}
                      style={{
                        gridTemplateColumns: `repeat(${series.length}, minmax(0, 1fr))`,
                      }}
                      onMouseLeave={() => setActiveBucketKey(null)}
                    >
                      {series.map((bucket, idx) => {
                        const total = Number(bucket.total) || 0;
                        const approvedPct =
                          total > 0 ? (bucket.approved / total) * 100 : 0;
                        const pendingPct =
                          total > 0 ? (bucket.pending / total) * 100 : 0;
                        const rejectedPct =
                          total > 0 ? (bucket.rejected / total) * 100 : 0;
                        const heightPct =
                          total > 0
                            ? Math.max(12, Math.round((total / maxBar) * 100))
                            : 4;
                        const isActive = activeBucket?.key === bucket.key;
                        const showLabel = shouldShowTickLabel(idx);
                        const isFirst = idx === 0;
                        const isLast = idx === series.length - 1;
                        const detailTitle = formatBucketDetailTitle(bucket);

                        return (
                          <button
                            key={bucket.key}
                            type="button"
                            onMouseEnter={() => setActiveBucketKey(bucket.key)}
                            onFocus={() => setActiveBucketKey(bucket.key)}
                            onClick={() =>
                              setActiveBucketKey((prev) =>
                                prev === bucket.key ? null : bucket.key,
                              )
                            }
                            aria-label={`${detailTitle}: মোট ${toBn(total)}, অনুমোদিত ${toBn(bucket.approved)}, পেন্ডিং ${toBn(bucket.pending)}, বাতিল ${toBn(bucket.rejected)}`}
                            className={`flex flex-col items-center justify-end gap-1 h-full rounded-md pt-0.5 cursor-pointer focus:outline-none ${
                              isActive ? "bg-purple-50/80" : "bg-transparent"
                            }`}
                          >
                            {!isDenseChart && (
                              <span className="text-[11px] text-slate-500 leading-none tabular-nums">
                                {toBn(total)}
                              </span>
                            )}
                            <div
                              className={`w-full flex-1 flex items-end justify-center ${
                                isDenseChart ? "max-w-[24px]" : "max-w-[34px]"
                              }`}
                            >
                              <div
                                style={{ height: `${heightPct}%` }}
                                className={`w-full rounded-t-sm sm:rounded-t-md overflow-hidden flex flex-col justify-end ${
                                  total === 0
                                    ? isActive
                                      ? "bg-slate-300"
                                      : "bg-slate-200/70"
                                    : "bg-transparent"
                                } ${isActive ? "ring-1 ring-primary/40" : ""}`}
                              >
                                {total > 0 && bucket.rejected > 0 && (
                                  <div
                                    style={{ height: `${rejectedPct}%` }}
                                    className="w-full bg-rose-400"
                                  />
                                )}
                                {total > 0 && bucket.pending > 0 && (
                                  <div
                                    style={{ height: `${pendingPct}%` }}
                                    className="w-full bg-amber-400"
                                  />
                                )}
                                {total > 0 && bucket.approved > 0 && (
                                  <div
                                    style={{ height: `${approvedPct}%` }}
                                    className="w-full bg-emerald-500"
                                  />
                                )}
                              </div>
                            </div>
                            <div className="relative w-full h-4 shrink-0">
                              {showLabel && (
                                <span
                                  className={`absolute top-0.5 text-[10px] sm:text-[11px] leading-none whitespace-nowrap tabular-nums ${
                                    isActive
                                      ? "text-primary font-medium"
                                      : "text-slate-600 font-normal"
                                  } ${
                                    isFirst && isDenseChart
                                      ? "left-0"
                                      : isLast && isDenseChart
                                        ? "right-0"
                                        : "left-1/2 -translate-x-1/2"
                                  }`}
                                >
                                  {bucket.label}
                                </span>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="min-h-8 rounded-lg border border-slate-200/80 bg-slate-50 px-3 py-1.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs font-normal">
                      {activeBucket ? (
                        <>
                          <span className="font-medium text-slate-800 tabular-nums">
                            {formatBucketDetailTitle(activeBucket)}
                          </span>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums text-slate-600">
                            <span>
                              মোট:{" "}
                              <span className="text-slate-900 font-medium">
                                {toBn(activeBucket.total)} টি
                              </span>
                            </span>
                            <span className="text-emerald-700">
                              অনুমোদিত: {toBn(activeBucket.approved)}
                            </span>
                            <span className="text-amber-700">
                              পেন্ডিং: {toBn(activeBucket.pending)}
                            </span>
                            <span className="text-rose-700">
                              বাতিল: {toBn(activeBucket.rejected)}
                            </span>
                          </div>
                        </>
                      ) : (
                        <span className="text-slate-500">
                          {isDenseChart
                            ? "কোনো দিনের বিস্তারিত সংখ্যা দেখতে বারটির ওপর মাউস রাখুন বা ক্লিক করুন।"
                            : "যেকোনো বারের ওপর মাউস রাখুন বা ক্লিক করুন বিস্তারিত দেখার জন্য।"}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Category Breakdown */}
              <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5">
                <p className="text-xs sm:text-sm font-medium text-slate-800">
                  ক্যাটাগরিভিত্তিক বিভাজন
                </p>
                {categoryBreakdown.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    এই সময়সীমায় কোনো প্রশ্ন পাওয়া যায়নি।
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {categoryBreakdown.map((item) => (
                      <span
                        key={item.category}
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm text-slate-700"
                      >
                        <span>
                          {CATEGORY_LABELS[item.category] || item.category}
                        </span>
                        <span className="font-medium text-slate-900 tabular-nums">
                          {toBn(item.count)} টি
                        </span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        <DialogFooter className="mt-0 px-5 sm:px-6 py-3.5 border-t border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center sm:justify-between sm:space-x-0 gap-3 font-bengali">
          <p className="flex items-start gap-1.5 text-xs font-normal text-slate-500 leading-relaxed min-w-0">
            <Info className="size-3.5 text-slate-400 shrink-0 mt-0.5" />
            <span>
              {!isLoading && !isError && data
                ? `প্রশ্নব্যাংকে শুধু অনুমোদিত (${toBn(summary.approved)}টি) প্রশ্ন দেখাবে — পেন্ডিং ও বাতিল বাদে।`
                : "প্রশ্নব্যাংকে ক্লিক করলে শুধু অনুমোদিত প্রশ্নগুলো দেখাবে।"}
            </span>
          </p>

          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
            <DialogClose asChild>
              <ModalCancelButton className="font-normal font-bengali shrink-0">
                বন্ধ করুন
              </ModalCancelButton>
            </DialogClose>
            {member?._id && (
              <Link
                to={bankLink}
                onClick={() => onClose?.()}
                className="inline-flex h-10 items-center justify-center gap-1.5 px-4 rounded-xl bg-primary text-white text-sm font-normal whitespace-nowrap shrink-0"
              >
                <span>প্রশ্নব্যাংকে দেখুন (শুধু অনুমোদিত)</span>
                <ArrowUpRight className="size-4 shrink-0" />
              </Link>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
