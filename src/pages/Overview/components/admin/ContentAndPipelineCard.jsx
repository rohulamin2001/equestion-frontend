import { translateSubscriptionKey } from "@/constants/subscriptions";
import { Award, BadgeCheck, GraduationCap, Layers } from "lucide-react";
import { Link } from "react-router-dom";
import { toBanglaDigits } from "../../hook/useAdminDashboard";

const CATEGORY_LABELS = {
  MCQ: "বহুনির্বাচনি (MCQ)",
  Creative: "সৃজনশীল (CQ)",
  Other: "অন্যান্য প্রশ্ন",
};

/**
 * Displays question inventory status breakdown, class coverage, and creator productivity.
 */
export default function ContentAndPipelineCard({
  questions = {},
  creatorLeaderboard = {},
}) {
  const totalQuestions = Math.max(1, Number(questions?.totalQuestions) || 0);
  const categoryBreakdown = questions?.categoryBreakdown || [];
  const classBreakdown = questions?.classBreakdown || [];
  const creators = creatorLeaderboard?.creators || [];

  return (
    <div className="lg:col-span-5 bg-white/85 backdrop-blur-md border border-slate-200/80 rounded-3xl p-5 sm:p-6 shadow-sm space-y-5 font-bengali">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <span className="size-8 rounded-xl bg-purple-100 text-[#720A7B] flex items-center justify-center">
            <BadgeCheck className="size-4" />
          </span>
          <h2 className="text-sm sm:text-base font-semibold text-slate-800">
            প্রশ্নব্যাংক ও কনটেন্ট পাইপলাইন
          </h2>
        </div>
        <Link
          to="/dashboard/question-approval"
          className="text-xs font-normal text-[#720A7B] hover:underline"
        >
          রিভিউ কিউ
        </Link>
      </div>

      {/* Status Pills */}
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="p-2.5 rounded-2xl bg-emerald-50/70 border border-emerald-200/70">
          <p className="text-[11px] text-emerald-700">অনুমোদিত</p>
          <p className="text-base sm:text-lg font-semibold text-emerald-800 mt-0.5">
            {toBanglaDigits(questions?.approvedCount ?? 0)}
          </p>
        </div>
        <div className="p-2.5 rounded-2xl bg-amber-50/70 border border-amber-200/70">
          <p className="text-[11px] text-amber-700">অপেক্ষমাণ</p>
          <p className="text-base sm:text-lg font-semibold text-amber-800 mt-0.5">
            {toBanglaDigits(questions?.pendingCount ?? 0)}
          </p>
        </div>
        <div className="p-2.5 rounded-2xl bg-rose-50/70 border border-rose-200/70">
          <p className="text-[11px] text-rose-700">বাতিল</p>
          <p className="text-base sm:text-lg font-semibold text-rose-800 mt-0.5">
            {toBanglaDigits(questions?.rejectedCount ?? 0)}
          </p>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="space-y-2.5 pt-1">
        <p className="text-xs font-normal text-slate-500 flex items-center gap-1.5">
          <Layers className="size-3.5 text-[#900EB0]" />
          ক্যাটাগরিভিত্তিক প্রশ্ন সংগ্রহ
        </p>

        <div className="space-y-2">
          {categoryBreakdown.map((item) => {
            const pct =
              questions?.totalQuestions > 0
                ? Math.round((item.total / totalQuestions) * 100)
                : 0;
            return (
              <div key={item.category} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-700">
                    {CATEGORY_LABELS[item.category] || item.category}
                  </span>
                  <span className="text-slate-500 text-[11px]">
                    {toBanglaDigits(item.approved)} অনুমোদিত •{" "}
                    {toBanglaDigits(item.pending)} পেন্ডিং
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

      {/* Top Classes */}
      {classBreakdown.length > 0 && (
        <div className="pt-3 border-t border-slate-100 space-y-2">
          <p className="text-xs font-normal text-slate-500 flex items-center gap-1.5">
            <GraduationCap className="size-3.5 text-indigo-600" />
            শীর্ষ শ্রেণি (প্রশ্ন সংখ্যা)
          </p>
          <div className="flex flex-wrap gap-1.5">
            {classBreakdown.map((cls) => (
              <span
                key={cls.className}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200/80 text-xs text-slate-700"
              >
                <span>{translateSubscriptionKey(cls.className)}</span>
                <span className="font-semibold text-[#720A7B]">
                  {toBanglaDigits(cls.total)}
                </span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Top Creators */}
      <div className="pt-3 border-t border-slate-100 space-y-2.5">
        <div className="flex items-center justify-between">
          <p className="text-xs font-normal text-slate-500 flex items-center gap-1.5">
            <Award className="size-3.5 text-amber-500" />
            {creatorLeaderboard?.isMonthly
              ? "চলতি মাসের শীর্ষ প্রশ্ন নির্মাতা"
              : "শীর্ষ প্রশ্ন নির্মাতা"}
          </p>
          <Link
            to="/dashboard/bank"
            className="text-[11px] text-indigo-600 hover:underline"
          >
            প্রশ্নব্যাংক দেখুন
          </Link>
        </div>

        {creators.length === 0 ? (
          <p className="text-xs text-slate-400">কোনো তথ্য পাওয়া যায়নি।</p>
        ) : (
          <div className="space-y-2">
            {creators.map((creator, idx) => (
              <div
                key={creator.creatorId}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50/80 border border-slate-200/70"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="size-6 rounded-lg bg-purple-100 text-[#720A7B] text-xs font-semibold flex items-center justify-center shrink-0">
                    {toBanglaDigits(idx + 1)}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-800 truncate">
                      {creator.fullName}
                    </p>
                    <p className="text-[10px] text-slate-500 truncate">
                      {creator.role}
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-xs font-semibold text-slate-800">
                    {toBanglaDigits(creator.total)} টি
                  </span>
                  <span className="block text-[10px] text-emerald-700">
                    {toBanglaDigits(creator.approved)} অনুমোদিত
                    {Number(creator.pending) > 0 && (
                      <span className="text-amber-700">
                        {" "}
                        • {toBanglaDigits(creator.pending)} পেন্ডিং
                      </span>
                    )}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
