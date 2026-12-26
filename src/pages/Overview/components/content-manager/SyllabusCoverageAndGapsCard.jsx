import { translateSubscriptionKey } from "@/constants/subscriptions";
import { AlertCircle, BookOpen, GraduationCap, Layers } from "lucide-react";
import { Link } from "react-router-dom";
import { toBanglaDigits } from "../../hook/useContentManagerDashboard";

const CATEGORY_LABELS = {
  MCQ: "বহুনির্বাচনি (MCQ)",
  Creative: "সৃজনশীল (CQ)",
  Other: "অন্যান্য প্রশ্ন",
};

const VERSION_LABELS = {
  Bangla: "বাংলা",
  English: "ইংরেজি",
  Madrasah: "মাদ্রাসা",
};

/**
 * Highlights Syllabuses with the lowest approved question counts alongside
 * bank category and class distribution.
 */
export default function SyllabusCoverageAndGapsCard({
  syllabusGaps = [],
  categoryBreakdown = [],
  classBreakdown = [],
}) {
  const totalInCategories = Math.max(
    1,
    categoryBreakdown.reduce((sum, c) => sum + (Number(c.total) || 0), 0),
  );

  return (
    <div className="lg:col-span-5 bg-white/85 backdrop-blur-md border border-slate-200/80 rounded-3xl p-5 sm:p-6 shadow-sm space-y-5 font-bengali">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <span className="size-8 rounded-xl bg-amber-50 text-amber-600 border border-amber-200/70 flex items-center justify-center">
            <AlertCircle className="size-4" />
          </span>
          <h2 className="text-sm sm:text-base lg:text-lg font-semibold text-slate-800">
            সিলেবাস গ্যাপ ও কভারেজ
          </h2>
        </div>
        <Link
          to="/dashboard/syllabus"
          className="text-xs lg:text-sm font-normal text-[#720A7B] hover:underline whitespace-nowrap"
        >
          সিলেবাস দেখুন
        </Link>
      </div>

      {/* Lowest Covered Syllabuses */}
      <div className="space-y-2.5">
        <p className="text-xs sm:text-sm font-normal text-slate-500 flex items-center gap-1.5">
          <BookOpen className="size-3.5 lg:size-4 text-[#900EB0]" />
          সবচেয়ে কম অনুমোদিত প্রশ্ন থাকা বিষয়সমূহ
        </p>

        {syllabusGaps.length === 0 ? (
          <p className="text-xs lg:text-sm text-slate-400 bg-slate-50 rounded-xl p-3 border border-slate-100">
            এখনো কোনো সিলেবাস তৈরি করা হয়নি।
          </p>
        ) : (
          <div className="space-y-2">
            {syllabusGaps.map((syl) => (
              <div
                key={syl._id}
                className="p-2.5 sm:p-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 flex items-center justify-between gap-2.5"
              >
                <div className="min-w-0">
                  <p className="text-xs lg:text-sm font-medium text-slate-800 truncate">
                    {syl.subjectName}
                  </p>
                  <p className="text-[11px] lg:text-xs text-slate-500 truncate">
                    {translateSubscriptionKey(syl.className)} •{" "}
                    {VERSION_LABELS[syl.version] || syl.version} •{" "}
                    {toBanglaDigits(syl.chapterCount)} অধ্যায়
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <span
                    className={`inline-block px-2 py-0.5 rounded-full text-[11px] lg:text-xs font-semibold border whitespace-nowrap ${
                      syl.approvedCount === 0
                        ? "bg-rose-50 text-rose-700 border-rose-200"
                        : "bg-amber-50 text-amber-800 border-amber-200"
                    }`}
                  >
                    {toBanglaDigits(syl.approvedCount)} অনুমোদিত
                  </span>
                  {syl.pendingCount > 0 && (
                    <span className="block text-[10px] lg:text-xs text-slate-500 mt-0.5">
                      {toBanglaDigits(syl.pendingCount)} পেন্ডিং
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Category Distribution */}
      <div className="pt-3 border-t border-slate-100 space-y-2.5">
        <p className="text-xs sm:text-sm font-normal text-slate-500 flex items-center gap-1.5">
          <Layers className="size-3.5 lg:size-4 text-[#900EB0]" />
          ক্যাটাগরিভিত্তিক প্রশ্নব্যাংক
        </p>

        <div className="space-y-2">
          {categoryBreakdown.map((item) => {
            const pct = Math.round((item.total / totalInCategories) * 100);
            return (
              <div key={item.category} className="space-y-1">
                <div className="flex items-center justify-between text-xs sm:text-sm gap-2">
                  <span className="text-slate-700">
                    {CATEGORY_LABELS[item.category] || item.category}
                  </span>
                  <span className="text-slate-500 text-[11px] lg:text-[13px] whitespace-nowrap">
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
          <p className="text-xs sm:text-sm font-normal text-slate-500 flex items-center gap-1.5">
            <GraduationCap className="size-3.5 lg:size-4 text-indigo-600" />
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
                  {toBanglaDigits(cls.approved)}/{toBanglaDigits(cls.total)}
                </span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
