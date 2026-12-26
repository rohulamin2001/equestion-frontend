import { translateSubscriptionKey } from "@/constants/subscriptions";
import { BookOpen, Gauge, GraduationCap, Layers } from "lucide-react";
import { toBanglaDigits } from "../../hook/useCreatorDashboard";

const CATEGORY_LABELS = {
  MCQ: "বহুনির্বাচনি (MCQ)",
  Creative: "সৃজনশীল (CQ)",
  Other: "অন্যান্য প্রশ্ন",
};

const DIFFICULTY_META = {
  Easy: {
    label: "সহজ",
    barClass: "bg-emerald-500",
    pillClass: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  },
  Medium: {
    label: "মধ্যম",
    barClass: "bg-amber-500",
    pillClass: "bg-amber-50 text-amber-700 border-amber-200/80",
  },
  Hard: {
    label: "কঠিন",
    barClass: "bg-rose-500",
    pillClass: "bg-rose-50 text-rose-700 border-rose-200/80",
  },
};

/**
 * Displays Question Creator's category, difficulty, class, and subject contributions.
 */
export default function CreatorDistributionCard({
  totalQuestions = 0,
  categoryBreakdown = [],
  difficultyBreakdown = [],
  classBreakdown = [],
  subjectBreakdown = [],
}) {
  const safeTotal = Math.max(1, Number(totalQuestions) || 0);

  return (
    <div className="lg:col-span-5 bg-white/85 backdrop-blur-md border border-slate-200/80 rounded-3xl p-5 sm:p-6 shadow-sm space-y-5 font-bengali">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <span className="size-8 rounded-xl bg-purple-100 text-[#720A7B] flex items-center justify-center">
            <Layers className="size-4" />
          </span>
          <h2 className="text-sm sm:text-base lg:text-lg font-semibold text-slate-800">
            বিষয় ও ক্যাটাগরি বিশ্লেষণ
          </h2>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="space-y-2.5">
        <p className="text-xs sm:text-sm font-normal text-slate-500 flex items-center gap-1.5">
          <Layers className="size-3.5 lg:size-4 text-[#900EB0]" />
          ক্যাটাগরিভিত্তিক অবদান
        </p>

        <div className="space-y-2">
          {categoryBreakdown.map((item) => {
            const pct =
              totalQuestions > 0
                ? Math.round((item.total / safeTotal) * 100)
                : 0;
            return (
              <div key={item.category} className="space-y-1">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="text-slate-700">
                    {CATEGORY_LABELS[item.category] || item.category}
                  </span>
                  <span className="text-slate-500 text-[11px] lg:text-[13px]">
                    {toBanglaDigits(item.total)} টি ({toBanglaDigits(item.approved)}{" "}
                    অনুমোদিত)
                  </span>
                </div>
                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    style={{ width: `${item.total > 0 ? Math.max(8, pct) : 0}%` }}
                    className="h-full rounded-full bg-gradient-to-r from-[#720A7B] to-[#B010CA]"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Difficulty Mix */}
      <div className="pt-3 border-t border-slate-100 space-y-2.5">
        <p className="text-xs sm:text-sm font-normal text-slate-500 flex items-center gap-1.5">
          <Gauge className="size-3.5 lg:size-4 text-indigo-600" />
          কঠিনতার স্তর (Difficulty Mix)
        </p>
        <div className="grid grid-cols-3 gap-2">
          {difficultyBreakdown.map((item) => {
            const meta = DIFFICULTY_META[item.difficulty] || {
              label: item.difficulty,
              pillClass: "bg-slate-50 text-slate-700 border-slate-200",
            };
            const pct =
              totalQuestions > 0
                ? Math.round((item.count / safeTotal) * 100)
                : 0;
            return (
              <div
                key={item.difficulty}
                className={`p-2.5 rounded-2xl border text-center ${meta.pillClass}`}
              >
                <p className="text-[11px] lg:text-xs">{meta.label}</p>
                <p className="text-base lg:text-lg font-semibold mt-0.5">
                  {toBanglaDigits(item.count)}
                </p>
                <p className="text-[10px] lg:text-xs opacity-80">
                  {toBanglaDigits(pct)}%
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Top Classes & Subjects */}
      <div className="pt-3 border-t border-slate-100 space-y-3.5">
        {classBreakdown.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs sm:text-sm font-normal text-slate-500 flex items-center gap-1.5">
              <GraduationCap className="size-3.5 lg:size-4 text-[#900EB0]" />
              শীর্ষ শ্রেণিসমূহ
            </p>
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-1.5 sm:gap-2">
              {classBreakdown.map((cls) => (
                <span
                  key={cls.className}
                  className="inline-flex items-center justify-between sm:justify-start gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-purple-50 text-[#720A7B] border border-purple-200/70 text-xs lg:text-sm last:odd:col-span-2 sm:last:odd:col-span-1 min-w-0"
                >
                  <span className="truncate">
                    {translateSubscriptionKey(cls.className)}
                  </span>
                  <span className="font-semibold shrink-0 tabular-nums">
                    {toBanglaDigits(cls.total)}
                  </span>
                </span>
              ))}
            </div>
          </div>
        )}

        {subjectBreakdown.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs sm:text-sm font-normal text-slate-500 flex items-center gap-1.5">
              <BookOpen className="size-3.5 lg:size-4 text-emerald-600" />
              শীর্ষ বিষয়সমূহ
            </p>
            <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-1.5 sm:gap-2">
              {subjectBreakdown.map((sub) => (
                <span
                  key={sub.subjectId}
                  className="inline-flex items-center justify-between sm:justify-start gap-2 px-3 py-2 sm:py-1.5 rounded-lg bg-slate-50 text-slate-700 border border-slate-200/80 text-xs lg:text-sm min-w-0"
                >
                  <span className="truncate sm:max-w-[180px]">
                    {sub.subjectName}
                  </span>
                  <span className="font-semibold text-indigo-700 shrink-0 tabular-nums">
                    {toBanglaDigits(sub.total)}
                  </span>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
