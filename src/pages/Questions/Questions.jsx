import {
  CheckCircle2,
  Eye,
  Info,
  Loader2,
  PencilLine,
  Plus,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { translateSubscriptionKey } from "../../constants/subscriptions";
import { useUserContext } from "../../context/UserContext";
import ScannerRevealPaper from "./components/ScannerRevealPaper";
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
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { userProfile } = useUserContext();
  const idsParam =
    searchParams.get("setId") || searchParams.get("setIds") || "";

  const [shouldPlayScan] = useState(() => Boolean(location.state?.justCreated));

  useEffect(() => {
    if (location.state?.justCreated) {
      navigate(`${location.pathname}${location.search}`, {
        replace: true,
        state: null,
      });
    }
  }, [location.pathname, location.search, location.state, navigate]);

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
    <div className="max-w-7xl mx-auto w-full pb-12 font-sans text-left space-y-6">
      {/* Page Title Header */}
      <div className="bg-glass-elevated border border-slate-200/60 rounded-2xl p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-lg sm:text-xl font-semibold text-slate-800 tracking-tight">
            তৈরিকৃত প্রশ্ন সেটের তালিকা
          </h1>
          <p className="text-xs sm:text-[13px] text-slate-500 font-normal">
            শ্রেণী, পরীক্ষা এবং বিষয়ভিত্তিক নমুনা প্রশ্নপত্রের তালিকা নিচে
            দেওয়া হলো।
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

      {/* Responsive Cards Grid: 1 col (sm/md), 2 cols (lg), 3 cols (xl) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {questionSets.map((set, index) => {
          const hasQuestions = set.questions && set.questions.length > 0;
          const banglaClass = translateSubscriptionKey(set.className);
          const chapterNames = formatChapterNames(
            getChapterNames(set, syllabusList),
          );

          return (
            <ScannerRevealPaper
              key={set._id}
              animate={shouldPlayScan}
              delay={Math.min(index * 0.18, 0.9)}
              className="rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-sm hover:shadow-md transition-shadow duration-300 min-h-[420px] sm:min-h-[460px] flex flex-col"
            >
              {/* ─── Clean White Question Paper Header ─── */}
              <div>
                <div className="text-center space-y-1">
                  <h2 className="text-base sm:text-[17px] font-semibold text-slate-900 leading-snug">
                    {institutionName}
                  </h2>
                  {set.examName && (
                    <p className="text-xs sm:text-[13px] text-slate-700 font-normal">
                      {set.examName}
                    </p>
                  )}
                  <p className="text-xs sm:text-[13px] text-slate-700 font-normal">
                    {banglaClass}
                  </p>
                  <p className="text-xs sm:text-[13px] text-slate-700 font-normal">
                    {set.subjectName}
                  </p>
                  {chapterNames && (
                    <p
                      className="text-xs text-slate-600 font-normal line-clamp-2"
                      title={chapterNames}
                    >
                      অধ্যায়: {chapterNames}
                    </p>
                  )}
                </div>

                {/* Time & Total Marks Row */}
                <div className="mt-3.5 pt-2.5 border-t border-slate-300/80 flex items-center justify-between text-xs sm:text-[13px] text-slate-800 font-normal">
                  <span>সময়: {getExamTime(set.category, set.totalMarks)}</span>
                  <span>পূর্ণমান: {toBnNumber(set.totalMarks)}</span>
                </div>

                {/* Instructions */}
                <p className="mt-2.5 text-center text-xs text-slate-600 font-normal leading-relaxed">
                  {set.instructionsText ||
                    "প্রশ্নপত্রে কোনো প্রকার দাগ/চিহ্ন দেওয়া যাবে না।"}
                </p>
              </div>

              {/* ─── Centered Status & Actions inside White Paper ─── */}
              <div className="flex-1 flex flex-col items-center justify-center py-8 sm:py-10 text-center">
                {!hasQuestions ? (
                  <div className="space-y-3 flex flex-col items-center">
                    <div className="inline-flex items-center gap-1.5 text-sm text-slate-800 font-normal">
                      <CheckCircle2
                        className="size-4 text-emerald-600 shrink-0"
                        aria-hidden="true"
                      />
                      <span>প্রশ্নসেট তৈরি হয়েছে!</span>
                    </div>
                    <p className="text-xs text-slate-500 font-normal leading-relaxed max-w-[260px]">
                      নিচের বাটনে ক্লিক করে ডেটাবেজ থেকে প্রশ্ন যুক্ত করুন
                    </p>
                    <button
                      type="button"
                      onClick={() => handleOpenSelectPage(set._id)}
                      className="mt-1 px-7 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full text-sm sm:text-[15px] font-normal transition-all shadow-sm hover:shadow cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
                    >
                      প্রশ্ন যুক্ত করুন
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3 flex flex-col items-center w-full">
                    <div className="inline-flex items-center gap-1.5 text-sm text-slate-800 font-normal">
                      <CheckCircle2
                        className="size-4 text-emerald-600 shrink-0"
                        aria-hidden="true"
                      />
                      <span>প্রশ্নপত্র প্রস্তুত</span>
                    </div>
                    <p className="text-xs text-slate-500 font-normal">
                      মোট {toBnNumber(set.questions.length)} টি প্রশ্ন যুক্ত আছে
                    </p>

                    <div className="pt-2 grid grid-cols-2 gap-2.5 w-full max-w-[260px]">
                      <button
                        type="button"
                        onClick={() => handleOpenSelectPage(set._id)}
                        className="w-full min-h-[38px] py-2 px-4 bg-slate-100 hover:bg-slate-200/80 text-slate-700 rounded-full text-xs font-normal transition-all flex items-center justify-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--purple-500)] focus-visible:ring-offset-2"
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
                        className="w-full min-h-[38px] py-2 px-4 bg-gradient-to-r from-[var(--purple-700)] to-[var(--purple-600)] hover:from-[var(--purple-800)] hover:to-[var(--purple-700)] text-white rounded-full text-xs font-normal transition-all flex items-center justify-center gap-1.5 shadow-sm shadow-[var(--purple-600)]/20 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--purple-500)] focus-visible:ring-offset-2"
                      >
                        <Eye className="size-3.5" aria-hidden="true" />
                        <span>প্রিভিউ</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </ScannerRevealPaper>
          );
        })}
      </div>
    </div>
  );
}
