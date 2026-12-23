import { getCategoryDisplayName } from "@/constants/categories";
import { translateSubscriptionKey } from "@/constants/subscriptions";
import { BookOpen, GraduationCap, Layers, Shield } from "lucide-react";
import { Link } from "react-router-dom";
import { toBanglaDigits } from "../../hook/useSubscriberDashboard";

const VERSION_LABELS = {
  Bangla: "বাংলা ভার্সন",
  English: "ইংরেজি ভার্সন",
  Madrasah: "মাদ্রাসা",
};

/**
 * Displays active subscription class/subject coverage alongside class & category breakdown bars.
 */
export default function SubscriptionCoverageCard({
  subscription,
  classBreakdown = [],
  categoryBreakdown = [],
  totalQuestionSets = 0,
}) {
  const unlockedClasses = subscription?.unlockedClasses || [];
  const unlockedVersions = subscription?.unlockedVersions || [];
  const unlockedSubjects = subscription?.unlockedSubjects || [];

  const maxClassCount = Math.max(
    1,
    ...classBreakdown.map((c) => Number(c.count) || 0),
  );

  return (
    <div className="lg:col-span-4 bg-white/85 backdrop-blur-md border border-slate-200/80 rounded-3xl p-5 sm:p-6 shadow-xs space-y-5 font-bengali">
      {/* Coverage Header */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <span className="size-8 rounded-xl bg-purple-100 text-[#720A7B] flex items-center justify-center">
            <Shield className="size-4" />
          </span>
          <h2 className="text-base sm:text-lg font-medium text-slate-800">
            প্যাকেজ কভারেজ ও বিশ্লেষণ
          </h2>
        </div>
        <Link
          to="/dashboard/subscription"
          className="text-xs sm:text-sm font-normal text-[#720A7B] hover:underline"
        >
          বিস্তারিত
        </Link>
      </div>

      {/* Unlocked Versions & Classes */}
      <div className="space-y-2.5">
        <p className="text-xs sm:text-sm font-normal text-slate-500 leading-relaxed flex items-center gap-1.5">
          <GraduationCap className="size-4 text-[#900EB0]" />
          সক্রিয় শ্রেণি ও ভার্সন
        </p>

        {unlockedClasses.length === 0 && unlockedSubjects.length === 0 ? (
          <p className="text-xs sm:text-sm font-normal text-slate-400 bg-slate-50 rounded-xl p-3 border border-slate-100">
            বর্তমানে কোনো সক্রিয় শ্রেণি বা বিষয় আনলক নেই।
          </p>
        ) : (
          <div className="space-y-2">
            {unlockedVersions.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {unlockedVersions.map((ver) => (
                  <span
                    key={ver}
                    className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/70 text-xs font-normal"
                  >
                    {VERSION_LABELS[ver] || ver}
                  </span>
                ))}
              </div>
            )}

            {unlockedClasses.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {unlockedClasses.map((cls) => (
                  <span
                    key={cls}
                    className="px-2.5 py-1 rounded-lg bg-purple-50 text-[#720A7B] border border-purple-200/70 text-xs sm:text-[13px] font-normal"
                  >
                    {translateSubscriptionKey(cls)}
                  </span>
                ))}
              </div>
            )}

            {unlockedSubjects.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {unlockedSubjects.slice(0, 6).map((sub) => (
                  <span
                    key={sub._id}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-normal"
                  >
                    <BookOpen className="size-3 text-slate-500" />
                    {sub.subjectName}
                  </span>
                ))}
                {unlockedSubjects.length > 6 && (
                  <span className="text-xs font-normal text-slate-500 px-1.5 py-0.5">
                    +{toBanglaDigits(unlockedSubjects.length - 6)} আরও
                  </span>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Category Distribution */}
      <div className="pt-3 border-t border-slate-100 space-y-2.5">
        <p className="text-xs sm:text-sm font-normal text-slate-500 leading-relaxed flex items-center gap-1.5">
          <Layers className="size-4 text-[#900EB0]" />
          ক্যাটাগরিভিত্তিক প্রশ্নপত্র
        </p>

        {categoryBreakdown.length === 0 ? (
          <p className="text-xs sm:text-sm font-normal text-slate-400">কোনো তথ্য নেই।</p>
        ) : (
          <div className="space-y-2.5">
            {categoryBreakdown.map((item) => {
              const pct =
                totalQuestionSets > 0
                  ? Math.round((item.count / totalQuestionSets) * 100)
                  : 0;
              const label =
                item.category === "Combined"
                  ? "সমন্বিত প্রশ্নপত্র"
                  : getCategoryDisplayName(item.category) || item.category;

              return (
                <div key={item.category} className="space-y-1">
                  <div className="flex items-center justify-between text-xs sm:text-sm font-normal">
                    <span className="text-slate-700 leading-relaxed py-0.5 truncate pr-2">
                      {label}
                    </span>
                    <span className="text-slate-600 shrink-0 text-xs">
                      {toBanglaDigits(item.count)} টি ({toBanglaDigits(pct)}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${Math.max(8, pct)}%` }}
                      className="h-full rounded-full bg-gradient-to-r from-[#720A7B] to-[#B010CA]"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Top Classes Distribution */}
      {classBreakdown.length > 0 && (
        <div className="pt-3 border-t border-slate-100 space-y-2">
          <p className="text-xs sm:text-sm font-normal text-slate-500 leading-relaxed">
            শ্রেণিভিত্তিক ব্যবহার
          </p>
          <div className="space-y-2">
            {classBreakdown.map((item) => {
              const widthPct = Math.max(
                12,
                Math.round((item.count / maxClassCount) * 100),
              );
              return (
                <div
                  key={item.className}
                  className="flex items-center gap-2.5 text-xs sm:text-sm font-normal"
                >
                  <span className="w-28 shrink-0 text-slate-700 leading-relaxed py-0.5 truncate">
                    {translateSubscriptionKey(item.className)}
                  </span>
                  <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${widthPct}%` }}
                      className="h-full rounded-full bg-emerald-500"
                    />
                  </div>
                  <span className="w-10 text-right text-slate-600 text-xs shrink-0">
                    {toBanglaDigits(item.count)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
