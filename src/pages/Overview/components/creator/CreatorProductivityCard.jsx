import { getCategoryDisplayName } from "@/constants/categories";
import { translateSubscriptionKey } from "@/constants/subscriptions";
import {
  AlertCircle,
  BarChart3,
  CheckCircle2,
  CircleX,
  Clock3,
  Edit3,
  FileText,
  PlusCircle,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import {
  formatShortBanglaDate,
  toBanglaDigits,
} from "../../hook/useCreatorDashboard";

const STATUS_BADGES = {
  Approved: {
    label: "অনুমোদিত",
    icon: CheckCircle2,
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  Pending: {
    label: "অপেক্ষমাণ",
    icon: Clock3,
    className: "bg-amber-50 text-amber-800 border-amber-200",
  },
  Rejected: {
    label: "বাতিল",
    icon: CircleX,
    className: "bg-rose-50 text-rose-700 border-rose-200",
  },
};

/**
 * Displays 6-month question production trend alongside rejected questions needing
 * urgent revision (or latest created questions when no revisions are pending).
 */
export default function CreatorProductivityCard({
  monthlyTrend = [],
  rejectedQuestions = [],
  recentQuestions = [],
}) {
  const navigate = useNavigate();
  const maxMonthTotal = Math.max(
    1,
    ...monthlyTrend.map((m) => Number(m.total) || 0),
  );

  const hasRejected = rejectedQuestions.length > 0;

  return (
    <div className="lg:col-span-7 bg-white/85 backdrop-blur-md border border-slate-200/80 rounded-3xl p-5 sm:p-6 shadow-sm space-y-5 font-bengali">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <span
            className={`size-9 rounded-xl flex items-center justify-center border ${
              hasRejected
                ? "bg-rose-50 text-rose-600 border-rose-200/70"
                : "bg-[#900EB0]/10 text-[#900EB0] border-[#900EB0]/15"
            }`}
          >
            {hasRejected ? (
              <AlertCircle className="size-4" />
            ) : (
              <FileText className="size-4" />
            )}
          </span>
          <div>
            <h2 className="text-sm sm:text-base lg:text-lg font-semibold text-slate-800">
              {hasRejected
                ? "সংশোধন প্রয়োজন (বাতিলকৃত প্রশ্ন)"
                : "প্রশ্ন তৈরির ধারা ও সাম্প্রতিক প্রশ্ন"}
            </h2>
            <p className="text-xs sm:text-sm font-normal text-slate-500">
              {hasRejected
                ? "বাতিলের কারণ দেখে দ্রুত এডিট করে পুনরায় রিভিউয়ের জন্য পাঠান"
                : "গত ৬ মাসের প্রশ্ন তৈরির পরিসংখ্যান ও সর্বশেষ জমাদান"}
            </p>
          </div>
        </div>

        <Link
          to={
            hasRejected
              ? "/dashboard/my-questions?status=Rejected"
              : "/dashboard/my-questions"
          }
          className="text-xs lg:text-sm font-normal text-[#720A7B] hover:text-[#900EB0] bg-purple-50 hover:bg-purple-100 px-3 py-1.5 rounded-xl border border-purple-200/70 transition"
        >
          সবগুলো দেখুন →
        </Link>
      </div>

      {/* 6-Month Production Bar Chart */}
      <div className="rounded-2xl border border-slate-200/75 bg-slate-50/70 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs lg:text-sm">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
            <BarChart3 className="size-3.5 lg:size-4 text-[#900EB0]" />
            মাসিক প্রশ্ন তৈরি ও অনুমোদন (গত ৬ মাস)
          </span>
          <div className="flex items-center gap-3 text-[11px] lg:text-xs text-slate-500">
            <span className="inline-flex items-center gap-1">
              <span className="size-2 rounded-full bg-purple-300" /> মোট তৈরি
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

      {/* Priority List: Rejected Questions OR Recent Questions */}
      {hasRejected ? (
        <div className="space-y-2.5">
          {rejectedQuestions.map((q) => {
            const classLabel = translateSubscriptionKey(q.className);
            const catLabel =
              getCategoryDisplayName(q.category, q.subjectId?.subjectName) ||
              q.category;

            return (
              <div
                key={q._id}
                className="p-3.5 rounded-2xl border border-rose-200/80 bg-rose-50/35 hover:bg-rose-50/60 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-1 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {q.questionUid && (
                      <span className="px-2 py-0.5 rounded-md bg-white border border-rose-200 text-rose-700 font-mono font-semibold text-[11px]">
                        #{q.questionUid}
                      </span>
                    )}
                    <span className="text-slate-700 font-medium">
                      {classLabel}
                    </span>
                    {q.subjectId?.subjectName && (
                      <>
                        <span className="text-slate-400">•</span>
                        <span className="text-slate-600">
                          {q.subjectId.subjectName}
                        </span>
                      </>
                    )}
                    <span className="text-slate-400">•</span>
                    <span className="text-[#720A7B]">{catLabel}</span>
                  </div>

                  {q.snippet && (
                    <p className="text-xs text-slate-700 truncate">
                      {q.snippet}
                    </p>
                  )}

                  <p className="text-[11px] text-rose-700 bg-white/80 border border-rose-200/70 rounded-lg px-2.5 py-1 inline-block max-w-full truncate">
                    <strong>কারণ:</strong>{" "}
                    {q.rejectionReason || "নির্দিষ্ট কারণ উল্লেখ করা হয়নি"}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    navigate("/dashboard/add-question", {
                      state: { editQuestion: q },
                    })
                  }
                  className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-medium inline-flex items-center gap-1.5 shadow-sm transition cursor-pointer shrink-0 self-start sm:self-center"
                >
                  <Edit3 className="size-3.5" />
                  সংশোধন করুন
                </button>
              </div>
            );
          })}
        </div>
      ) : recentQuestions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-purple-200 bg-purple-50/30 p-6 sm:p-8 text-center space-y-3">
          <p className="text-sm font-semibold text-slate-800">
            আপনার প্রথম প্রশ্ন তৈরি শুরু করুন
          </p>
          <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
            আপনি এখনো কোনো প্রশ্ন যোগ করেননি। নতুন প্রশ্ন তৈরি করলে এখানে আপনার উৎপাদনশীলতা ও অনুমোদনের ধারা দেখাবে।
          </p>
          <Link
            to="/dashboard/add-question"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#720A7B] to-[#900EB0] text-white text-xs shadow-sm hover:opacity-95 transition"
          >
            <PlusCircle className="size-4" />
            নতুন প্রশ্ন যোগ করুন
          </Link>
        </div>
      ) : (
        <div className="space-y-2">
          {recentQuestions.map((q) => {
            const badge = STATUS_BADGES[q.status] || STATUS_BADGES.Pending;
            const StatusIcon = badge.icon;
            const classLabel = translateSubscriptionKey(q.className);
            const catLabel =
              getCategoryDisplayName(q.category, q.subjectName) || q.category;

            return (
              <div
                key={q._id}
                className="p-3 rounded-2xl border border-slate-200/80 bg-white hover:border-purple-200 transition flex items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    {q.questionUid && (
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[10px] font-semibold">
                        #{q.questionUid}
                      </span>
                    )}
                    <span className="text-xs font-medium text-slate-800">
                      {classLabel}
                    </span>
                    {q.subjectName && (
                      <span className="text-xs text-slate-500">
                        • {q.subjectName}
                      </span>
                    )}
                    <span className="text-xs text-[#720A7B]">• {catLabel}</span>
                  </div>
                  {q.snippet && (
                    <p className="text-xs text-slate-600 truncate">
                      {q.snippet}
                    </p>
                  )}
                </div>

                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] border ${badge.className}`}
                  >
                    <StatusIcon className="size-3" />
                    {badge.label}
                  </span>
                  {q.createdAt && (
                    <span className="text-[10px] text-slate-400">
                      {formatShortBanglaDate(q.createdAt)}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
