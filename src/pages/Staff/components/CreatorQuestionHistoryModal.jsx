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
import { ArrowUpRight, BarChart3, Loader2 } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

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

export default function CreatorQuestionHistoryModal({ member, open, onClose }) {
  const [range, setRange] = useState("30d");

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["creatorQuestionHistory", member?._id, range],
    queryFn: async () => {
      const res = await apiClient.get(
        `/users/staff/${member._id}/question-history`,
        { params: { range } },
      );
      return res.data;
    },
    enabled: Boolean(open && member?._id),
    staleTime: 20_000,
  });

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

          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 shrink-0">
            {RANGE_TABS.map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setRange(tab.value)}
                className={`px-3 py-1 rounded-lg text-xs font-normal cursor-pointer whitespace-nowrap ${
                  range === tab.value
                    ? "bg-white text-primary font-medium border border-purple-200/70"
                    : "text-slate-600"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="max-h-[70vh] overflow-y-auto p-5 sm:p-6 space-y-5 bg-slate-50/40 font-bengali">
          {isLoading ? (
            <div className="flex items-center justify-center py-14 text-slate-500 gap-2 text-sm">
              <Loader2 className="size-5 animate-spin" />
              <span>রিপোর্ট লোড হচ্ছে...</span>
            </div>
          ) : isError ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center space-y-2">
              <p className="text-sm text-rose-700">
                ক্রিয়েটরের রিপোর্ট লোড করতে ব্যর্থ হয়েছে।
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
                      ? "মাসভিত্তিক প্রশ্ন জমার চিত্র (গত ৬ মাস)"
                      : "দৈনিক প্রশ্ন জমার চিত্র"}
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
                  <div className="overflow-x-auto px-1">
                    <div
                      className={`grid items-end h-40 pt-3 gap-1.5 ${
                        series.length <= 7
                          ? "min-w-full"
                          : series.length <= 15
                            ? "min-w-[540px]"
                            : "min-w-[820px]"
                      }`}
                      style={{
                        gridTemplateColumns: `repeat(${series.length}, minmax(0, 1fr))`,
                      }}
                    >
                      {series.map((bucket) => {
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

                        return (
                          <div
                            key={bucket.key}
                            title={`${bucket.label}: মোট ${toBn(total)} (অনুমোদিত ${toBn(bucket.approved)}, পেন্ডিং ${toBn(bucket.pending)}, বাতিল ${toBn(bucket.rejected)})`}
                            className="flex flex-col items-center justify-end gap-1 h-full"
                          >
                            <span className="text-[11px] text-slate-500 leading-none tabular-nums">
                              {toBn(total)}
                            </span>
                            <div className="w-full max-w-[34px] flex-1 flex items-end justify-center">
                              <div
                                style={{ height: `${heightPct}%` }}
                                className={`w-full rounded-t-md overflow-hidden flex flex-col justify-end ${
                                  total === 0
                                    ? "bg-slate-200/70"
                                    : "bg-transparent"
                                }`}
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
                            <span className="text-[10px] sm:text-[11px] text-slate-600 whitespace-nowrap">
                              {bucket.label}
                            </span>
                          </div>
                        );
                      })}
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

        <DialogFooter className="mt-0 px-6 py-3.5 border-t border-slate-200 bg-white flex flex-col-reverse sm:flex-row justify-between items-stretch sm:items-center gap-2">
          {member?._id ? (
            <Link
              to={`/dashboard/bank?creatorId=${member._id}`}
              onClick={() => onClose?.()}
              className="inline-flex h-10 items-center justify-center gap-1.5 px-4 rounded-xl bg-primary text-white text-xs sm:text-sm font-normal"
            >
              <span>প্রশ্নব্যাংকে সব প্রশ্ন দেখুন</span>
              <ArrowUpRight className="size-4" />
            </Link>
          ) : (
            <span />
          )}
          <DialogClose asChild>
            <ModalCancelButton className="font-normal font-bengali">
              বন্ধ করুন
            </ModalCancelButton>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
