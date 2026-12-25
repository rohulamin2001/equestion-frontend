import RichTextRender from "@/components/RichTextRender";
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
import apiClient from "@/lib/apiClient";
import {
  ISSUE_TYPE_META,
  toBnNumber,
} from "@/pages/Rewards/constants/rewardConstants";
import { useMyRewardsSummary } from "@/pages/Rewards/hook/useMyRewards";
import { getCreativeSubQuestions } from "@/utils/creativeQuestionUtils";
import { getStructuredGeneralData } from "@/utils/generalQuestionUtils";
import { useMutation } from "@tanstack/react-query";
import {
  AlertTriangle,
  Award,
  Loader2,
  MessageSquare,
  Send,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const OPTION_LETTERS = ["ক", "খ", "গ", "ঘ"];
const ROMAN_LABELS = ["i.", "ii.", "iii.", "iv."];

function formatMarkLabel(part) {
  if (part === "stem") return "উদ্দীপক";
  if (part === "question") return "মূল প্রশ্ন";
  if (part === "solution") return "সমাধান/বিশ্লেষণ";
  if (part === "sub_a") return "প্রশ্ন ক";
  if (part === "sub_b") return "প্রশ্ন খ";
  if (part === "sub_c") return "প্রশ্ন গ";
  if (part === "sub_d") return "প্রশ্ন ঘ";
  if (part.startsWith("option_")) {
    const idx = Number(part.slice(7));
    return `অপশন ${OPTION_LETTERS[idx] || idx + 1}`;
  }
  if (part.startsWith("sub_")) {
    return `উপ-প্রশ্ন ${toBnNumber(Number(part.slice(4)) + 1)}`;
  }
  return part;
}

function MarkToggleButton({ partKey, markedSet, onToggle, label }) {
  const isMarked = markedSet.has(partKey);
  return (
    <button
      type="button"
      onClick={() => onToggle(partKey)}
      title={isMarked ? `${label} মার্ক সরান` : `${label} ভুল হিসেবে মার্ক করুন`}
      aria-label={`${label} ভুল হিসেবে মার্ক করুন`}
      aria-pressed={isMarked}
      className={`size-7 rounded-lg flex items-center justify-center shrink-0 cursor-pointer border transition-colors ${
        isMarked
          ? "bg-rose-600 text-white border-rose-600 hover:bg-rose-700"
          : "bg-slate-50 text-slate-500 border-slate-200 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-300"
      }`}
    >
      <AlertTriangle className="size-3.5" strokeWidth={2} />
    </button>
  );
}

export default function QuestionReportModal({
  question,
  open,
  onClose,
  onSubmitted,
}) {
  const [issueType, setIssueType] = useState("");
  const [markedParts, setMarkedParts] = useState([]);
  const [description, setDescription] = useState("");
  const [formError, setFormError] = useState("");
  const [prevQuestionId, setPrevQuestionId] = useState(null);

  const currentQuestionId = open && question?._id ? question._id : null;
  if (currentQuestionId !== prevQuestionId) {
    setPrevQuestionId(currentQuestionId);
    setIssueType("");
    setMarkedParts([]);
    setDescription("");
    setFormError("");
  }

  const { data: rewardSummary } = useMyRewardsSummary(Boolean(open));
  const pointsValues = Object.values(
    rewardSummary?.pointsByIssueType || {},
  ).filter((n) => Number.isFinite(Number(n)) && Number(n) > 0);
  const minPts = pointsValues.length ? Math.min(...pointsValues) : 2;
  const maxPts = pointsValues.length ? Math.max(...pointsValues) : 5;
  const selectedIssuePoints =
    issueType && rewardSummary?.pointsByIssueType?.[issueType]
      ? rewardSummary.pointsByIssueType[issueType]
      : null;

  const markedSet = new Set(markedParts);

  const togglePart = (key) => {
    setMarkedParts((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key],
    );
    if (formError) setFormError("");
  };

  const submitMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await apiClient.post("/question-reports", payload);
      return res.data;
    },
    onSuccess: (data) => {
      toast.success(
        data?.message || "আপনার রিপোর্ট সফলভাবে জমা দেওয়া হয়েছে।",
      );
      onSubmitted?.(question._id);
      onClose?.();
    },
    onError: (err) => {
      const msg =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        "রিপোর্ট জমা দিতে ব্যর্থ হয়েছে। আবার চেষ্টা করুন।";
      setFormError(msg);
      toast.error(msg);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!question?._id) return;
    if (!issueType) {
      setFormError("অনুগ্রহ করে সমস্যার ধরণ নির্বাচন করুন।");
      return;
    }
    const trimmed = description.trim();
    if (markedParts.length === 0 && trimmed.length < 5) {
      setFormError(
        "অন্তত একটি ভুল প্রশ্ন/অপশন [!] আইকনে মার্ক করুন অথবা কমপক্ষে ৫ অক্ষরের মতামত লিখুন।",
      );
      return;
    }
    setFormError("");
    submitMutation.mutate({
      questionId: question._id,
      issueType,
      markedParts,
      description: trimmed,
    });
  };

  const renderInteractiveQuestion = () => {
    if (!question) return null;

    if (question.category === "MCQ" && question.mcqData) {
      const mcq = question.mcqData;
      return (
        <div className="space-y-3 text-sm text-slate-800">
          {mcq.mcqType === "Contextual" && mcq.stem && (
            <div
              className={`rounded-xl border p-3 flex items-start justify-between gap-2.5 ${
                markedSet.has("stem")
                  ? "border-rose-300 bg-rose-50/50"
                  : "border-slate-200 bg-slate-50/60"
              }`}
            >
              <div className="flex-1 min-w-0 leading-relaxed">
                <span className="text-xs text-slate-500 block mb-1">
                  উদ্দীপক:
                </span>
                <RichTextRender content={mcq.stem} />
              </div>
              <MarkToggleButton
                partKey="stem"
                markedSet={markedSet}
                onToggle={togglePart}
                label="উদ্দীপক"
              />
            </div>
          )}

          <div
            className={`rounded-xl border px-3 py-2.5 flex items-center justify-between gap-2.5 ${
              markedSet.has("question")
                ? "border-rose-300 bg-rose-50/50"
                : "border-slate-200 bg-white"
            }`}
          >
            <div className="flex-1 min-w-0 leading-relaxed">
              <RichTextRender content={mcq.questionText || ""} />
              {mcq.mcqType === "MultipleCompletion" &&
                Array.isArray(mcq.statements) &&
                mcq.statements.length > 0 && (
                  <div className="space-y-1 pl-4 mt-2 text-slate-700">
                    {mcq.statements.map((st, idx) => (
                      <div key={idx} className="flex gap-1.5 items-start">
                        <span className="shrink-0 text-slate-500">
                          {ROMAN_LABELS[idx] || `${idx + 1}.`}
                        </span>
                        <RichTextRender
                          content={st}
                          inline
                          className="inline-block"
                        />
                      </div>
                    ))}
                    <div className="mt-1.5 text-slate-800">
                      নিচের কোনটি সঠিক?
                    </div>
                  </div>
                )}
            </div>
            <MarkToggleButton
              partKey="question"
              markedSet={markedSet}
              onToggle={togglePart}
              label="মূল প্রশ্ন"
            />
          </div>

          {Array.isArray(mcq.options) && mcq.options.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {mcq.options.map((opt, idx) => {
                const key = `option_${idx}`;
                const isMarked = markedSet.has(key);
                const isCorrect = Number(mcq.correctAnswer) === idx;
                return (
                  <div
                    key={key}
                    className={`rounded-xl border px-3 py-2 flex items-center justify-between gap-2 ${
                      isMarked
                        ? "border-rose-300 bg-rose-50/50"
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <span
                        className={`size-6 rounded-full flex items-center justify-center text-xs shrink-0 ${
                          isCorrect
                            ? "bg-slate-800 text-white"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {OPTION_LETTERS[idx] || idx + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <RichTextRender
                          content={opt}
                          inline
                          className="inline-block leading-relaxed"
                        />
                      </div>
                    </div>
                    <MarkToggleButton
                      partKey={key}
                      markedSet={markedSet}
                      onToggle={togglePart}
                      label={`অপশন ${OPTION_LETTERS[idx] || idx + 1}`}
                    />
                  </div>
                );
              })}
            </div>
          )}

          {mcq.explanation && (
            <div
              className={`rounded-xl border p-3 flex items-start justify-between gap-2.5 text-xs sm:text-sm ${
                markedSet.has("solution")
                  ? "border-rose-300 bg-rose-50/50"
                  : "border-purple-200/70 bg-purple-50/40"
              }`}
            >
              <div className="flex-1 min-w-0">
                <span className="text-primary mr-1">সমাধান/বিশ্লেষণ:</span>
                <RichTextRender content={mcq.explanation} inline />
              </div>
              <MarkToggleButton
                partKey="solution"
                markedSet={markedSet}
                onToggle={togglePart}
                label="সমাধান/বিশ্লেষণ"
              />
            </div>
          )}
        </div>
      );
    }

    if (question.category === "Creative" && question.creativeData) {
      const cq = question.creativeData;
      return (
        <div className="space-y-2.5 text-sm text-slate-800">
          {cq.stem && (
            <div
              className={`rounded-xl border p-3 flex items-start justify-between gap-2.5 ${
                markedSet.has("stem")
                  ? "border-rose-300 bg-rose-50/50"
                  : "border-slate-200 bg-slate-50/70"
              }`}
            >
              <div className="flex-1 min-w-0 leading-relaxed">
                <span className="text-xs text-slate-500 block mb-1">
                  উদ্দীপক:
                </span>
                <RichTextRender content={cq.stem} />
              </div>
              <MarkToggleButton
                partKey="stem"
                markedSet={markedSet}
                onToggle={togglePart}
                label="উদ্দীপক"
              />
            </div>
          )}
          {getCreativeSubQuestions(cq).map((sub) => {
            if (!sub.text) return null;
            const letterKey =
              sub.key === "cognitiveA"
                ? "sub_a"
                : sub.key === "cognitiveB"
                  ? "sub_b"
                  : sub.key === "cognitiveC"
                    ? "sub_c"
                    : "sub_d";
            const isMarked = markedSet.has(letterKey);
            return (
              <div
                key={sub.key}
                className={`rounded-xl border px-3 py-2.5 flex items-center justify-between gap-2.5 ${
                  isMarked
                    ? "border-rose-300 bg-rose-50/50"
                    : "border-slate-200 bg-white"
                }`}
              >
                <div className="flex items-start gap-2 flex-1 min-w-0 leading-relaxed">
                  <span className="shrink-0 text-slate-600 leading-relaxed">
                    {sub.label}.
                  </span>
                  <RichTextRender
                    content={sub.text}
                    inline
                    className="flex-1 min-w-0 inline-block leading-relaxed"
                  />
                </div>
                <MarkToggleButton
                  partKey={letterKey}
                  markedSet={markedSet}
                  onToggle={togglePart}
                  label={`প্রশ্ন ${sub.label}`}
                />
              </div>
            );
          })}
        </div>
      );
    }

    const parsed = getStructuredGeneralData(question.generalData);
    const hasSubQuestions =
      Array.isArray(parsed.subQuestions) && parsed.subQuestions.length > 0;

    return (
      <div className="space-y-2.5 text-sm text-slate-800">
        {parsed.stem && (
          <div
            className={`rounded-xl border p-3 flex items-start justify-between gap-2.5 ${
              markedSet.has("stem")
                ? "border-rose-300 bg-rose-50/50"
                : "border-slate-200 bg-slate-50/70"
            }`}
          >
            <div className="flex-1 min-w-0">
              <RichTextRender content={parsed.stem} />
            </div>
            <MarkToggleButton
              partKey="stem"
              markedSet={markedSet}
              onToggle={togglePart}
              label="উদ্দীপক"
            />
          </div>
        )}

        <div
          className={`rounded-xl border px-3 py-2.5 flex items-center justify-between gap-2.5 ${
            markedSet.has("question")
              ? "border-rose-300 bg-rose-50/50"
              : "border-slate-200 bg-white"
          }`}
        >
          <div className="flex-1 min-w-0">
            <RichTextRender
              content={
                hasSubQuestions
                  ? parsed.instruction || ""
                  : question.generalData?.questionText || ""
              }
            />
          </div>
          <MarkToggleButton
            partKey="question"
            markedSet={markedSet}
            onToggle={togglePart}
            label="মূল প্রশ্ন"
          />
        </div>

        {hasSubQuestions &&
          parsed.subQuestions.map((sq, idx) => {
            const key = `sub_${idx}`;
            return (
              <div
                key={key}
                className={`rounded-xl border px-3 py-2.5 flex items-center justify-between gap-2.5 ${
                  markedSet.has(key)
                    ? "border-rose-300 bg-rose-50/50"
                    : "border-slate-200 bg-white"
                }`}
              >
                <div className="flex items-start gap-2 flex-1 min-w-0 leading-relaxed">
                  <span className="shrink-0 text-slate-600 leading-relaxed">
                    {sq.identifier}
                  </span>
                  <RichTextRender
                    content={sq.text}
                    inline
                    className="flex-1 min-w-0 inline-block leading-relaxed"
                  />
                </div>
                <MarkToggleButton
                  partKey={key}
                  markedSet={markedSet}
                  onToggle={togglePart}
                  label={`উপ-প্রশ্ন ${toBnNumber(idx + 1)}`}
                />
              </div>
            );
          })}
      </div>
    );
  };

  return (
    <Dialog open={open} onOpenChange={(val) => !val && onClose?.()}>
      <DialogContent
        showCloseButton={false}
        className="max-w-2xl p-0 rounded-2xl overflow-hidden bg-white border border-slate-200 font-bengali"
      >
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 bg-white flex items-start gap-3">
          <span className="size-9 rounded-xl bg-purple-50 text-primary border border-purple-200/70 flex items-center justify-center shrink-0">
            <MessageSquare className="size-4" />
          </span>
          <div className="min-w-0">
            <DialogTitle className="text-base sm:text-lg font-medium text-slate-900">
              প্রশ্নে ভুল থাকলে রিপোর্ট করুন
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm font-normal text-slate-500 mt-0.5">
              {question?.questionUid
                ? `প্রশ্ন আইডি: #${question.questionUid} • `
                : ""}
              সঠিক রিপোর্ট প্রদান করে প্রশ্নব্যাংক সমৃদ্ধ করতে সাহায্য করুন
            </DialogDescription>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="max-h-[68vh] overflow-y-auto p-5 sm:p-6 space-y-4 bg-slate-50/40">
            {/* Reward + Instruction Banner */}
            <div className="rounded-xl border border-dashed border-purple-300 bg-purple-50/40 px-4 py-3 text-center space-y-1.5 text-xs sm:text-sm font-normal text-slate-700">
              {rewardSummary?.isSystemEnabled !== false ? (
                <p className="inline-flex flex-wrap items-center justify-center gap-1.5">
                  <Award className="size-4 text-primary shrink-0" />
                  <span>
                    সঠিক রিপোর্ট অনুমোদিত হলে পাবেন{" "}
                    <span className="font-medium text-primary">
                      {selectedIssuePoints
                        ? `${toBnNumber(selectedIssuePoints)} রিওয়ার্ড পয়েন্ট`
                        : `${toBnNumber(minPts)}–${toBnNumber(maxPts)} রিওয়ার্ড পয়েন্ট`}
                    </span>
                    ।
                  </span>
                </p>
              ) : (
                <p>
                  আপনার পাঠানো সঠিক রিপোর্ট আমাদের প্রশ্নব্যাংকের মানোন্নয়নে
                  সাহায্য করবে।
                </p>
              )}
              <p className="text-xs text-slate-500 inline-flex items-center justify-center gap-1.5 flex-wrap">
                <span>ভুল প্রশ্ন/অপশনের পাশে থাকা এই</span>
                <span className="inline-flex size-5 rounded-md border border-slate-200 bg-white text-slate-600 items-center justify-center align-middle">
                  <AlertTriangle className="size-3" strokeWidth={2} />
                </span>
                <span>আইকনে ক্লিক করে মার্ক করুন</span>
              </p>
            </div>

            {/* Interactive Question Preview */}
            {renderInteractiveQuestion()}

            {markedParts.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 text-xs font-normal">
                <span className="text-slate-500">মার্ককৃত অংশ:</span>
                {markedParts.map((part) => (
                  <span
                    key={part}
                    className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200"
                  >
                    {formatMarkLabel(part)}
                  </span>
                ))}
              </div>
            )}

            {/* Issue Type Select */}
            <div className="space-y-1.5">
              <label className="text-xs sm:text-sm font-medium text-slate-800 block">
                সমস্যার ধরণ
              </label>
              <NativeSelect
                aria-label="সমস্যার ধরণ নির্বাচন করুন"
                value={issueType}
                onChange={(e) => {
                  setIssueType(e.target.value);
                  if (formError) setFormError("");
                }}
                className="text-xs sm:text-sm font-normal"
              >
                <option value="">নির্বাচন করুন</option>
                {ISSUE_TYPE_META.map((item) => (
                  <option key={item.key} value={item.key}>
                    {item.label}
                  </option>
                ))}
              </NativeSelect>
            </div>

            {/* Description Textarea */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <label className="font-normal text-slate-600">
                  মতামত / সমাধান (সর্বোচ্চ ৫০০ অক্ষর)
                </label>
                <span className="text-xs text-slate-400 tabular-nums">
                  {toBnNumber(description.length)} / ৫০০
                </span>
              </div>
              <textarea
                rows={3}
                maxLength={500}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (formError) setFormError("");
                }}
                placeholder="মতামত/সমাধান (সর্বোচ্চ ৫০০ অক্ষর)"
                className="w-full p-3 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-normal text-slate-800 focus:border-primary focus:ring-2 focus:ring-purple-100 focus:outline-none"
              />
            </div>

            {formError && (
              <p className="text-xs sm:text-sm font-normal text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                {formError}
              </p>
            )}
          </div>

          <DialogFooter className="mt-0 px-5 sm:px-6 py-3.5 border-t border-slate-200 bg-white flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-0 gap-2">
            <DialogClose asChild>
              <ModalCancelButton className="font-normal font-bengali">
                বাতিল করুন
              </ModalCancelButton>
            </DialogClose>
            <button
              type="submit"
              disabled={submitMutation.isPending}
              className="inline-flex h-10 items-center justify-center gap-1.5 px-5 rounded-xl bg-primary text-white text-sm font-normal cursor-pointer disabled:opacity-50"
            >
              {submitMutation.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Send className="size-4" />
              )}
              রিপোর্ট সাবমিট করুন
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
