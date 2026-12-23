import { getCategoryDisplayName } from "@/constants/categories";
import { translateSubscriptionKey } from "@/constants/subscriptions";
import {
  BarChart3,
  CheckCircle2,
  Clock3,
  Edit3,
  Eye,
  FileText,
  PlusCircle,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  formatShortBanglaDate,
  toBanglaDigits,
} from "../../hook/useSubscriberDashboard";

/**
 * Displays the subscriber's 5 latest QuestionSets with direct Preview/Edit actions
 * plus a lightweight 6-month activity bar chart.
 */
export default function RecentQuestionSetsCard({
  recentQuestionSets = [],
  monthlyActivity = [],
}) {
  const maxMonthCount = Math.max(
    1,
    ...monthlyActivity.map((m) => Number(m.count) || 0),
  );

  return (
    <div className="lg:col-span-8 bg-white/85 backdrop-blur-md border border-slate-200/80 rounded-3xl p-5 sm:p-6 shadow-xs space-y-5 font-bengali">
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <span className="size-9 rounded-xl bg-[#900EB0]/10 text-[#900EB0] flex items-center justify-center">
            <FileText className="size-4.5" />
          </span>
          <div>
            <h2 className="text-base sm:text-lg font-medium text-slate-800">
              সাম্প্রতিক প্রশ্নপত্র ও কাজের ধারা
            </h2>
            <p className="text-xs sm:text-sm font-normal text-slate-500">
              সর্বশেষ তৈরি ও সম্পাদিত প্রশ্নসেটগুলোর দ্রুত অ্যাক্সেস
            </p>
          </div>
        </div>

        <Link
          to="/dashboard/created-questions"
          className="text-xs sm:text-sm font-normal text-[#720A7B] hover:text-[#900EB0] bg-purple-50 hover:bg-purple-100 px-3 py-1.5 rounded-xl border border-purple-200/70 transition"
        >
          সবগুলো দেখুন →
        </Link>
      </div>

      {/* Sets List or 3-Step Onboarding Guide */}
      {recentQuestionSets.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-purple-200 bg-purple-50/30 p-6 sm:p-8 text-center space-y-4">
          <div className="mx-auto size-12 rounded-2xl bg-purple-100 text-[#900EB0] flex items-center justify-center">
            <Sparkles className="size-6" />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h3 className="text-base sm:text-lg font-medium text-slate-800">
              আপনার প্রথম প্রশ্নপত্র তৈরি করুন
            </h3>
            <p className="text-xs sm:text-sm font-normal text-slate-500 leading-relaxed">
              ১. পরীক্ষার নাম, শ্রেণি ও অধ্যায় নির্বাচন করুন → ২. প্রশ্নব্যাংক থেকে
              পছন্দের প্রশ্ন বাছাই করুন → ৩. প্রিন্ট বা স্মার্টবোর্ডে ব্যবহার করুন।
            </p>
          </div>
          <Link
            to="/dashboard/generate"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#720A7B] to-[#900EB0] text-white text-sm font-normal shadow-sm hover:opacity-95 transition"
          >
            <PlusCircle className="size-4" />
            ১ ক্লিকে প্রশ্ন তৈরি শুরু করুন
          </Link>
        </div>
      ) : (
        <div className="space-y-2.5">
          {recentQuestionSets.map((set) => {
            const isReady = (set.questionCount || 0) > 0;
            const classLabel = translateSubscriptionKey(set.className);
            const catLabel =
              set.category === "Combined"
                ? "সমন্বিত"
                : getCategoryDisplayName(set.category, set.subjectName) ||
                  set.category;

            return (
              <div
                key={set._id}
                className="p-3.5 rounded-2xl border border-slate-200/80 bg-white hover:border-purple-200 hover:bg-purple-50/20 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-[15px] sm:text-base font-normal text-slate-800 leading-relaxed py-0.5 truncate max-w-xs sm:max-w-sm">
                      {set.examName}
                    </h3>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-normal border ${
                        isReady
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-amber-50 text-amber-800 border-amber-200"
                      }`}
                    >
                      {isReady ? (
                        <CheckCircle2 className="size-3.5" />
                      ) : (
                        <Clock3 className="size-3.5" />
                      )}
                      {isReady ? "প্রস্তুত" : "প্রশ্ন যোগ বাকি"}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs sm:text-sm font-normal leading-relaxed text-slate-500">
                    <span className="text-slate-700">
                      {classLabel}
                    </span>
                    <span>•</span>
                    <span>{set.subjectName}</span>
                    <span>•</span>
                    <span className="text-[#720A7B]">
                      {catLabel}
                    </span>
                    <span>•</span>
                    <span>
                      {toBanglaDigits(set.questionCount)} টি প্রশ্ন (পূর্ণমান:{" "}
                      {toBanglaDigits(set.totalMarks)})
                    </span>
                    {set.updatedAt && (
                      <>
                        <span className="hidden sm:inline">•</span>
                        <span className="hidden sm:inline text-slate-400">
                          {formatShortBanglaDate(set.updatedAt)}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <Link
                    to={`/dashboard/questions/select?setId=${set._id}`}
                    className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-normal inline-flex items-center gap-1 transition border ${
                      isReady
                        ? "bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200"
                        : "bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600 shadow-2xs"
                    }`}
                  >
                    {isReady ? (
                      <>
                        <Edit3 className="size-3" />
                        <span>সম্পাদনা</span>
                      </>
                    ) : (
                      <>
                        <PlusCircle className="size-3" />
                        <span>প্রশ্ন যুক্ত করুন</span>
                      </>
                    )}
                  </Link>

                  {isReady && (
                    <Link
                      to={`/dashboard/questions/preview?setId=${set._id}`}
                      className="px-3 py-1.5 rounded-xl bg-purple-50 hover:bg-[#900EB0] text-[#720A7B] hover:text-white border border-purple-200/80 text-xs sm:text-sm font-normal inline-flex items-center gap-1 transition"
                    >
                      <Eye className="size-3" />
                      <span>প্রিভিউ</span>
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 6-Month Activity Mini Bar Chart */}
      {monthlyActivity.length > 0 && (
        <div className="pt-4 border-t border-slate-100 space-y-3">
          <div className="flex items-center justify-between text-xs sm:text-sm font-normal">
            <span className="text-slate-700 flex items-center gap-1.5">
              <BarChart3 className="size-4 text-[#900EB0]" />
              মাসিক প্রশ্নপত্র তৈরির প্রবণতা (শেষ ৬ মাস)
            </span>
            <span className="text-xs text-slate-500">
              মোট:{" "}
              {toBanglaDigits(
                monthlyActivity.reduce((acc, m) => acc + (m.count || 0), 0),
              )}{" "}
              টি সেট
            </span>
          </div>

          <div className="grid grid-cols-6 gap-2 sm:gap-3 items-end h-28 pt-3 px-2 bg-slate-50/70 rounded-2xl border border-slate-100">
            {monthlyActivity.map((bucket) => {
              const heightPct =
                bucket.count > 0
                  ? Math.max(18, Math.round((bucket.count / maxMonthCount) * 100))
                  : 8;
              return (
                <div
                  key={bucket.key}
                  className="flex flex-col items-center justify-end h-full gap-1 pb-2"
                >
                  <span className="text-xs font-normal text-slate-600">
                    {toBanglaDigits(bucket.count)}
                  </span>
                  <div className="w-full max-w-[32px] flex-1 flex items-end justify-center">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full rounded-t-lg transition-all duration-300 ${
                        bucket.count > 0
                          ? "bg-gradient-to-t from-[#720A7B] to-[#B010CA]"
                          : "bg-slate-200/70"
                      }`}
                    />
                  </div>
                  <span className="text-xs font-normal text-slate-600">
                    {bucket.label}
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
