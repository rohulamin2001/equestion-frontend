import { ModalCancelButton } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { NativeSelect } from "@/components/ui/native-select";
import { useUserContext } from "@/context/UserContext";
import QuestionBodyContent from "@/pages/Questions/components/select/QuestionBodyContent";
import {
  ISSUE_TYPE_META,
  formatBnDateTime,
  toBnNumber,
} from "@/pages/Rewards/constants/rewardConstants";
import {
  AlertTriangle,
  Award,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  Flag,
  Loader2,
  RotateCcw,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { useQuestionReports } from "./hook/useQuestionReports";

const ISSUE_LABEL_MAP = Object.fromEntries(
  ISSUE_TYPE_META.map((item) => [item.key, item.label]),
);

const STATUS_META = {
  Pending: {
    label: "অপেক্ষমাণ",
    cls: "bg-amber-50 text-amber-800 border-amber-200",
  },
  Reviewed: {
    label: "পর্যালোচিত",
    cls: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  Resolved: {
    label: "সমাধানকৃত",
    cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  Rejected: {
    label: "বাতিল",
    cls: "bg-rose-50 text-rose-700 border-rose-200",
  },
};

const REWARD_STATUS_META = {
  PENDING_REVIEW: {
    label: "পয়েন্ট সিদ্ধান্ত বাকি",
    cls: "bg-slate-50 text-slate-600 border-slate-200",
  },
  AWARDED: {
    label: "পয়েন্ট প্রদত্ত",
    cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  NOT_AWARDED_DUPLICATE: {
    label: "ডুপ্লিকেট (পয়েন্ট নয়)",
    cls: "bg-amber-50 text-amber-800 border-amber-200",
  },
  NOT_AWARDED_CAP: {
    label: "দৈনিক সীমা শেষ",
    cls: "bg-amber-50 text-amber-800 border-amber-200",
  },
  NOT_AWARDED_SYSTEM_DISABLED: {
    label: "সিস্টেম বন্ধ ছিল",
    cls: "bg-slate-100 text-slate-600 border-slate-200",
  },
  NOT_ELIGIBLE: {
    label: "অযোগ্য (পয়েন্ট নয়)",
    cls: "bg-rose-50 text-rose-700 border-rose-200",
  },
  AWARD_FAILED: {
    label: "অ্যাওয়ার্ড ব্যর্থ",
    cls: "bg-rose-50 text-rose-700 border-rose-200",
  },
};

const BN_LETTERS = ["ক", "খ", "গ", "ঘ", "ঙ", "চ"];
function formatPartBn(part) {
  if (part === "stem") return "উদ্দীপক";
  if (part === "question") return "মূল প্রশ্ন";
  if (part === "solution") return "সমাধান/বিশ্লেষণ";
  if (part === "sub_a") return "প্রশ্ন ক";
  if (part === "sub_b") return "প্রশ্ন খ";
  if (part === "sub_c") return "প্রশ্ন গ";
  if (part === "sub_d") return "প্রশ্ন ঘ";
  if (part.startsWith("option_")) {
    const idx = Number(part.slice(7));
    return `অপশন ${BN_LETTERS[idx] || idx + 1}`;
  }
  if (part.startsWith("sub_")) {
    return `উপ-প্রশ্ন ${toBnNumber(Number(part.slice(4)) + 1)}`;
  }
  return part;
}

export default function QuestionReports() {
  const { userProfile, role } = useUserContext();
  const canOpenBank = ["Super Admin", "Admin"].includes(
    role || userProfile?.role,
  );
  const {
    stats,
    reports,
    pagination,
    rewardSettings,
    isLoading,
    isError,
    refetch,
    page,
    setPage,
    filters,
    updateFilter,
    resetFilters,
    updateStatusMutation,
  } = useQuestionReports();

  const [expandedQuestionIds, setExpandedQuestionIds] = useState({});
  const [copiedReportId, setCopiedReportId] = useState(null);
  const copyTimerRef = useRef(null);
  const [reviewTarget, setReviewTarget] = useState(null);
  const [reviewForm, setReviewForm] = useState({
    status: "Resolved",
    adminNote: "",
    isDuplicate: false,
  });

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopyQuestionUid = async (reportId, uid) => {
    if (!uid) return;
    try {
      await navigator.clipboard.writeText(uid);
      setCopiedReportId(reportId);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedReportId(null), 1500);
      toast.success(`প্রশ্ন আইডি #${uid} কপি করা হয়েছে`);
    } catch {
      toast.error("প্রশ্ন আইডি কপি করা যায়নি");
    }
  };

  const openReviewModal = (report, defaultStatus = "Resolved") => {
    setReviewTarget(report);
    setReviewForm({
      status: defaultStatus,
      adminNote: report.adminNote || "",
      isDuplicate: Boolean(report.priorAwardedReportId),
    });
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewTarget) return;
    try {
      await updateStatusMutation.mutateAsync({
        id: reviewTarget._id,
        status: reviewForm.status,
        adminNote: reviewForm.adminNote.trim(),
        isDuplicate:
          reviewForm.status === "Resolved" && reviewForm.isDuplicate,
        duplicateOfReportId:
          reviewForm.status === "Resolved" && reviewForm.isDuplicate
            ? reviewTarget.priorAwardedReportId || null
            : null,
      });
      setReviewTarget(null);
    } catch {
      // handled by mutation toast
    }
  };

  const statCards = [
    { label: "মোট রিপোর্ট", value: stats.total, statusVal: "" },
    { label: "অপেক্ষমাণ", value: stats.pending, statusVal: "Pending" },
    { label: "সমাধানকৃত", value: stats.resolved, statusVal: "Resolved" },
    { label: "বাতিল", value: stats.rejected, statusVal: "Rejected" },
    { label: "পয়েন্ট প্রদত্ত", value: stats.awarded, statusVal: null },
  ];

  return (
    <div className="space-y-6 w-full max-w-6xl mx-auto pb-10 font-bengali">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="size-10 sm:size-11 rounded-xl bg-purple-50 text-primary border border-purple-200/70 flex items-center justify-center shrink-0">
            <Flag className="size-5" />
          </span>
          <div>
            <h1 className="text-lg sm:text-2xl font-semibold text-slate-900">
              প্রশ্ন রিপোর্টসমূহ
            </h1>
            <p className="text-xs sm:text-sm font-normal text-slate-500 mt-0.5">
              সাবস্ক্রাইবারদের পাঠানো ভুল রিপোর্ট যাচাই, ডুপ্লিকেট শনাক্তকরণ ও
              রিওয়ার্ড পয়েন্ট অনুমোদন
            </p>
          </div>
        </div>
        {rewardSettings?.isSystemEnabled === false && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-normal text-amber-800">
            <AlertTriangle className="size-3.5" />
            রিওয়ার্ড সিস্টেম বন্ধ আছে
          </span>
        )}
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {statCards.map((card) => (
          <button
            key={card.label}
            type="button"
            disabled={card.statusVal === null}
            onClick={() =>
              card.statusVal !== null && updateFilter("status", card.statusVal)
            }
            className={`text-left bg-white border rounded-2xl p-4 ${
              card.statusVal !== null ? "cursor-pointer" : "cursor-default"
            } ${
              card.statusVal !== null && filters.status === card.statusVal
                ? "border-primary bg-purple-50/30"
                : "border-slate-200"
            }`}
          >
            <p className="text-xs sm:text-sm font-normal text-slate-500">
              {card.label}
            </p>
            <p className="text-2xl font-semibold text-slate-900 mt-1 tabular-nums">
              {toBnNumber(card.value)}
            </p>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        <input
          type="text"
          value={filters.search}
          onChange={(e) => updateFilter("search", e.target.value)}
          placeholder="প্রশ্ন UID বা মন্তব্য খুঁজুন..."
          className="h-10 px-3 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-normal text-slate-800"
        />
        <NativeSelect
          aria-label="স্ট্যাটাস ফিল্টার"
          value={filters.status}
          onChange={(e) => updateFilter("status", e.target.value)}
          className="text-xs sm:text-sm font-normal"
        >
          <option value="">সকল স্ট্যাটাস</option>
          <option value="Pending">অপেক্ষমাণ</option>
          <option value="Reviewed">পর্যালোচিত</option>
          <option value="Resolved">সমাধানকৃত</option>
          <option value="Rejected">বাতিল</option>
        </NativeSelect>
        <NativeSelect
          aria-label="সমস্যার ধরণ ফিল্টার"
          value={filters.issueType}
          onChange={(e) => updateFilter("issueType", e.target.value)}
          className="text-xs sm:text-sm font-normal"
        >
          <option value="">সকল সমস্যার ধরণ</option>
          {ISSUE_TYPE_META.map((item) => (
            <option key={item.key} value={item.key}>
              {item.label}
            </option>
          ))}
        </NativeSelect>
        <div className="flex items-center gap-2">
          <NativeSelect
            aria-label="রিওয়ার্ড স্ট্যাটাস ফিল্টার"
            value={filters.rewardStatus}
            onChange={(e) => updateFilter("rewardStatus", e.target.value)}
            className="text-xs sm:text-sm font-normal"
          >
            <option value="">সকল রিওয়ার্ড অবস্থা</option>
            {Object.entries(REWARD_STATUS_META).map(([key, meta]) => (
              <option key={key} value={key}>
                {meta.label}
              </option>
            ))}
          </NativeSelect>
          {(filters.status ||
            filters.issueType ||
            filters.rewardStatus ||
            filters.search) && (
            <button
              type="button"
              onClick={resetFilters}
              className="px-2.5 h-10 rounded-xl border border-slate-200 bg-white text-xs text-slate-600 shrink-0 cursor-pointer"
              title="রিসেট"
            >
              <RotateCcw className="size-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Reports Feed */}
      {isLoading ? (
        <div className="bg-white border border-slate-200 rounded-2xl py-16 flex items-center justify-center gap-2 text-slate-500 text-sm">
          <Loader2 className="size-5 animate-spin text-primary" />
          <span>রিপোর্ট লোড হচ্ছে...</span>
        </div>
      ) : isError ? (
        <div className="bg-white border border-rose-200 rounded-2xl p-8 text-center space-y-2">
          <p className="text-sm text-rose-700">রিপোর্ট লোড করতে ব্যর্থ হয়েছে।</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="px-4 py-2 rounded-xl border border-rose-300 bg-white text-xs text-rose-700 cursor-pointer"
          >
            আবার চেষ্টা করুন
          </button>
        </div>
      ) : reports.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-200 rounded-2xl p-12 text-center text-sm font-normal text-slate-500">
          বর্তমান ফিল্টারে কোনো প্রশ্ন রিপোর্ট পাওয়া যায়নি।
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((report) => {
            const stMeta = STATUS_META[report.status] || STATUS_META.Pending;
            const rwMeta =
              REWARD_STATUS_META[report.rewardStatus] ||
              REWARD_STATUS_META.PENDING_REVIEW;
            const isExpanded = Boolean(expandedQuestionIds[report._id]);
            const qDoc =
              report.questionId && typeof report.questionId === "object"
                ? report.questionId
                : null;

            return (
              <div
                key={report._id}
                className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3"
              >
                {/* Top Meta Row */}
                <div className="flex flex-wrap items-start justify-between gap-2.5 border-b border-slate-100 pb-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      <span
                        className={`px-2.5 py-0.5 rounded-full border ${stMeta.cls}`}
                      >
                        {stMeta.label}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-purple-50 text-primary border border-purple-200/70">
                        {ISSUE_LABEL_MAP[report.issueType] || report.issueType}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border ${rwMeta.cls}`}
                      >
                        <Award className="size-3" />
                        {rwMeta.label}
                        {report.rewardStatus === "AWARDED" &&
                        report.rewardPointsAwarded > 0
                          ? ` (+${toBnNumber(report.rewardPointsAwarded)})`
                          : ""}
                      </span>
                      {report.questionUid && (
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyQuestionUid(
                              report._id,
                              report.questionUid,
                            )
                          }
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-700 border border-slate-200 font-sans font-normal cursor-pointer transition select-none"
                          title="প্রশ্ন আইডি কপি করতে ক্লিক করুন"
                          aria-label={`প্রশ্ন আইডি ${report.questionUid} কপি করুন`}
                        >
                          <span>#{report.questionUid}</span>
                          {copiedReportId === report._id ? (
                            <Check className="size-3 text-emerald-600 shrink-0" />
                          ) : (
                            <Copy className="size-3 text-slate-500 shrink-0" />
                          )}
                        </button>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm font-normal text-slate-600">
                      রিপোর্টার:{" "}
                      <span className="text-slate-900">
                        {report.reporterId?.fullName || "সাবস্ক্রাইবার"}
                      </span>{" "}
                      ({report.reporterId?.phoneNumber || "—"}) •{" "}
                      <span className="text-slate-500">
                        {formatBnDateTime(report.createdAt)}
                      </span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    {qDoc && (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedQuestionIds((prev) => ({
                            ...prev,
                            [report._id]: !prev[report._id],
                          }))
                        }
                        className="inline-flex h-8 items-center gap-1 px-3 rounded-lg border border-slate-200 bg-white text-xs font-normal text-slate-700 cursor-pointer"
                      >
                        <Eye className="size-3.5" />
                        {isExpanded ? "প্রশ্ন লুকান" : "প্রশ্ন দেখুন"}
                      </button>
                    )}
                    {canOpenBank && report.questionUid && (
                      <Link
                        to={`/dashboard/bank?search=${encodeURIComponent(report.questionUid)}`}
                        className="inline-flex h-8 items-center gap-1 px-3 rounded-lg border border-purple-200 bg-purple-50 text-xs font-normal text-primary"
                      >
                        প্রশ্নব্যাংকে খুঁজুন
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        openReviewModal(
                          report,
                          report.status === "Pending"
                            ? "Resolved"
                            : report.status,
                        )
                      }
                      className="inline-flex h-8 items-center gap-1 px-3 rounded-lg bg-primary text-white text-xs font-normal cursor-pointer"
                    >
                      <CheckCircle2 className="size-3.5" />
                      সিদ্ধান্ত নিন
                    </button>
                  </div>
                </div>

                {/* Marked Parts + Description */}
                {Array.isArray(report.markedParts) &&
                  report.markedParts.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      <span className="text-slate-500">মার্ককৃত অংশ:</span>
                      {report.markedParts.map((part) => (
                        <span
                          key={part}
                          className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200"
                        >
                          {formatPartBn(part)}
                        </span>
                      ))}
                    </div>
                  )}

                {report.description && (
                  <p className="text-xs sm:text-sm font-normal text-slate-700 bg-slate-50 border border-slate-200/80 rounded-xl px-3.5 py-2.5">
                    {report.description}
                  </p>
                )}

                {report.priorAwardedReportId &&
                  report.rewardStatus === "PENDING_REVIEW" && (
                    <div className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 flex items-center gap-2">
                      <AlertTriangle className="size-3.5 shrink-0" />
                      <span>
                        এই প্রশ্নে ইতিমধ্যে আরেকটি অনুমোদিত রিপোর্টে পয়েন্ট
                        দেওয়া হয়েছে — একই ভুল হলে নিচে ডুপ্লিকেট হিসেবে চিহ্নিত
                        করুন।
                      </span>
                    </div>
                  )}

                {report.adminNote && (
                  <p className="text-xs font-normal text-slate-500">
                    অ্যাডমিন নোট: {report.adminNote}
                    {report.resolvedBy?.fullName
                      ? ` (${report.resolvedBy.fullName})`
                      : ""}
                  </p>
                )}

                {isExpanded && qDoc && (
                  <div className="border-t border-slate-100 pt-3">
                    <QuestionBodyContent question={qDoc} isAnswerVisible />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {pagination.pages > 1 && (
        <div className="flex items-center justify-between text-xs sm:text-sm text-slate-600">
          <span>
            পৃষ্ঠা {toBnNumber(page)} / {toBnNumber(pagination.pages)} (মোট{" "}
            {toBnNumber(pagination.total)})
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3.5 py-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40 cursor-pointer"
            >
              পূর্ববর্তী
            </button>
            <button
              type="button"
              disabled={page >= pagination.pages}
              onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
              className="px-3.5 py-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40 cursor-pointer"
            >
              পরবর্তী
            </button>
          </div>
        </div>
      )}

      {/* Review Decision Modal */}
      <Dialog
        open={Boolean(reviewTarget)}
        onOpenChange={(val) => !val && setReviewTarget(null)}
      >
        <DialogContent
          showCloseButton={false}
          className="max-w-lg p-0 rounded-2xl overflow-hidden bg-white border border-slate-200 font-bengali"
        >
          <div className="px-6 py-4 border-b border-slate-200 bg-white">
            <DialogTitle className="text-base sm:text-lg font-medium text-slate-900">
              রিপোর্ট যাচাই ও সিদ্ধান্ত
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm font-normal text-slate-500 mt-0.5">
              সমাধানকৃত করলে নিয়ম অনুযায়ী স্বয়ংক্রিয়ভাবে রিওয়ার্ড পয়েন্ট যুক্ত
              হবে (ডুপ্লিকেট বা সীমা অতিক্রম না হলে)।
            </DialogDescription>
          </div>

          <form onSubmit={handleReviewSubmit}>
            <div className="p-6 space-y-4 text-sm">
              <div className="space-y-1.5">
                <label className="text-xs sm:text-sm font-normal text-slate-600 block">
                  সিদ্ধান্ত / স্ট্যাটাস
                </label>
                <NativeSelect
                  aria-label="রিপোর্ট স্ট্যাটাস নির্বাচন"
                  value={reviewForm.status}
                  onChange={(e) =>
                    setReviewForm((prev) => ({
                      ...prev,
                      status: e.target.value,
                    }))
                  }
                  className="text-xs sm:text-sm font-normal"
                >
                  <option value="Resolved">সমাধানকৃত (Resolved)</option>
                  <option value="Reviewed">পর্যালোচনাধীন (Reviewed)</option>
                  <option value="Rejected">বাতিল (Rejected — পয়েন্ট নয়)</option>
                </NativeSelect>
              </div>

              {reviewForm.status === "Resolved" &&
                reviewTarget &&
                reviewTarget.rewardStatus !== "AWARDED" && (
                  <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer text-xs sm:text-sm">
                    <input
                      type="checkbox"
                      checked={reviewForm.isDuplicate}
                      onChange={(e) =>
                        setReviewForm((prev) => ({
                          ...prev,
                          isDuplicate: e.target.checked,
                        }))
                      }
                      className="size-4 mt-0.5 accent-[#720A7B]"
                    />
                    <span className="text-slate-700 font-normal">
                      এটি আগের কোনো রিপোর্টের{" "}
                      <span className="font-medium">ডুপ্লিকেট ভুল</span> (সমাধান
                      হলেও দ্বিতীয়বার পয়েন্ট দেওয়া হবে না)। আনচেক থাকলে{" "}
                      <span className="font-medium text-primary">
                        +{toBnNumber(reviewTarget.suggestedPoints || 0)} পয়েন্ট
                      </span>{" "}
                      প্রদান করা হবে।
                    </span>
                  </label>
                )}

              <div className="space-y-1.5">
                <label className="text-xs sm:text-sm font-normal text-slate-600 block">
                  অ্যাডমিন নোট (ঐচ্ছিক, সর্বোচ্চ ৫০০ অক্ষর)
                </label>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={reviewForm.adminNote}
                  onChange={(e) =>
                    setReviewForm((prev) => ({
                      ...prev,
                      adminNote: e.target.value,
                    }))
                  }
                  placeholder="যেমন: বানান সংশোধন করা হয়েছে / ডুপ্লিকেট রিপোর্ট / ভুল অভিযোগ..."
                  className="w-full p-3 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-normal text-slate-800"
                />
              </div>
            </div>

            <DialogFooter className="mt-0 px-6 py-3.5 border-t border-slate-200 bg-white flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-0 gap-2">
              <DialogClose asChild>
                <ModalCancelButton className="font-normal font-bengali">
                  বাতিল করুন
                </ModalCancelButton>
              </DialogClose>
              <button
                type="submit"
                disabled={updateStatusMutation.isPending}
                className="inline-flex h-10 items-center justify-center gap-1.5 px-5 rounded-xl bg-primary text-white text-sm font-normal cursor-pointer disabled:opacity-50"
              >
                {updateStatusMutation.isPending && (
                  <Loader2 className="size-4 animate-spin" />
                )}
                সিদ্ধান্ত সংরক্ষণ করুন
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
