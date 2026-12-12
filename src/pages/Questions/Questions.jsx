import {
  CheckCircle2,
  Clock,
  Eye,
  FilePlus2,
  FileText,
  Info,
  Loader2,
  PencilLine,
  Plus,
} from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { getCategoryDisplayName } from "../../constants/categories";
import { translateSubscriptionKey } from "../../constants/subscriptions";
import { useUserContext } from "../../context/UserContext";
import { useQuestions } from "./hook/useQuestions";
import { getChapterNames, toBnNumber } from "./utils/questionUtils.js";

const getExamTime = (category, totalMarks) => {
  const marks = parseInt(totalMarks, 10) || 100;
  let totalMinutes;

  if (category === "MCQ") {
    totalMinutes = marks;
  } else if (category === "Creative") {
    totalMinutes = Math.round(marks * 2.15);
  } else {
    totalMinutes = Math.round(marks * 1.5);
  }

  let roundedMinutes = Math.round(totalMinutes / 5) * 5;
  if (roundedMinutes === 0 && totalMinutes > 0) {
    roundedMinutes = 5;
  }

  const hours = Math.floor(roundedMinutes / 60);
  const minutes = roundedMinutes % 60;

  if (hours === 0) {
    return `${toBnNumber(minutes)} মিনিট`;
  }
  if (minutes === 0) {
    return `${toBnNumber(hours)} ঘণ্টা`;
  }
  return `${toBnNumber(hours)} ঘণ্টা ${toBnNumber(minutes)} মিনিট`;
};

const formatChapterNames = (rawChapters) =>
  rawChapters ? rawChapters.replace(/^অধ্যায়:\s*/u, "").trim() : "";

