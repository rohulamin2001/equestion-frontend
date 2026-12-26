import { getCategoryDisplayName } from "@/constants/categories";
import { translateSubscriptionKey } from "@/constants/subscriptions";
import {
  ArrowUpRight,
  BadgeCheck,
  BarChart3,
  CheckCircle2,
  Clock3,
  MessageSquareWarning,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  formatShortBanglaDate,
  toBanglaDigits,
} from "../../hook/useContentManagerDashboard";

/**
 * Displays 6-month question submission vs approval trend alongside the prioritized
 * editorial review queue (creator re-review requests first, then oldest pending).
 */
export default function ApprovalQueueAndTrendCard({
  monthlyTrend = [],
  priorityQueue = [],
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
          <span className="size-9 rounded-xl bg-[#900EB0]/10 text-[#900EB0] border border-[#900EB0]/15 flex items-center justify-center">
            <BadgeCheck className="size-4" />
          </span>
          <div>
            <h2 className="text-sm sm:text-base lg:text-lg font-semibold text-slate-800">
              অগ্রাধিকার রিভিউ কিউ ও অনুমোদনের ধারা
            </h2>
            <p className="text-xs sm:text-sm font-normal text-slate-500">
              সংশোধিত রিভিউ অনুরোধ ও দীর্ঘদিন অপেক্ষমাণ প্রশ্নগুলোর দ্রুত যাচাই
            </p>
          </div>
        </div>

        <Link
          to="/dashboard/question-approval"
          className="text-xs lg:text-sm font-normal text-[#720A7B] hover:text-[#900EB0] bg-purple-50 hover:bg-purple-100 px-3 py-1.5 rounded-xl border border-purple-200/70 transition whitespace-nowrap"
        >
          সবগুলো দেখুন →
        </Link>
      </div>

      {/* 6-Month Submitted vs Approved Bar Chart */}
      <div className="rounded-2xl border border-slate-200/75 bg-slate-50/70 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs lg:text-sm">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
            <BarChart3 className="size-3.5 lg:size-4 text-[#900EB0]" />
            মাসিক জমাকৃত বনাম অনুমোদিত প্রশ্ন
          </span>
          <div className="flex items-center gap-3 text-[11px] lg:text-xs text-slate-500">
            <span className="inline-flex items-center gap-1">
              <span className="size-2 rounded-full bg-purple-300" /> মোট জমা
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="size-2 rounded-full bg-[#720A7B]" /> অনুমোদিত
            </span>
          </div>
        </div>

        <div className="grid grid-cols-6 gap-2 sm:gap-3 items-end h-28 pt-2">
          {monthlyTrend.map((m) => {
            const total = Number(m.total) || 0;
            const approved = Number(m.approved) || 0;
            const totalHeightPct =
              total > 0
                ? Math.max(14, Math.round((total / maxMonthTotal) * 100))
                : 6;
            const approvedSharePct =
              total > 0 ? Math.round((approved / total) * 100) : 0;

            return (
              <div
                key={m.key}
                className="flex flex-col items-center gap-1.5 h-full justify-end"
              >
                <span className="text-[10px] lg:text-xs font-medium text-slate-500">
                  {toBanglaDigits(total)}
                </span>
                <div className="w-full max-w-[32px] flex-1 flex items-end">
                  <div
                    style={{ height: `${totalHeightPct}%` }}
                    title={`${m.label}: মোট ${toBanglaDigits(total)} টি, অনুমোদিত ${toBanglaDigits(approved)} টি`}
                    className={`w-full rounded-t-lg overflow-hidden flex items-end ${
                      total > 0 ? "bg-purple-200/80" : "bg-slate-200/80"
                    }`}
                  >
                    {approved > 0 && (
                      <div
                        style={{ height: `${approvedSharePct}%` }}
                        className="w-full bg-gradient-to-t from-[#720A7B] to-[#B010CA]"
                      />
                    )}
                  </div>
                </div>
                <span className="text-[11px] lg:text-xs font-medium text-slate-600">
                  {m.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Priority Queue */}
      {priorityQueue.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/40 p-6 sm:p-8 text-center space-y-2">
          <CheckCircle2 className="size-9 text-emerald-600 mx-auto" />
          <p className="text-sm font-semibold text-slate-800">
            রিভিউ কিউ একদম পরিষ্কার!
          </p>
          <p className="text-xs text-slate-500">
            বর্তমানে কোনো অপেক্ষমাণ বা পুনর্বিবেচনা অনুরোধকৃত প্রশ্ন নেই।
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {priorityQueue.map((item) => {
            const classLabel = translateSubscriptionKey(item.className);
            const catLabel =
              getCategoryDisplayName(item.category, item.subjectName) ||
              item.category;
            const targetUrl = item.isReviewRequested
              ? "/dashboard/question-approval?status=Rejected"
              : "/dashboard/question-approval?status=Pending";

            return (
              <div
                key={item._id}
                className={`p-3.5 rounded-2xl border transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  item.isReviewRequested
                    ? "border-rose-200/80 bg-rose-50/35 hover:bg-rose-50/60"
                    : "border-slate-200/80 bg-white hover:border-amber-300 hover:bg-amber-50/20"
                }`}
              >
                <div className="min-w-0 space-y-1 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {item.questionUid && (
                      <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700 font-mono font-semibold text-[11px]">
                        #{item.questionUid}
                      </span>
                    )}
                    {item.isReviewRequested ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] bg-rose-100 text-rose-700 border border-rose-200">
                        <MessageSquareWarning className="size-3" />
                        পুনর্বিবেচনা অনুরোধ
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] bg-amber-50 text-amber-800 border border-amber-200">
                        <Clock3 className="size-3" />
                        অপেক্ষমাণ
                      </span>
                    )}
                    <span className="text-slate-700 font-medium">
                      {classLabel}
                    </span>
                    {item.subjectName && (
                      <span className="text-slate-500">• {item.subjectName}</span>
                    )}
                    <span className="text-[#720A7B]">• {catLabel}</span>
                  </div>

                  {item.snippet && (
                    <p className="text-xs text-slate-700 truncate">
                      {item.snippet}
                    </p>
                  )}

                  <p className="text-[11px] text-slate-500 flex flex-wrap items-center gap-x-2">
                    <span>নির্মাতা: {item.creatorName}</span>
                    {item.createdAt && (
                      <span>• {formatShortBanglaDate(item.createdAt)}</span>
                    )}
                    {item.isReviewRequested && item.reviewComment && (
                      <span className="text-rose-700 truncate max-w-full">
                        • নোট: “{item.reviewComment}”
                      </span>
                    )}
                  </p>
                </div>

                <Link
                  to={targetUrl}
                  className="px-3.5 py-2 rounded-xl bg-[#900EB0] hover:bg-[#720A7B] text-white text-xs lg:text-sm font-medium inline-flex items-center justify-center gap-1 shadow-sm transition shrink-0 w-full sm:w-auto self-stretch sm:self-center"
                >
                  <span>যাচাই করুন</span>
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