export default function Questions() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { userProfile } = useUserContext();
  const idsParam =
    searchParams.get("setId") || searchParams.get("setIds") || "";

  const { questionSets, loadingSets, syllabusList } = useQuestions();

  if (loadingSets) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center space-y-3 font-sans">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--purple-600)]" />
        <p className="text-xs text-slate-500 font-normal">
          প্রশ্নপত্র লোড হচ্ছে...
        </p>
      </div>
    );
  }

  if (questionSets.length === 0) {
    return (
      <div className="bg-white/95 border border-slate-200/80 p-10 text-center rounded-2xl max-w-md mx-auto mt-12 font-sans shadow-sm space-y-3">
        <div className="size-12 rounded-2xl bg-[var(--purple-50)] text-[var(--purple-600)] flex items-center justify-center mx-auto">
          <Info className="size-6" aria-hidden="true" />
        </div>
        <h2 className="text-base font-semibold text-slate-800">
          কোনো প্রশ্ন সেট পাওয়া যায়নি
        </h2>
        <p className="text-xs text-slate-500 font-normal leading-relaxed">
          দয়া করে প্রশ্ন তৈরি করুন পেজ থেকে নতুন প্রশ্নসেট জেনারেট করুন।
        </p>
        <div className="pt-2">
          <Link
            to="/dashboard/generate"
            className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 bg-gradient-to-r from-[var(--purple-700)] to-[var(--purple-600)] hover:from-[var(--purple-800)] hover:to-[var(--purple-700)] text-white rounded-xl text-xs font-normal shadow-sm shadow-[var(--purple-600)]/20 transition-all"
          >
            <Plus className="size-3.5" aria-hidden="true" />
            <span>নতুন প্রশ্ন তৈরি করুন</span>
          </Link>
        </div>
      </div>
    );
  }

  const handleOpenSelectPage = (setId) => {
    navigate(`/dashboard/questions/select?setId=${setId}&setIds=${idsParam}`);
  };

  const handleOpenPreviewPage = (setId) => {
    navigate(`/dashboard/questions/preview?setId=${setId}&setIds=${idsParam}`);
  };

  const institutionName =
    userProfile?.institutionName || "সোনার বাংলা হাই স্কুল";

  return (
    <div className="max-w-5xl mx-auto w-full pb-12 font-sans text-left space-y-6">
      {/* Page Title Header */}
      <div className="bg-glass-elevated border border-slate-200/60 rounded-2xl p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-lg sm:text-xl font-semibold text-slate-800 tracking-tight">
            তৈরিকৃত প্রশ্ন সেটের তালিকা
          </h1>
          <p className="text-xs sm:text-[13px] text-slate-500 font-normal">
            শ্রেণী, পরীক্ষা এবং বিষয়ভিত্তিক নমুনা প্রশ্নপত্রের তালিকা নিচে দেওয়া হলো।
          </p>
        </div>
        <div className="flex items-center gap-2.5 self-start sm:self-auto shrink-0">
          <span className="px-3 py-1.5 rounded-xl bg-[var(--purple-50)]/80 text-[var(--purple-700)] border border-[var(--purple-100)] text-xs font-normal">
            মোট {toBnNumber(questionSets.length)} টি সেট
          </span>
          <Link
            to="/dashboard/generate"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-[var(--purple-700)] to-[var(--purple-600)] hover:from-[var(--purple-800)] hover:to-[var(--purple-700)] text-white rounded-xl text-xs font-normal shadow-sm shadow-[var(--purple-600)]/20 transition-all"
          >
            <Plus className="size-3.5" aria-hidden="true" />
            <span>নতুন প্রশ্ন</span>
          </Link>
        </div>
      </div>

      {/* Cards list */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
        {questionSets.map((set) => {
          const hasQuestions = set.questions && set.questions.length > 0;
          const banglaClass = translateSubscriptionKey(set.className);
          const chapterNames = formatChapterNames(
            getChapterNames(set, syllabusList),
          );
          const categoryLabel =
            set.category === "Combined"
              ? "সমন্বিত প্রশ্নপত্র"
              : getCategoryDisplayName(set.category, set.subjectName) ||
                set.category;

          return (
            <div
              key={set._id}
              className="group bg-white/95 border border-slate-200/80 rounded-2xl overflow-hidden shadow-[0_2px_10px_rgba(15,23,42,0.04)] hover:shadow-[0_12px_30px_rgba(144,14,176,0.09)] hover:border-purple-200/80 transition-all duration-300 flex flex-col"
            >
              {/* Subtle top brand accent */}
              <div className="h-1 w-full bg-gradient-to-r from-[var(--purple-700)] via-[var(--purple-500)] to-indigo-500/80" />

              {/* Top Meta & Status Strip */}
              <div className="px-4 sm:px-5 pt-3.5 pb-2 flex items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-[var(--purple-50)]/80 text-[var(--purple-700)] border border-[var(--purple-100)] text-[11px] font-normal truncate max-w-[60%]">
                  {categoryLabel || "প্রশ্নপত্র"}
                </span>

                {hasQuestions ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-[11px] font-normal shrink-0">
                    <CheckCircle2
                      className="size-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>প্রশ্নপত্র প্রস্তুত</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200/80 text-[11px] font-normal shrink-0">
                    <FilePlus2
                      className="size-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>প্রশ্ন যুক্ত হয়নি</span>
                  </span>
                )}
              </div>

              {/* ─── Sample Question Paper Container ─── */}
              <div className="mx-4 sm:mx-5 my-2 rounded-xl border border-slate-200/85 bg-gradient-to-b from-slate-50/60 via-white to-white p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex-1 flex flex-col justify-between">
                <div>
                  {/* Main Exam Title (Centered) */}
                  <div className="text-center space-y-1">
                    <h2 className="text-[15px] font-semibold text-slate-800 leading-snug">
                      {institutionName}
                    </h2>
                    <p className="text-[13px] text-slate-700 font-normal">
                      {set.examName}
                    </p>
                    <p className="text-xs text-slate-600 font-normal">
                      {banglaClass} • বিষয়: {set.subjectName}
                    </p>
                    {chapterNames && (
                      <p
                        className="text-[11px] text-slate-500 font-normal line-clamp-2 pt-0.5"
                        title={chapterNames}
                      >
                        অধ্যায়: {chapterNames}
                      </p>
                    )}
                  </div>

                  {/* Bottom Stats: Time & Marks */}
                  <div className="mt-3.5 pt-2.5 border-t border-slate-200/80 flex items-center justify-between text-xs text-slate-700 font-normal">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock
                        className="size-3.5 text-slate-400"
                        aria-hidden="true"
                      />
                      <span>
                        সময়: {getExamTime(set.category, set.totalMarks)}
                      </span>
                    </span>
                    <span>পূর্ণমান: {toBnNumber(set.totalMarks)}</span>
                  </div>

                  {/* Instructions Text Bar */}
                  <div className="mt-2.5 pt-2 border-t border-dashed border-slate-200/80 text-center text-[11px] text-slate-500 font-normal leading-relaxed">
                    {set.instructionsText ||
                      "প্রশ্নপত্রে কোনো প্রকার দাগ/চিহ্ন দেওয়া যাবে না।"}
                  </div>
                </div>

                {/* Question Count / Specimen Footer inside paper */}
                <div className="mt-3.5 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] font-normal">
                  {hasQuestions ? (
                    <>
                      <span className="inline-flex items-center gap-1.5 text-slate-500">
                        <FileText
                          className="size-3.5 text-[var(--purple-600)]"
                          aria-hidden="true"
                        />
                        <span>নমুনা প্রশ্নপত্র</span>
                      </span>
                      <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700">
                        মোট {toBnNumber(set.questions.length)} টি প্রশ্ন যুক্ত আছে
                      </span>
                    </>
                  ) : (
                    <span className="w-full text-center text-slate-400">
                      ডেটাবেজ থেকে প্রশ্ন যুক্ত করলে নমুনা প্রশ্নপত্র প্রস্তুত হবে
                    </span>
                  )}
                </div>
              </div>

              {/* ─── Card Action Footer ─── */}
              <div className="mt-auto px-4 sm:px-5 py-3.5 bg-slate-50/75 border-t border-slate-100">
                {!hasQuestions ? (
                  <button
                    type="button"
                    onClick={() => handleOpenSelectPage(set._id)}
                    className="w-full min-h-[40px] py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-normal transition-all duration-200 flex items-center justify-center gap-1.5 shadow-sm shadow-emerald-600/15 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
                  >
                    <FilePlus2 className="size-4" aria-hidden="true" />
                    <span>প্রশ্ন যুক্ত করুন</span>
                  </button>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleOpenSelectPage(set._id)}
                      className="w-full min-h-[40px] py-2.5 px-3 bg-white hover:bg-slate-100/80 text-slate-700 border border-slate-200/90 hover:border-slate-300 rounded-xl text-xs font-normal transition-all duration-200 flex items-center justify-center gap-1.5 shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--purple-500)] focus-visible:ring-offset-2"
                    >
                      <PencilLine
                        className="size-3.5 text-slate-500"
                        aria-hidden="true"
                      />
                      <span>সম্পাদনা</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenPreviewPage(set._id)}
                      className="w-full min-h-[40px] py-2.5 px-3 bg-gradient-to-r from-[var(--purple-700)] to-[var(--purple-600)] hover:from-[var(--purple-800)] hover:to-[var(--purple-700)] text-white rounded-xl text-xs font-normal transition-all duration-200 flex items-center justify-center gap-1.5 shadow-sm shadow-[var(--purple-600)]/20 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--purple-500)] focus-visible:ring-offset-2"
                    >
                      <Eye className="size-3.5" aria-hidden="true" />
                      <span>প্রিভিউ</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
