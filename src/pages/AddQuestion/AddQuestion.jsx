import JsonCodeEditor from "@/components/CodeEditor/JsonCodeEditor";
import Editor from "@/components/Editor";
import RichTextRender from "@/components/RichTextRender";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  RippleButton,
  RippleButtonRipples,
} from "@/components/ui/ripple-button";
import { getCategoryJsonPlaceholder } from "@/constants/categoryJsonSamples";
import { isGroupEnabledClass } from "@/constants/classes";
import { validateCategoryQuestionsJson } from "@/lib/jsonQuestionValidator";
import {
  AlertCircle,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardPaste,
  Copy,
  Database,
  FileText,
  HelpCircle,
  Layers3,
  Loader2,
  Pencil,
  Plus,
  Save,
  Search,
  Sparkles,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import BulkImportModal from "./components/BulkImportModal";
import QuestionImageSlot from "./components/QuestionImageSlot";
import SmartJsonPreviewCards from "./components/SmartJsonPreviewCards";
import {
  CATEGORIES_MAP,
  getCategoryDisplayName,
  isEnglishSubject,
} from "@/constants/categories";
import {
  CLASSES_MAP,
  DIFFICULTY_MAP,
  LEVEL_LABELS,
  TYPE_LABELS,
  useAddQuestion,
} from "./hook/useAddQuestion";

const stripHtml = (html) => {
  if (!html) return "";
  try {
    const doc = new DOMParser().parseFromString(html, "text/html");
    const text = doc.body.textContent || doc.body.innerText || "";
    return text.replace(/\u00a0/g, " ").trim();
  } catch {
    return html
      .replace(/<[^>]*>/g, "")
      .replace(/&nbsp;/g, " ")
      .trim();
  }
};

const getFormattedTagValue = (val) => {
  if (!val) return "";
  if (Array.isArray(val)) {
    return val
      .map((item) => (item != null ? String(item).trim() : ""))
      .filter(Boolean)
      .join(", ");
  }
  return String(val).trim();
};

const getJsonPlaceholder = (category, subType = "All") => {
  return getCategoryJsonPlaceholder(category, subType);
};

const OPTION_LETTERS = ["ক", "খ", "গ", "ঘ"];

function extractFirstImageSrc(html) {
  if (!html || typeof html !== "string") return "";
  const match = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  return match ? match[1] : "";
}

function extractTextFromOption(html = "") {
  if (!html || typeof html !== "string") return "";
  let clean = html.replace(/<img[^>]*>/gi, "");
  clean = clean.replace(/<br\s*\/?>/gi, " ");
  clean = clean.replace(/<\/p>\s*<p[^>]*>/gi, " ");
  clean = clean.replace(/<\/?p[^>]*>/gi, "");
  clean = clean.replace(/&nbsp;/g, " ");
  return clean.trim();
}

function buildOptionHtml(text = "", imagePath = "") {
  const cleanText = (text || "").trim();
  const imgTag = imagePath
    ? `<img src="${imagePath}" class="question-image max-w-full my-1 object-contain inline-block" alt="চিত্র" />`
    : "";
  if (cleanText && imgTag) {
    return `<p>${cleanText} ${imgTag}</p>`;
  }
  if (imgTag) {
    return `<p>${imgTag}</p>`;
  }
  if (cleanText) {
    return `<p>${cleanText}</p>`;
  }
  return "";
}

export default function AddQuestion() {
  const [schoolSearchQuery, setSchoolSearchQuery] = useState("");
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [jsonMcqSubType, setJsonMcqSubType] = useState("All");
  const [copiedTopics, setCopiedTopics] = useState(false);
  const [showStemEditor, setShowStemEditor] = useState(false);

  const handlePasteFromClipboard = async () => {
    try {
      if (!navigator.clipboard || !navigator.clipboard.readText) {
        toast.error(
          "আপনার ব্রাউজারে অটো-পেস্ট সাপোর্ট করে না। দয়া করে ম্যানুয়ালি (Ctrl+V) পেস্ট করুন।",
        );
        return;
      }
      const text = await navigator.clipboard.readText();
      if (!text || !text.trim()) {
        toast.error("ক্লিপবোর্ডে কোনো টেক্সট পাওয়া যায়নি!");
        return;
      }
      qm.setRawPastedJsonText(text);
      toast.success("ক্লিপবোর্ড থেকে JSON পেস্ট করা হয়েছে! 📋");
    } catch (err) {
      console.error("Clipboard read error:", err);
      toast.error(
        "ক্লিপবোর্ড পারমিশন মেলেনি। দয়া করে ম্যানুয়ালি (Ctrl+V) পেস্ট করুন।",
      );
    }
  };
  const {
    qm,
    navigate,
    activeDropdown,
    setActiveDropdown,
    showStep2Error,
    formActiveTypes,
    formActiveLevels,
    formActiveClasses,
    handleFormTypeChange,
    handleFormLevelChange,
    isStep1Valid,
    handleNextStep,
    handlePrevStep,
    handleStepClick,
    handleChapterSelect,
    handleTopicToggle,
    activeSchools,
    activeBoards,
    activeYears,
    activeLevels,
    activeSpecialSearches,
    deleteConfirmId,
    setDeleteConfirmId,
    clientDuplicates,
    serverDuplicates,
    isCheckingServerDuplicates,
    handleRemoveDuplicateItem,
    handleRemoveAllClientDuplicates,
    handleRemoveAllServerDuplicates,
    handleRemoveAllDuplicates,
  } = useAddQuestion();

  return (
    <div className="space-y-6 pb-12 w-full font-bengali">
      {/* Bulk Import Modal */}
      <BulkImportModal
        open={showBulkModal}
        onOpenChange={setShowBulkModal}
        onSuccess={() => qm.refetchQuestions?.()}
      />

      {/* Page Header */}
      <div className="bg-glass p-3.5 sm:p-6 rounded-2xl border border-black/[0.05] backdrop-blur-md shadow-sm space-y-1 sm:space-y-1.5">
        <div className="flex items-center justify-between gap-3 w-full">
          <h1 className="text-base sm:text-2xl font-bold text-slate-800 tracking-tight font-sans">
            নতুন প্রশ্ন যোগ করুন
          </h1>
          <div className="flex items-center gap-2">
            <Button
              onClick={() => setShowBulkModal(true)}
              className="bg-purple-600 hover:bg-purple-800 text-white rounded-xl h-7 sm:h-9 text-[11px] sm:text-xs  px-3 sm:px-4 flex items-center gap-1.5 shadow-md shadow-purple-600/20 cursor-pointer shrink-0 accent-glow-purple"
            >
              <UploadCloud className="size-3.5 sm:size-4" />
              ইমপোর্ট
            </Button>
            <Button
              variant="outline"
              onClick={() => qm.resetForm(true)}
              className="border-black/[0.08] text-slate-600 hover:bg-black/[0.03] rounded-xl bg-white/[0.45] backdrop-blur-sm shadow-sm h-7 sm:h-9 text-[11px] sm:text-xs font-semibold px-2.5 sm:px-4 shrink-0"
            >
              রিসেট ফর্ম
            </Button>
          </div>
        </div>
        <p className="text-slate-500 text-[11px] sm:text-sm leading-snug">
          NCTB কারিকুলাম ও স্তর অনুযায়ী নতুন MCQ বা সৃজনশীল প্রশ্ন তৈরি করুন।
        </p>
      </div>

      {/* Wizard Step Progress Bar */}
      <div className="bg-glass p-3.5 sm:px-8 sm:pt-8 sm:pb-14 rounded-2xl border border-black/[0.05] backdrop-blur-md shadow-sm overflow-hidden">
        {/* Step labels row */}
        <div className="flex items-start justify-between max-w-5xl mx-auto relative">
          {/* Background track line — from right edge of circle 1 to left edge of circle 3 */}
          <div
            className="absolute top-[18px] sm:top-[30px] h-[2px] sm:h-[3px] bg-slate-200/80 rounded-full transition-all duration-300"
            style={{
              left: "calc(16.667% + 18px)",
              right: "calc(16.667% + 18px)",
            }}
          />

          {/* Animated progress fill */}
          <motion.div
            className="absolute top-[18px] sm:top-[30px] h-[2px] sm:h-[3px] bg-gradient-to-r from-purple-600 to-purple-500 rounded-full origin-left"
            initial={false}
            animate={{ scaleX: (qm.activeStep - 1) / 2 }}
            transition={{ duration: 0.55, ease: [0.4, 0, 0.2, 1] }}
            style={{
              left: "calc(16.667% + 18px)",
              right: "calc(16.667% + 18px)",
              transformOrigin: "left",
            }}
          />

          {[
            {
              step: 1,
              label: "ক্যাটাগরি ও মেটাডাটা",
              icon: <Database className="size-4 sm:size-5" />,
            },
            {
              step: 2,
              label: "প্রশ্ন এডিটর",
              icon: <FileText className="size-4 sm:size-5" />,
            },
            {
              step: 3,
              label: "প্রিভিউ ও সংরক্ষণ",
              icon: <Save className="size-4 sm:size-5" />,
            },
          ].map((item) => {
            const isCompleted = qm.activeStep > item.step;
            const isActive = qm.activeStep === item.step;

            return (
              <div
                key={item.step}
                className="flex flex-col items-center relative z-10 gap-1.5 sm:gap-3"
                style={{ flex: "1 1 0", maxWidth: "33.33%" }}
              >
                <motion.button
                  onClick={() => handleStepClick(item.step)}
                  disabled={item.step > 2 && !isStep1Valid()}
                  whileHover={{ scale: isCompleted || isActive ? 1.08 : 1.04 }}
                  whileTap={{ scale: 0.94 }}
                  animate={
                    isActive
                      ? {
                          scale: 1.1,
                          boxShadow:
                            "0 8px 25px var(--purple-accent-shadow, rgba(144,14,176,0.35))",
                        }
                      : isCompleted
                        ? {
                            scale: 1,
                            boxShadow:
                              "0 4px 14px var(--purple-accent-shadow, rgba(144,14,176,0.22))",
                          }
                        : { scale: 1, boxShadow: "none" }
                  }
                  transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
                  className={`w-9 h-9 sm:w-[60px] sm:h-[60px] rounded-full flex items-center justify-center transition-colors duration-300 cursor-pointer outline-none ${
                    isCompleted
                      ? "bg-gradient-to-br from-purple-600 to-purple-500 text-white border-0"
                      : isActive
                        ? "bg-white border-[2.5px] sm:border-[3px] border-purple-600 text-purple-600"
                        : "bg-white/60 border-2 border-slate-200 text-slate-400"
                  }`}
                >
                  <AnimatePresence mode="wait">
                    {isCompleted ? (
                      <motion.span
                        key="check"
                        initial={{ scale: 0, rotate: -90 }}
                        animate={{ scale: 1, rotate: 0 }}
                        exit={{ scale: 0, rotate: 90 }}
                        transition={{ duration: 0.3, ease: "backOut" }}
                      >
                        <CheckCircle2
                          className="size-4 sm:size-[26px] text-white"
                          strokeWidth={2.5}
                        />
                      </motion.span>
                    ) : (
                      <motion.span
                        key={`icon-${item.step}`}
                        initial={{ scale: 0.6, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.6, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="flex items-center justify-center"
                      >
                        {item.icon}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>

                <div className="flex flex-col items-center gap-0.5 sm:gap-1 text-center px-0.5">
                  <motion.span
                    animate={{
                      color: isActive
                        ? "var(--purple-600)"
                        : isCompleted
                          ? "var(--purple-800)"
                          : "#94a3b8",
                      fontWeight: isActive ? 700 : 600,
                    }}
                    transition={{ duration: 0.3 }}
                    className="text-[9.5px] sm:text-[13px] font-sans leading-tight text-center whitespace-nowrap tracking-tight"
                  >
                    {item.label}
                  </motion.span>
                  <motion.span
                    animate={{ opacity: isActive ? 1 : 0 }}
                    transition={{ duration: 0.3 }}
                    className="text-[9px] sm:text-[10px] font-sans text-purple-600/70 font-medium"
                  >
                    চলমান
                  </motion.span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Steps Content Layout */}
      <div className="min-h-[450px]">
        <AnimatePresence mode="wait">
          {/* STEP 1: Metadata Inputs */}
          {qm.activeStep === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 15 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 relative z-10"
            >
              {/* Left Column: Syllabus Fields */}
              <div className="md:col-span-2 bg-glass p-3.5 sm:p-6 rounded-2xl border border-black/[0.05] backdrop-blur-md shadow-sm space-y-4 sm:space-y-5 relative z-20">
                <div className="border-b border-black/[0.05] pb-2 flex items-center justify-between gap-2">
                  <h3 className="font-bold text-slate-800 text-xs sm:text-[16px] flex items-center gap-1.5 sm:gap-2 shrink-0">
                    <BookOpen className="size-3.5 sm:size-4 text-purple-600" />
                    সিলেবাস ও অধ্যায় লিঙ্ক করুন
                  </h3>
                  {(() => {
                    const selectedSub = qm.formSubjects.find(
                      (s) => s._id === qm.formSubjectId,
                    );
                    if (!selectedSub) return null;
                    return (
                      <div className="flex items-center gap-1 sm:gap-2 flex-wrap justify-end">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-600/10 border border-purple-600/20 text-purple-600 text-[10px] sm:text-xs font-bold">
                          <span className="text-purple-600/70">পূর্ণমান:</span>
                          {selectedSub?.subjectId?.totalMarks || "—"}
                        </span>

                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200/80 text-amber-700 text-[10px] sm:text-xs font-bold">
                          <span className="text-amber-500">সাল:</span>
                          {new Date().getFullYear()}
                        </span>
                      </div>
                    );
                  })()}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {/* Type Selection */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                      প্রতিষ্ঠান এর ধরণ
                    </label>
                    <div
                      className={`relative ${activeDropdown === "type" ? "z-30" : "z-10"}`}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setActiveDropdown(
                            activeDropdown === "type" ? null : "type",
                          )
                        }
                        className={`w-full px-4 border rounded-xl text-sm font-semibold text-slate-700 flex justify-between items-center h-11 shadow-sm backdrop-blur-sm transition-all ${
                          activeDropdown === "type"
                            ? "border-purple-600 ring-4 ring-purple-600/10 bg-white"
                            : qm.formType
                              ? "border-purple-600/50 bg-white hover:bg-white/[0.60]"
                              : "border-black/[0.08] bg-white/[0.45] hover:bg-white/[0.60] hover:border-purple-600/40"
                        }`}
                      >
                        {TYPE_LABELS[qm.formType] || qm.formType}
                        <ChevronRight
                          className={`size-4 transition-transform duration-200 ${activeDropdown === "type" ? "rotate-90 text-purple-600" : "text-slate-400"}`}
                        />
                      </button>

                      {activeDropdown === "type" && (
                        <>
                          <div
                            className="fixed inset-0 z-10"
                            onClick={() => setActiveDropdown(null)}
                          />
                          <div className="absolute left-0 right-0 mt-1 bg-white border border-slate-200 shadow-2xl rounded-xl z-40 max-h-56 overflow-y-auto p-1.5 space-y-0.5 animate-in fade-in slide-in-from-top-1 duration-200">
                            {formActiveTypes.map((type) => (
                              <button
                                key={type}
                                type="button"
                                onClick={() => {
                                  handleFormTypeChange(type);
                                  setActiveDropdown(null);
                                }}
                                className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-semibold transition ${
                                  qm.formType === type
                                    ? "bg-purple-50 text-purple-700 font-bold"
                                    : "text-slate-700 hover:bg-slate-50"
                                }`}
                              >
                                {TYPE_LABELS[type] || type}
                              </button>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Level Selection */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                      শিক্ষার স্তর
                    </label>
                    <div
                      className={`relative ${activeDropdown === "level" ? "z-30" : "z-10"}`}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setActiveDropdown(
                            activeDropdown === "level" ? null : "level",
                          )
                        }
                        className={`w-full px-4 border rounded-xl text-sm font-semibold text-slate-700 flex justify-between items-center h-11 shadow-sm backdrop-blur-sm transition-all ${
                          activeDropdown === "level"
                            ? "border-purple-600 ring-4 ring-purple-600/10 bg-white"
                            : qm.formLevel
                              ? "border-purple-600/50 bg-white hover:bg-white/[0.60]"
                              : "border-black/[0.08] bg-white/[0.45] hover:bg-white/[0.60] hover:border-purple-600/40"
                        }`}
                      >
                        {LEVEL_LABELS[qm.formLevel] || qm.formLevel}
                        <ChevronRight
                          className={`size-4 transition-transform duration-200 ${activeDropdown === "level" ? "rotate-90 text-purple-600" : "text-slate-400"}`}
                        />
                      </button>

                      {activeDropdown === "level" && (
                        <>
                          <div
                            className="fixed inset-0 z-10"
                            onClick={() => setActiveDropdown(null)}
                          />
                          <div className="absolute left-0 right-0 mt-1 bg-white border border-slate-200 shadow-2xl rounded-xl z-40 max-h-56 overflow-y-auto p-1.5 space-y-0.5 animate-in fade-in slide-in-from-top-1 duration-200">
                            {formActiveLevels.map((level) => (
                              <button
                                key={level}
                                type="button"
                                onClick={() => {
                                  handleFormLevelChange(level);
                                  setActiveDropdown(null);
                                }}
                                className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-semibold transition ${
                                  qm.formLevel === level
                                    ? "bg-purple-50 text-purple-700 font-bold"
                                    : "text-slate-700 hover:bg-slate-50"
                                }`}
                              >
                                {LEVEL_LABELS[level] || level}
                              </button>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Class Selection */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                      শ্রেণী
                    </label>
                    <div
                      className={`relative ${activeDropdown === "class" ? "z-30" : "z-10"}`}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setActiveDropdown(
                            activeDropdown === "class" ? null : "class",
                          )
                        }
                        className={`w-full px-4 border rounded-xl text-sm font-semibold text-slate-700 flex justify-between items-center h-11 shadow-sm backdrop-blur-sm transition-all ${
                          activeDropdown === "class"
                            ? "border-purple-600 ring-4 ring-purple-600/10 bg-white"
                            : qm.formClass
                              ? "border-purple-600/50 bg-white hover:bg-white/[0.60]"
                              : "border-black/[0.08] bg-white/[0.45] hover:bg-white/[0.60] hover:border-purple-600/40"
                        }`}
                      >
                        {formActiveClasses.find((c) => c.value === qm.formClass)
                          ?.label || qm.formClass}
                        <ChevronRight
                          className={`size-4 transition-transform duration-200 ${activeDropdown === "class" ? "rotate-90 text-purple-600" : "text-slate-400"}`}
                        />
                      </button>

                      {activeDropdown === "class" && (
                        <>
                          <div
                            className="fixed inset-0 z-10"
                            onClick={() => setActiveDropdown(null)}
                          />
                          <div className="absolute left-0 right-0 mt-1 bg-white border border-slate-200 shadow-2xl rounded-xl z-40 max-h-56 overflow-y-auto p-1.5 space-y-0.5 animate-in fade-in slide-in-from-top-1 duration-200">
                            {formActiveClasses.map((cls) => (
                              <button
                                key={cls.value}
                                type="button"
                                onClick={() => {
                                  qm.setFormClass(cls.value);
                                  qm.setFormGroup("General");
                                  qm.setFormSubjectId("");
                                  qm.setFormChapterNumber("");
                                  qm.setFormTopics([]);
                                  setActiveDropdown(null);
                                }}
                                className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-semibold transition ${
                                  qm.formClass === cls.value
                                    ? "bg-purple-50 text-purple-700 font-bold"
                                    : "text-slate-700 hover:bg-slate-50"
                                }`}
                              >
                                {cls.label}
                              </button>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Version Selection (Only shown if both Bangla and English versions are active in config) */}
                  {(!qm.config?.versions || qm.config.versions.length > 1) && (
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                        ভার্সন
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { value: "Bangla", label: "বাংলা" },
                          { value: "English", label: "ইংরেজি" },
                          { value: "Madrasah", label: "মাদ্রাসা" },
                        ].map((ver) => {
                          const isSelected = qm.formVersion === ver.value;
                          return (
                            <label
                              key={ver.value}
                              className={`flex items-center justify-center gap-1 py-2 px-1.5 sm:px-2.5 rounded-xl border text-xs font-bold select-none transition-all duration-200 h-11 ${
                                qm.formLoading
                                  ? "pointer-events-none"
                                  : "cursor-pointer"
                              } ${
                                isSelected
                                  ? "bg-purple-600 border-purple-600 text-white shadow-md shadow-purple-600/20"
                                  : "bg-white/[0.45] border-black/[0.08] text-slate-600 hover:border-purple-600/40 hover:text-purple-600 hover:bg-white/[0.60]"
                              }`}
                            >
                              <input
                                type="radio"
                                name="formVersion"
                                checked={isSelected}
                                onChange={() => qm.changeFormVersion(ver.value)}
                                disabled={qm.formLoading}
                                className="sr-only"
                              />
                              {ver.label}
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Group Selection (Only for Class 9-12) */}
                  {isGroupEnabledClass(qm.formClass) && (
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                        গ্রুপ / বিভাগ
                      </label>
                      <div
                        className={`relative ${activeDropdown === "group" ? "z-30" : "z-10"}`}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setActiveDropdown(
                              activeDropdown === "group" ? null : "group",
                            )
                          }
                          className={`w-full px-4 border rounded-xl text-sm font-semibold text-slate-700 flex justify-between items-center h-11 shadow-sm backdrop-blur-sm transition-all ${
                            activeDropdown === "group"
                              ? "border-purple-600 ring-4 ring-purple-600/10 bg-white"
                              : qm.formGroup
                                ? "border-purple-600/50 bg-white hover:bg-white/[0.60]"
                                : "border-black/[0.08] bg-white/[0.45] hover:bg-white/[0.60] hover:border-purple-600/40"
                          }`}
                        >
                          {qm.formGroup === "Science"
                            ? "বিজ্ঞান (Science)"
                            : qm.formGroup === "Humanities"
                              ? "মানবিক (Humanities)"
                              : qm.formGroup === "Commerce"
                                ? "ব্যবসায় শিক্ষা (Commerce)"
                                : "সাধারণ (General)"}
                          <ChevronRight
                            className={`size-4 transition-transform duration-200 ${activeDropdown === "group" ? "rotate-90 text-purple-600" : "text-slate-400"}`}
                          />
                        </button>

                        {activeDropdown === "group" && (
                          <>
                            <div
                              className="fixed inset-0 z-10"
                              onClick={() => setActiveDropdown(null)}
                            />
                            <div className="absolute left-0 right-0 mt-1 bg-white border border-slate-200 shadow-2xl rounded-xl z-40 max-h-56 overflow-y-auto p-1.5 space-y-0.5 animate-in fade-in slide-in-from-top-1 duration-200">
                              {[
                                { value: "General", label: "সাধারণ (General)" },
                                {
                                  value: "Science",
                                  label: "বিজ্ঞান (Science)",
                                },
                                {
                                  value: "Humanities",
                                  label: "মানবিক (Humanities)",
                                },
                                {
                                  value: "Commerce",
                                  label: "ব্যবসায় শিক্ষা (Commerce)",
                                },
                              ].map((grp) => (
                                <button
                                  key={grp.value}
                                  type="button"
                                  onClick={() => {
                                    qm.setFormGroup(grp.value);
                                    qm.setFormSubjectId("");
                                    qm.setFormChapterNumber("");
                                    qm.setFormTopics([]);
                                    setActiveDropdown(null);
                                  }}
                                  className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-semibold transition ${
                                    qm.formGroup === grp.value
                                      ? "bg-purple-50 text-purple-700 font-bold"
                                      : "text-slate-700 hover:bg-slate-50"
                                  }`}
                                >
                                  {grp.label}
                                </button>
                              ))}
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Subject Selection */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                      বিষয় (Subject)
                    </label>
                    <div
                      className={`relative ${activeDropdown === "subject" ? "z-30" : "z-10"}`}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setActiveDropdown(
                            activeDropdown === "subject" ? null : "subject",
                          )
                        }
                        className={`w-full px-4 border rounded-xl text-sm font-semibold text-slate-700 flex justify-between items-center h-11 shadow-sm backdrop-blur-sm transition-all disabled:bg-slate-50/50 disabled:text-slate-400 ${
                          activeDropdown === "subject"
                            ? "border-purple-600 ring-4 ring-purple-600/10 bg-white"
                            : qm.formSubjectId
                              ? "border-purple-600/50 bg-white hover:bg-white/[0.60]"
                              : "border-black/[0.08] bg-white/[0.45] hover:bg-white/[0.60] hover:border-purple-600/40"
                        }`}
                        disabled={qm.formSubjects.length === 0}
                      >
                        <span className="truncate pr-2 text-left">
                          {qm.formSubjects.find(
                            (s) => s._id === qm.formSubjectId,
                          )?.subjectName || "বিষয় নির্বাচন করুন"}
                        </span>
                        <ChevronRight
                          className={`size-4 shrink-0 transition-transform duration-200 ${activeDropdown === "subject" ? "rotate-90 text-purple-600" : "text-slate-400"}`}
                        />
                      </button>

                      {activeDropdown === "subject" && (
                        <>
                          <div
                            className="fixed inset-0 z-10"
                            onClick={() => setActiveDropdown(null)}
                          />
                          <div className="absolute left-0 right-0 mt-1 bg-white border border-slate-200 shadow-2xl rounded-xl z-40 max-h-56 overflow-y-auto p-1.5 space-y-0.5 animate-in fade-in slide-in-from-top-1 duration-200">
                            {qm.formSubjects.map((sub) => (
                              <button
                                key={sub._id}
                                type="button"
                                onClick={() => {
                                  qm.setFormSubjectId(sub._id);
                                  qm.setFormChapterNumber("");
                                  qm.setFormTopics([]);
                                  setActiveDropdown(null);
                                }}
                                className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-semibold transition ${
                                  qm.formSubjectId === sub._id
                                    ? "bg-purple-50 text-purple-700 font-bold"
                                    : "text-slate-700 hover:bg-slate-50"
                                }`}
                              >
                                {sub.subjectName}
                              </button>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Question Category Select */}
              <div className="bg-glass p-4 sm:p-6 rounded-2xl border border-black/[0.05] backdrop-blur-md shadow-sm space-y-4 relative z-10">
                <h3 className="font-bold text-slate-800 text-[16px] border-b border-black/[0.05] pb-2 flex items-center gap-2">
                  <FileText className="size-4 text-purple-600" />
                  প্রশ্ন ক্যাটাগরি
                </h3>

                <div className="flex flex-col gap-2">
                  {(() => {
                    const subjectConfiguredCategories =
                      qm.selectedSyllabusObj?.subjectId?.categories;

                    const ALL_CATEGORIES = CATEGORIES_MAP;

                    if (!qm.formSubjectId || !qm.selectedSyllabusObj) {
                      return (
                        <p className="text-xs text-slate-500 italic text-center py-4 font-bengali">
                          প্রথমে বিষয় নির্বাচন করুন
                        </p>
                      );
                    }

                    const currentSub =
                      qm.selectedSyllabusObj?.subjectId || qm.selectedSyllabusObj;
                    const isEnglish = isEnglishSubject(currentSub);

                    let activeCategories = [];
                    if (
                      subjectConfiguredCategories &&
                      Array.isArray(subjectConfiguredCategories) &&
                      subjectConfiguredCategories.length > 0
                    ) {
                      activeCategories = subjectConfiguredCategories.map(
                        (catVal) => {
                          const matched = ALL_CATEGORIES.find(
                            (c) => c.value === catVal,
                          );
                          const label = matched
                            ? isEnglish
                              ? matched.englishLabel || matched.label
                              : matched.label
                            : catVal;
                          return { value: catVal, label };
                        },
                      );
                    }

                    if (activeCategories.length === 0) {
                      return (
                        <p className="text-xs text-red-500 italic text-center py-4 font-bengali">
                          এই বিষয়ের জন্য কোনো প্রশ্ন ক্যাটাগরি সেট করা নেই
                        </p>
                      );
                    }

                    return activeCategories.map((cat) => {
                      const isSelected = qm.formCategory === cat.value;
                      return (
                        <button
                          key={cat.value}
                          type="button"
                          onClick={() => qm.setFormCategory(cat.value)}
                          className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-semibold transition cursor-pointer flex justify-between items-center ${
                            isSelected
                              ? "bg-purple-600/10 border-purple-600/30 text-purple-600 ring-4 ring-purple-600/10 font-bold"
                              : "bg-white/[0.45] border-black/[0.06] text-slate-600 hover:bg-white/[0.60] hover:border-black/[0.12] backdrop-blur-sm"
                          }`}
                        >
                          {cat.label}
                          {isSelected && (
                            <span className="size-2 rounded-full bg-purple-600" />
                          )}
                        </button>
                      );
                    });
                  })()}
                </div>

                <div className="pt-4">
                  <RippleButton
                    onClick={handleNextStep}
                    disabled={!isStep1Valid()}
                    className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-800 hover:to-purple-600 text-white font-semibold h-11 rounded-xl shadow-md shadow-purple-600/20 disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
                  >
                    পরবর্তী ধাপ
                    <ChevronRight className="size-4" />
                    <RippleButtonRipples color="rgba(255, 255, 255, 0.3)" />
                  </RippleButton>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 2: Question Input Editor */}
          {qm.activeStep === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -15 }}
              className="bg-glass p-3.5 sm:p-8 rounded-2xl border border-black/[0.05] backdrop-blur-md shadow-sm space-y-4 sm:space-y-6"
            >
              <div className="flex flex-col items-start gap-1.5 sm:gap-2 border-b border-black/[0.05] pb-2.5 sm:pb-3.5">
                <h3 className="font-bold text-slate-800 text-sm sm:text-lg flex items-center gap-1.5 sm:gap-2">
                  <HelpCircle className="size-4 sm:size-5 text-purple-600" />
                  <span>
                    প্রশ্ন এডিটর -{" "}
                    {getCategoryDisplayName(
                      qm.formCategory,
                      qm.selectedSyllabusObj?.subjectId || qm.selectedSyllabusObj,
                    )}
                  </span>
                </h3>
                {(() => {
                  const selectedClass = CLASSES_MAP.find(
                    (c) => c.value === qm.formClass,
                  )?.label;
                  const selectedSubject = qm.formSubjects.find(
                    (s) => s._id === qm.formSubjectId,
                  )?.subjectName;

                  return (
                    <span className="bg-white/80 border border-black/[0.08] backdrop-blur-sm text-slate-700 font-bold text-[11px] sm:text-xs px-3 py-1 rounded-full shrink-0 shadow-2xs">
                      {selectedClass} • {selectedSubject}
                    </span>
                  );
                })()}
              </div>

              {/* Chapter & Difficulty Selection at the top of Step 2 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 bg-black/[0.01] p-3 sm:p-4 rounded-xl border border-black/[0.03]">
                {/* Chapter Selection */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center h-4">
                    <label
                      className={`text-xs font-bold uppercase tracking-wider block ${showStep2Error && !qm.formChapterNumber ? "text-red-500 animate-pulse" : "text-slate-500"}`}
                    >
                      অধ্যায় (Chapter)
                    </label>
                    {showStep2Error && !qm.formChapterNumber && (
                      <span className="text-[11px] font-bold text-red-500 animate-pulse font-sans">
                        অধ্যায় নির্বাচন করা আবশ্যক
                      </span>
                    )}
                  </div>
                  <div
                    className={`relative ${activeDropdown === "chapter" ? "z-30" : "z-10"}`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setActiveDropdown(
                          activeDropdown === "chapter" ? null : "chapter",
                        )
                      }
                      className={`w-full px-4 rounded-xl text-sm font-semibold text-slate-700 flex justify-between items-center h-10 shadow-sm transition-all border ${
                        showStep2Error && !qm.formChapterNumber
                          ? "border-red-500 bg-red-50/10 focus:ring-red-500/10 focus:border-red-500 hover:bg-red-50/20"
                          : activeDropdown === "chapter"
                            ? "border-purple-600 ring-4 ring-purple-600/10 bg-white"
                            : qm.formChapterNumber
                              ? "border-purple-600/50 bg-white hover:bg-slate-50"
                              : "border-black/[0.08] bg-white hover:bg-slate-50 hover:border-purple-600/40"
                      }`}
                    >
                      <span className="truncate pr-2 text-left">
                        {qm.formChapters.find(
                          (c) =>
                            c.chapterNumber.toString() ===
                            qm.formChapterNumber,
                        )
                          ? `অধ্যায় ${qm.formChapterNumber}: ${qm.formChapters.find((c) => c.chapterNumber.toString() === qm.formChapterNumber).chapterName}`
                          : "অধ্যায় নির্বাচন করুন"}
                      </span>
                      <ChevronRight
                        className={`size-4 shrink-0 transition-transform duration-200 ${
                          showStep2Error && !qm.formChapterNumber
                            ? "text-red-500"
                            : "text-slate-400"
                        } ${activeDropdown === "chapter" ? "rotate-90" : ""}`}
                      />
                    </button>

                    {activeDropdown === "chapter" && (
                      <>
                        <div
                          className="fixed inset-0 z-10"
                          onClick={() => setActiveDropdown(null)}
                        />
                        <div className="absolute left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-2xl z-40 max-h-56 overflow-y-auto p-1.5 space-y-0.5 animate-in fade-in slide-in-from-top-1 duration-200">
                          {qm.formChapters.map((chap) => (
                            <button
                              key={chap.chapterNumber}
                              type="button"
                              onClick={() => {
                                handleChapterSelect(
                                  chap.chapterNumber.toString(),
                                );
                                setActiveDropdown(null);
                              }}
                              className={`w-full text-left px-3.5 py-2 rounded-lg text-sm font-semibold transition ${
                                qm.formChapterNumber ===
                                chap.chapterNumber.toString()
                                  ? "bg-purple-50 text-purple-700 font-bold"
                                  : "text-slate-700 hover:bg-slate-50"
                              }`}
                            >
                              {chap.chapterNumber}. {chap.chapterName}
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Difficulty Selection */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                    কাঠিন্যের স্তর (Difficulty)
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {Object.keys(DIFFICULTY_MAP).map((diffKey) => {
                      const isSelected = qm.formDifficulty === diffKey;
                      const config = DIFFICULTY_MAP[diffKey];
                      return (
                        <button
                          key={diffKey}
                          type="button"
                          onClick={() => qm.setFormDifficulty(diffKey)}
                          className={`px-3 py-2 rounded-xl border text-sm font-semibold transition cursor-pointer flex justify-center items-center h-10 ${
                            isSelected
                              ? config.color + " ring-4 ring-purple-600/10"
                              : "bg-white border-black/[0.08] text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          {config.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Topics tags multi selection */}
                {qm.formChapterNumber && (
                  <div className="md:col-span-2 space-y-2 pt-2 border-t border-black/[0.03] animate-in fade-in duration-300">
                    <div className="flex justify-between items-center">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                        নির্দিষ্ট টপিক সিলেক্ট করুন (ঐচ্ছিক)
                      </label>
                      {(
                        qm.formChapters.find(
                          (c) =>
                            c.chapterNumber.toString() ===
                            qm.formChapterNumber,
                        )?.topics || []
                      ).length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            const currentTopics =
                              qm.formChapters.find(
                                (c) =>
                                  c.chapterNumber.toString() ===
                                  qm.formChapterNumber,
                              )?.topics || [];
                            const textToCopy = currentTopics
                              .map((t) => t.replace(/^#/, "").trim())
                              .join(";");
                            navigator.clipboard.writeText(textToCopy);
                            setCopiedTopics(true);
                            toast.success("টপিকসমূহ কপি করা হয়েছে!");
                            setTimeout(() => setCopiedTopics(false), 2000);
                          }}
                          title="সকল টপিক কপি করুন (topic;topic;topic)"
                          className="p-1 rounded-lg text-slate-400 hover:text-purple-600 hover:bg-purple-50 transition-colors cursor-pointer flex items-center gap-1"
                        >
                          {copiedTopics ? (
                            <Check className="size-4 text-emerald-600" />
                          ) : (
                            <Copy className="size-4" />
                          )}
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {(
                        qm.formChapters.find(
                          (c) =>
                            c.chapterNumber.toString() ===
                            qm.formChapterNumber,
                        )?.topics || []
                      ).map((topic, index) => {
                        const isSelected = qm.formTopics.includes(topic);
                        return (
                          <button
                            key={index}
                            type="button"
                            onClick={() => handleTopicToggle(topic)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                              isSelected
                                ? "bg-purple-600/10 border-purple-600/30 text-purple-600 font-bold"
                                : "bg-white border-black/[0.06] text-slate-600 hover:bg-slate-50"
                            }`}
                          >
                            {isSelected ? `✓ #${topic}` : `#${topic}`}
                          </button>
                        );
                      })}
                      {(
                        qm.formChapters.find(
                          (c) =>
                            c.chapterNumber.toString() ===
                            qm.formChapterNumber,
                        )?.topics || []
                      ).length === 0 && (
                        <p className="text-xs text-slate-400 italic">
                          এই অধ্যায়ের অধীনে কোনো নির্দিষ্ট টপিক যুক্ত করা
                          হয়নি।
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Step 2 Editor Mode Switcher Tab (Form vs JSON Paste) */}
              <div className="flex items-center justify-center sm:justify-start gap-2 p-1 bg-slate-100/90 rounded-xl border border-slate-200/80 w-fit mx-auto sm:mx-0">
                <button
                  type="button"
                  onClick={() => qm.setStep2EditorMode("form")}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    qm.step2EditorMode === "form"
                      ? "bg-white text-purple-700 shadow-sm border border-purple-200/60"
                      : "text-slate-600 hover:text-slate-900 hover:bg-white/40"
                  }`}
                >
                  <Pencil className="size-3.5" />
                  <span>ম্যানুয়াল এডিটর</span>
                </button>
                <button
                  type="button"
                  onClick={() => qm.setStep2EditorMode("json")}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    qm.step2EditorMode === "json"
                      ? "bg-white text-purple-700 shadow-sm border border-purple-200/60"
                      : "text-slate-600 hover:text-slate-900 hover:bg-white/40"
                  }`}
                >
                  <UploadCloud className="size-3.5" />
                  <span>স্মার্ট JSON</span>
                </button>
              </div>

              {qm.step2EditorMode === "json" ? (
                <div className="space-y-4 animate-in fade-in duration-200 pt-2">

                  {/* Info Notice */}
                  <div className="p-3.5 sm:p-4 bg-purple-50/80 border border-purple-200/80 rounded-2xl flex items-start gap-3">
                    <AlertCircle className="size-5 text-purple-600 shrink-0 mt-0.5" />
                    <div className="space-y-1 text-xs text-purple-900 leading-relaxed">
                      <p className="font-bold text-sm text-purple-950">
                        স্মার্ট JSON পেস্ট নির্দেশিকা:
                      </p>
                      <p>
                        আপনাকে বারবার{" "}
                        <span className="font-bold">
                          শ্রেণী, বিষয়, ক্যাটাগরি, প্রতিষ্ঠানের ধরন, একাডেমিক
                          লেভেল
                        </span>{" "}
                        (Step 1) এবং <span className="font-bold">অধ্যায়</span>{" "}
                        (Step 2) মেটাডাটা লিখতে হবে না। সিস্টেম এগুলো ফর্ম থেকে
                        স্বয়ংক্রিয়ভাবে ইনজেক্ট করে নেবে।
                      </p>
                      <p className="text-purple-700 font-semibold">
                        শুধু প্রশ্নভিত্তিক তথ্য (যেমন: difficulty, topics,
                        mcqData / creativeData / generalData, examHistory) পেস্ট
                        করুন।
                      </p>
                    </div>
                  </div>

                  {/* Header & Action Buttons */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pt-1">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                      {getCategoryDisplayName(
                        qm.formCategory,
                        qm.selectedSyllabusObj?.subjectId || qm.selectedSyllabusObj,
                      )}{" "}
                      প্রশ্নের JSON টেক্সট পেস্ট করুন
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        qm.handleInsertSampleCategoryJson(jsonMcqSubType)
                      }
                      className="text-xs font-bold text-purple-700 hover:text-purple-900 flex items-center gap-1.5 bg-purple-100/70 hover:bg-purple-100 px-3 py-1.5 rounded-xl border border-purple-200 transition cursor-pointer shadow-sm"
                    >
                      <FileText className="size-3.5" />
                      <span>নমুনা JSON ইনসার্ট করুন</span>
                    </button>
                  </div>

                  {/* Sub-type 4-Button Grid for MCQ */}
                  {qm.formCategory === "MCQ" && (
                    <div className="space-y-2 p-2 bg-gradient-to-r from-purple-50/80 via-slate-50 to-indigo-50/80 rounded-2xl border border-purple-200/60 shadow-sm animate-in fade-in duration-200">
                      <div className="flex items-center justify-between px-1">
                        <span className="text-xs font-bold text-purple-950 flex items-center gap-1.5">
                          <Sparkles className="size-3.5 text-purple-600 animate-pulse" />
                          <span>নমুনা MCQ টাইপ ফিল্টার ও স্ট্রাকচার:</span>
                        </span>
                        <span className="hidden lg:inline-block text-[10px] font-bold text-purple-700 bg-purple-100/90 px-2 py-0.5 rounded-full border border-purple-200/80">
                          5-Type Grid
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                        {[
                          {
                            value: "All",
                            label: "সবকটি টাইপ",
                            sub: "All Types",
                            icon: Layers3,
                          },
                          {
                            value: "Simple",
                            label: "সাধারণ MCQ",
                            sub: "Simple MCQ",
                            icon: CheckCircle2,
                          },
                          {
                            value: "MultipleCompletion",
                            label: "বহুপদী সমাপ্তিসূচক",
                            sub: "Multiple",
                            icon: FileText,
                          },
                          {
                            value: "Contextual",
                            label: "অভিন্ন তথ্যভিত্তিক",
                            sub: "Contextual",
                            icon: BookOpen,
                          },
                          {
                            value: "Grouped",
                            label: "উদ্দীপকভিত্তিক ",
                            sub: "Grouped MCQ",
                            icon: Database,
                          },
                        ].map((tab) => {
                          const IconComponent = tab.icon;
                          const isActive = jsonMcqSubType === tab.value;
                          return (
                            <button
                              key={tab.value}
                              type="button"
                              onClick={() => setJsonMcqSubType(tab.value)}
                              className={`flex items-center gap-1.5 sm:gap-2.5 px-2.5 sm:px-3 py-1.5 sm:py-2.5 rounded-xl text-[10px] sm:text-xs font-bold transition-all duration-200 cursor-pointer border ${
                                tab.value === "All"
                                  ? "col-span-2 sm:col-span-1 lg:col-span-1"
                                  : ""
                              } ${
                                isActive
                                  ? "bg-purple-700 text-white shadow-md shadow-purple-600/20 border-purple-700 ring-2 ring-purple-600/20"
                                  : "bg-white text-slate-700 hover:bg-purple-50/80 hover:text-purple-900 border-slate-200/80 hover:border-purple-300 shadow-sm"
                              }`}
                            >
                              <IconComponent
                                className={`size-3.5 sm:size-4 shrink-0 ${isActive ? "text-white" : "text-purple-600"}`}
                              />
                              <div className="flex flex-col text-left leading-tight min-w-0">
                                <span className="leading-tight text-left break-words">
                                  {tab.label}
                                </span>
                                <span
                                  className={`text-[8px] sm:text-[9px] md:text-[10px] font-semibold opacity-80 ${
                                    isActive
                                      ? "text-purple-100"
                                      : "text-slate-500"
                                  }`}
                                >
                                  {tab.sub}
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Combined Remove-All Bar when both duplicate types exist */}
                  {clientDuplicates.length > 0 &&
                    serverDuplicates.length > 0 && (
                      <div className="flex flex-wrap items-center justify-between gap-2 bg-rose-50/90 border border-rose-200 rounded-2xl px-3.5 py-2.5 font-bengali">
                        <span className="text-xs font-semibold text-rose-800">
                          অভ্যন্তরীণ ও ডাটাবেজ ডুপ্লিকেট একসাথে রিমুভ করতে পারেন
                        </span>
                        <button
                          type="button"
                          onClick={handleRemoveAllDuplicates}
                          className="text-[11px] font-bold text-white bg-rose-600 hover:bg-rose-700 px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 shadow-sm cursor-pointer shrink-0"
                        >
                          <Trash2 className="size-3.5" />
                          <span>সব ডুপ্লিকেট একসাথে রিমুভ করুন</span>
                        </button>
                      </div>
                    )}

                  {/* Client-Side In-Payload Duplicate Alert Box */}
                  {clientDuplicates.length > 0 && (
                    <div className="bg-amber-500/10 backdrop-blur-md border border-amber-500/30 rounded-2xl p-3.5 sm:p-4 shadow-sm space-y-2 font-bengali">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2 text-amber-800 font-bold text-[11px] sm:text-sm">
                          <AlertCircle className="size-4 text-amber-600 shrink-0" />
                          <span>
                            পেস্টকৃত টেক্সটের অভ্যন্তরীণ ডুপ্লিকেট প্রশ্ন (
                            {clientDuplicates.length}টি)
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={handleRemoveAllClientDuplicates}
                          className="text-[11px] font-bold text-rose-600 hover:text-white bg-white/90 hover:bg-rose-600 px-2.5 py-1 rounded-lg border border-rose-200 hover:border-rose-600 transition shrink-0 flex items-center gap-1 cursor-pointer shadow-2xs"
                        >
                          <Trash2 className="size-3" />
                          <span>সবগুলো রিমুভ করুন</span>
                        </button>
                      </div>
                      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                        {clientDuplicates.map((dup) => (
                          <div
                            key={`client-dup-${dup.index}`}
                            className="flex items-center justify-between gap-3 bg-white/80 border border-amber-200/60 p-2.5 rounded-xl text-xs text-slate-700 shadow-2xs"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0">
                                প্রশ্ন #{dup.index}
                              </span>
                              <span className="truncate text-slate-600 italic">
                                "{dup.text}" (প্রশ্ন #{dup.matchedWithIndex} এর
                                সাথে মিল পাওয়া গেছে)
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                handleRemoveDuplicateItem(dup.index)
                              }
                              className="text-[11px] font-bold text-rose-600 hover:text-white bg-rose-50 hover:bg-rose-600 px-2.5 py-1 rounded-lg border border-rose-200 hover:border-rose-600 transition shrink-0 flex items-center gap-1 cursor-pointer"
                            >
                              <Trash2 className="size-3" />
                              <span>রিমুভ করুন</span>
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Server-Side Database Duplicate Alert Box */}
                  {serverDuplicates.length > 0 && (
                    <div className="bg-rose-500/10 backdrop-blur-md border border-rose-500/30 rounded-2xl p-3.5 sm:p-4 shadow-sm space-y-2 font-bengali">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2 text-rose-800 font-bold text-[11px] sm:text-sm">
                          <AlertCircle className="size-4 text-rose-600 shrink-0" />
                          <span>
                            ডাটাবেজে ইতিমধ্যে বিদ্যমান ডুপ্লিকেট প্রশ্ন (
                            {serverDuplicates.length}টি)
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={handleRemoveAllServerDuplicates}
                          className="text-[11px] font-bold text-rose-600 hover:text-white bg-white/90 hover:bg-rose-600 px-2.5 py-1 rounded-lg border border-rose-200 hover:border-rose-600 transition shrink-0 flex items-center gap-1 cursor-pointer shadow-2xs"
                        >
                          <Trash2 className="size-3" />
                          <span>সবগুলো রিমুভ করুন</span>
                        </button>
                      </div>
                      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                        {serverDuplicates.map((dup) => (
                          <div
                            key={`server-dup-${dup.index}`}
                            className="flex items-center justify-between gap-3 bg-white/80 border border-rose-200/60 p-2.5 rounded-xl text-xs text-slate-700 shadow-2xs"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="bg-rose-100 text-rose-800 text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0">
                                প্রশ্ন #{dup.index}
                              </span>
                              <span className="truncate text-slate-600 italic">
                                "{dup.text}"
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                handleRemoveDuplicateItem(dup.index)
                              }
                              className="text-[11px] font-bold text-rose-600 hover:text-white bg-rose-50 hover:bg-rose-600 px-2.5 py-1 rounded-lg border border-rose-200 hover:border-rose-600 transition shrink-0 flex items-center gap-1 cursor-pointer"
                            >
                              <Trash2 className="size-3" />
                              <span>রিমুভ করুন</span>
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Smart JSON Code Editor with Line Numbers */}
                  <JsonCodeEditor
                    value={qm.rawPastedJsonText}
                    onChange={(newVal) => qm.setRawPastedJsonText(newVal)}
                    placeholder={getJsonPlaceholder(
                      qm.formCategory,
                      jsonMcqSubType,
                    )}
                    minHeight="300px"
                    maxHeight="500px"
                    headerActions={
                      <>
                        {isCheckingServerDuplicates && (
                          <span className="text-[11px] font-semibold text-amber-300 bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-700 flex items-center gap-1.5 shadow-md">
                            <Loader2 className="size-3 animate-spin text-amber-400" />
                            <span>ডুপ্লিকেট চেকিং...</span>
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={handlePasteFromClipboard}
                          className="text-[11px] font-bold text-emerald-300 hover:text-white bg-slate-800 hover:bg-emerald-700 px-2.5 py-1 rounded-lg border border-slate-700 hover:border-emerald-500 transition shadow-md flex items-center gap-1.5 cursor-pointer"
                          title="ক্লিপবোর্ড থেকে অটো-পেস্ট করুন"
                        >
                          <ClipboardPaste className="size-3.5 text-emerald-400" />
                          <span>পেস্ট</span>
                        </button>
                        {qm.rawPastedJsonText && (
                          <button
                            type="button"
                            onClick={() => qm.setRawPastedJsonText("")}
                            className="text-[11px] font-bold text-rose-300 hover:text-white bg-slate-800 hover:bg-rose-700 px-2.5 py-1 rounded-lg border border-slate-700 hover:border-rose-500 transition shadow-md flex items-center gap-1.5 cursor-pointer"
                            title="লেখা ক্লিয়ার করুন"
                          >
                            <Trash2 className="size-3.5 text-rose-400" />
                            <span>ক্লিয়ার</span>
                          </button>
                        )}
                      </>
                    }
                  />

                  {/* Live Validation Box */}
                  {(() => {
                    const val = validateCategoryQuestionsJson(
                      qm.rawPastedJsonText,
                      qm.formCategory,
                    );
                    if (!qm.rawPastedJsonText.trim()) {
                      return (
                        <div className="p-2.5 sm:p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-[10px] sm:text-xs text-slate-500 font-semibold flex  gap-2">
                          <HelpCircle className="size-3.5 sm:size-4 text-slate-400 shrink-0" />
                          <span>
                            উপরে আপনার JSON টেক্সট পেস্ট করুন। সিনট্যাক্স ও
                            ফরম্যাট রিয়েল-টাইমে যাচাই করা হবে।
                          </span>
                        </div>
                      );
                    }
                    if (val.isValid && val.validCount > 0) {
                      return (
                        <div className="p-3 sm:p-4 bg-emerald-50 border border-emerald-200/80 rounded-2xl text-[11px] sm:text-xs font-semibold text-emerald-800 space-y-1 animate-in fade-in duration-150">
                          <div className="flex items-center gap-2 font-bold text-xs sm:text-sm text-emerald-900">
                            <CheckCircle2 className="size-4 sm:size-5 text-emerald-600 shrink-0" />
                            <span>
                              {val.validCount} টি সম্পূর্ণ সঠিক{" "}
                              {qm.formCategory} প্রশ্ন পাওয়া গেছে!
                            </span>
                          </div>
                          <p className="text-emerald-700 text-[10px] sm:text-xs">
                            সংরক্ষণ বাটনে ক্লিক করলে স্টেপ ১ ও স্টেপ ২-এর
                            সিলেক্টকৃত মেটাডাটা মার্জ করে ডাটাবেসে সেভ হয়ে যাবে।
                          </p>
                        </div>
                      );
                    }
                    return (
                      <div className="p-3 sm:p-4 bg-rose-50 border border-rose-200/80 rounded-2xl text-[11px] sm:text-xs font-semibold text-rose-800 space-y-2 animate-in fade-in duration-150">
                        <div className="flex items-center gap-2 font-bold text-xs sm:text-sm text-rose-900">
                          <AlertCircle className="size-4 sm:size-5 text-rose-600 shrink-0" />
                          <span>JSON ভ্যালিডেশন ত্রুটি পাওয়া গেছে:</span>
                        </div>
                        <ul className="list-disc list-inside space-y-1 text-rose-700 font-mono text-[10px] sm:text-[11px] pl-2 max-h-36 overflow-y-auto">
                          {val.errors.map((err, i) => (
                            <li key={i}>{err}</li>
                          ))}
                        </ul>
                      </div>
                    );
                  })()}

                  {/* Smart JSON Visual Card Preview & Inline Image Hub */}
                  <SmartJsonPreviewCards
                    rawJson={qm.rawPastedJsonText}
                    onJsonChange={qm.setRawPastedJsonText}
                    category={qm.formCategory}
                  />

                  {/* Action Buttons for JSON Mode */}
                  <div className="flex justify-end gap-3 pt-2">
                    <Button
                      type="button"
                      onClick={qm.savePastedJsonQuestions}
                      disabled={
                        qm.isSavingPasted ||
                        qm.formLoading ||
                        !qm.rawPastedJsonText.trim() ||
                        !validateCategoryQuestionsJson(
                          qm.rawPastedJsonText,
                          qm.formCategory,
                        ).isValid ||
                        clientDuplicates.length > 0 ||
                        serverDuplicates.length > 0
                      }
                      className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2.5 rounded shadow-md transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center gap-2"
                    >
                      {qm.isSavingPasted ? (
                        <>
                          <Loader2 className="size-4 animate-spin text-white" />
                          <span>সেভ করা হচ্ছে...</span>
                        </>
                      ) : (
                        <>
                          <Save className="size-4" />
                          <span>বাল্ক প্রশ্নসমূহ সেভ করুন</span>
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  {/* DYNAMIC FORMS BASED ON CATEGORY */}
                  {qm.formCategory === "MCQ" && (
                    <div className="space-y-6">
                      {/* MCQ Group Toggle */}
                      <div className="flex items-center gap-4 mb-2 p-4 bg-slate-50/80 rounded-xl border border-slate-200/60">
                        <label className="flex items-center gap-2 cursor-pointer text-sm font-semibold text-slate-700">
                          <input
                            type="radio"
                            checked={!qm.isGroupedMcq}
                            onChange={() => qm.setIsGroupedMcq(false)}
                            className="accent-purple-600 size-4 shrink-0 cursor-pointer"
                          />
                          <span>একক MCQ</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer text-sm font-semibold text-slate-700">
                          <input
                            type="radio"
                            checked={qm.isGroupedMcq}
                            onChange={() => qm.setIsGroupedMcq(true)}
                            className="accent-[#900EB0] size-4 shrink-0 cursor-pointer"
                          />
                          <span>উদ্দীপকভিত্তিক প্রশ্নগুচ্ছ</span>
                        </label>
                      </div>

                      {!qm.isGroupedMcq ? (
                        <>
                          {/* MCQ Type Selector */}
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                              MCQ ধরণ
                            </label>
                            <div className="flex flex-col lg:flex-row gap-2.5 lg:gap-6">
                              {[
                                {
                                  value: "Simple",
                                  label: "সাধারণ বহুনির্বাচনি",
                                },
                                {
                                  value: "MultipleCompletion",
                                  label: "বহুপদী সমাপ্তিসূচক",
                                },
                                {
                                  value: "Contextual",
                                  label: "অভিন্ন তথ্যভিত্তিক (উদ্দীপকযুক্ত)",
                                },
                              ].map((item) => (
                                <label
                                  key={item.value}
                                  className="flex items-center gap-2.5 cursor-pointer text-xs sm:text-sm font-semibold text-slate-700 hover:text-[#900EB0] transition-colors w-fit"
                                >
                                  <input
                                    type="radio"
                                    name="mcqType"
                                    value={item.value}
                                    checked={qm.mcqType === item.value}
                                    onChange={(e) =>
                                      qm.setMcqType(e.target.value)
                                    }
                                    className="accent-[#900EB0] size-4 shrink-0 cursor-pointer"
                                  />
                                  <span>{item.label}</span>
                                </label>
                              ))}
                            </div>
                          </div>

                          {/* Stem input: Universal for all MCQs (Contextual, when stem has content, or on-demand) */}
                          {qm.mcqType === "Contextual" ||
                          Boolean(qm.mcqStem && qm.mcqStem.trim()) ||
                          showStemEditor ? (
                            <div className="space-y-2 animate-in fade-in duration-200 p-4 bg-purple-50/40 rounded-2xl border border-purple-200/70 shadow-2xs">
                              <div className="flex items-center justify-between">
                                <label className="text-xs font-bold text-purple-900 uppercase tracking-wider block">
                                  উদ্দীপক / অনুচ্ছেদ / দৃশ্যপট (চিত্র ১, চিত্র ২
                                  ও বর্ণনা থাকলে এখানে সাজান)
                                </label>
                                {qm.mcqType !== "Contextual" && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      qm.setMcqStem("");
                                      setShowStemEditor(false);
                                    }}
                                    className="text-[11px] text-rose-500 hover:text-rose-700 font-semibold cursor-pointer"
                                    title="উদ্দীপক বাদ দিন"
                                  >
                                    উদ্দীপক বাদ দিন ✕
                                  </button>
                                )}
                              </div>
                              <p className="text-[11px] text-purple-700/80">
                                <b>টিপ:</b> উপরে বা মাঝে টেক্সট লিখুন, পিসি থেকে
                                সরাসরি ছবি <b>Drag & Drop</b> করুন বা{" "}
                                <b>Ctrl+V</b> দিয়ে স্ক্রিনশট পেস্ট করুন।
                              </p>
                              <Editor
                                key={`mcq-stem-${qm.editingQuestion?._id || "form"}`}
                                value={qm.mcqStem}
                                onChange={qm.setMcqStem}
                                placeholder="যেমন: নিচের বর্তনী দুটি লক্ষ্য করো... (চিত্র ড্র্যাগ বা পেস্ট করুন)"
                                height={220}
                              />
                            </div>
                          ) : (
                            <div className="pt-0.5">
                              <button
                                type="button"
                                onClick={() => setShowStemEditor(true)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-xl transition cursor-pointer shadow-2xs"
                              >
                                <span>
                                  + উদ্দীপক / দৃশ্যপটের চিত্র যোগ করুন
                                </span>
                              </button>
                            </div>
                          )}

                          {/* Question Text */}
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                              প্রশ্ন বিবরণ (Question){" "}
                              <span className="normal-case tracking-normal">
                                (নরমাল ফন্ট সাইজ ১৬ পিক্সেল রাখতে হবে)
                              </span>
                            </label>
                            <Editor
                              key={`mcq-qtext-${qm.editingQuestion?._id || "form"}`}
                              value={qm.mcqQuestionText}
                              onChange={qm.setMcqQuestionText}
                              placeholder="যেমন: নিচের কোনটি মৌলিক সংখ্যা? / বর্তনীটির তুল্যরোধ কত হবে?"
                              height={200}
                            />
                          </div>

                          {/* Statements inputs (only for Multiple Completion) */}
                          {qm.mcqType === "MultipleCompletion" && (
                            <div className="space-y-3 p-5 bg-black/[0.02] border border-black/[0.05] rounded-2xl animate-in fade-in duration-200">
                              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                                বিবৃতিসমূহ (Statements)
                              </label>
                              {qm.mcqStatements.map((statement, idx) => (
                                <div
                                  key={idx}
                                  className="flex items-center gap-2"
                                >
                                  <span className="font-bold text-slate-400 text-sm w-6 text-center">
                                    {idx === 0
                                      ? "i."
                                      : idx === 1
                                        ? "ii."
                                        : "iii."}
                                  </span>
                                  <Input
                                    placeholder={`বিবৃতি লিখুন`}
                                    value={statement}
                                    onChange={(e) => {
                                      const updated = [...qm.mcqStatements];
                                      updated[idx] = e.target.value;
                                      qm.setMcqStatements(updated);
                                    }}
                                    className="bg-white/[0.45] border-black/[0.08] backdrop-blur-sm focus-visible:ring-purple-600/20 focus-visible:border-purple-600"
                                  />
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Options Input with Rich Inline Text + 1-Click Clear + Image Slot */}
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                                অপশনসমূহ ও সঠিক উত্তর নির্বাচন
                              </label>
                              <span className="text-[11px] text-slate-400 font-medium hidden sm:inline">
                                (টেক্সট লিখুন বা [📷] বাটনে চিত্র দিন / [✕] চেপে
                                শুধু চিত্র রাখুন)
                              </span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                              {qm.mcqOptions.map((opt, idx) => {
                                const isCorrect = qm.mcqCorrectAnswer === idx;
                                const optImage = extractFirstImageSrc(opt);
                                const optText = extractTextFromOption(opt);
                                const letter =
                                  OPTION_LETTERS[idx] || String(idx + 1);

                                const handleOptionTextChange = (newText) => {
                                  const updated = [...qm.mcqOptions];
                                  updated[idx] = buildOptionHtml(
                                    newText,
                                    optImage,
                                  );
                                  qm.setMcqOptions(updated);
                                };

                                const handleOptionTextClear = () => {
                                  const updated = [...qm.mcqOptions];
                                  updated[idx] = buildOptionHtml("", optImage);
                                  qm.setMcqOptions(updated);
                                };

                                const handleOptionImageAttach = (path) => {
                                  const updated = [...qm.mcqOptions];
                                  updated[idx] = buildOptionHtml(optText, path);
                                  qm.setMcqOptions(updated);
                                };

                                const handleOptionImageRemove = () => {
                                  const updated = [...qm.mcqOptions];
                                  updated[idx] = buildOptionHtml(optText, "");
                                  qm.setMcqOptions(updated);
                                };

                                return (
                                  <div
                                    key={idx}
                                    className={`flex items-center justify-between gap-2.5 p-3 rounded-2xl border transition-all ${
                                      isCorrect
                                        ? "bg-emerald-500/5 border-emerald-500/40 ring-1 ring-emerald-500/20 backdrop-blur-sm shadow-xs"
                                        : "bg-white/[0.65] border-black/[0.08] hover:border-slate-300 backdrop-blur-sm"
                                    }`}
                                  >
                                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          qm.setMcqCorrectAnswer(idx)
                                        }
                                        className={`size-6 rounded-full border flex items-center justify-center shrink-0 transition-all font-bold text-xs cursor-pointer ${
                                          isCorrect
                                            ? "bg-emerald-500 border-emerald-500 text-white shadow-2xs"
                                            : "border-black/[0.2] hover:border-purple-600 text-transparent"
                                        }`}
                                        title={
                                          isCorrect
                                            ? "সঠিক উত্তর হিসেবে নির্বাচিত"
                                            : "সঠিক উত্তর হিসেবে নির্বাচন করুন"
                                        }
                                      >
                                        ✓
                                      </button>
                                      <span className="font-bold text-slate-600 text-sm shrink-0">
                                        {letter})
                                      </span>

                                      {/* Inline text input with 1-click clear */}
                                      <div className="relative flex-1 min-w-0 flex items-center">
                                        <input
                                          type="text"
                                          placeholder={
                                            optImage
                                              ? "শুধু চিত্র (টেক্সট নেই)"
                                              : `অপশন ${letter} লিখুন...`
                                          }
                                          value={optText}
                                          onChange={(e) =>
                                            handleOptionTextChange(
                                              e.target.value,
                                            )
                                          }
                                          className={`w-full text-xs font-semibold px-2.5 py-1.5 rounded-lg border transition outline-none pr-6 ${
                                            optText
                                              ? "bg-white/90 text-slate-800 border-slate-200 focus:border-purple-500 focus:ring-1 focus:ring-purple-200"
                                              : optImage
                                                ? "bg-slate-50 text-slate-400 italic border-transparent placeholder:text-slate-400"
                                                : "bg-slate-50/50 text-slate-700 border-dashed border-slate-300 focus:bg-white focus:border-purple-500"
                                          }`}
                                        />
                                        {optText && (
                                          <button
                                            type="button"
                                            onClick={handleOptionTextClear}
                                            className="absolute right-1.5 p-0.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                                            title="টেক্সট মুছে শুধু চিত্র রাখুন"
                                          >
                                            <X className="size-3.5" />
                                          </button>
                                        )}
                                      </div>
                                    </div>

                                    {/* Option Image Slot */}
                                    <QuestionImageSlot
                                      compact
                                      imageUrl={optImage}
                                      onImageAttached={handleOptionImageAttach}
                                      onImageRemoved={handleOptionImageRemove}
                                      label={`অপশন ${letter}`}
                                    />
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          {/* Explanation Input */}
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                              উত্তর বিশ্লেষণ / ব্যাখ্যা (ঐচ্ছিক){" "}
                              <span className="normal-case tracking-normal">
                                (নরমাল ফন্ট সাইজ ১৬ পিক্সেল রাখতে হবে)
                              </span>
                            </label>
                            <Editor
                              value={qm.mcqExplanation}
                              onChange={qm.setMcqExplanation}
                              placeholder="সঠিক উত্তর কিভাবে আসলো তার সংক্ষিপ্ত ব্যাখ্যা..."
                              height={200}
                            />
                          </div>
                        </>
                      ) : (
                        <div className="space-y-8 animate-in fade-in duration-300">
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                              উদ্দীপক / অনুচ্ছেদ (নরমাল ফন্ট সাইজ ১৬ পিক্সেল
                              রাখতে হবে)
                            </label>
                            <Editor
                              value={qm.mcqStem}
                              onChange={qm.setMcqStem}
                              placeholder="যেমন: নিচের অনুচ্ছেদটি পড়ো এবং প্রশ্নের উত্তর দাও..."
                              height={200}
                            />
                          </div>

                          <div className="space-y-6">
                            {qm.mcqGroupQuestions.map((q, qIndex) => (
                              <div
                                key={qIndex}
                                className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-sm space-y-5"
                              >
                                <div className="flex justify-between items-center">
                                  <h4 className="font-bold text-slate-700">
                                    প্রশ্ন {qIndex + 1}
                                  </h4>
                                  {qm.mcqGroupQuestions.length > 2 && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const next = [...qm.mcqGroupQuestions];
                                        next.splice(qIndex, 1);
                                        qm.setMcqGroupQuestions(next);
                                      }}
                                      className="text-red-500 hover:text-red-600 text-sm font-semibold transition-colors"
                                    >
                                      মুছে ফেলুন
                                    </button>
                                  )}
                                </div>

                                {/* Type Selector */}
                                <div className="flex gap-4">
                                  {[
                                    {
                                      value: "Simple",
                                      label: "সাধারণ বহুনির্বাচনি",
                                    },
                                    {
                                      value: "MultipleCompletion",
                                      label: "বহুপদী সমাপ্তিসূচক",
                                    },
                                  ].map((item) => (
                                    <label
                                      key={item.value}
                                      className="flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer"
                                    >
                                      <input
                                        type="radio"
                                        name={`mcqType-${qIndex}`}
                                        value={item.value}
                                        checked={q.mcqType === item.value}
                                        onChange={(e) => {
                                          const next = [
                                            ...qm.mcqGroupQuestions,
                                          ];
                                          next[qIndex] = {
                                            ...next[qIndex],
                                            mcqType: e.target.value,
                                          };
                                          qm.setMcqGroupQuestions(next);
                                        }}
                                        className="accent-[#4F46E5] size-4 shrink-0"
                                      />
                                      <span>{item.label}</span>
                                    </label>
                                  ))}
                                </div>

                                {/* Question Text */}
                                <div className="space-y-1.5">
                                  <label className="text-[10px] font-bold text-slate-500 uppercase block">
                                    প্রশ্ন
                                  </label>
                                  <Editor
                                    value={q.mcqQuestionText}
                                    onChange={(val) => {
                                      const next = [...qm.mcqGroupQuestions];
                                      next[qIndex] = {
                                        ...next[qIndex],
                                        mcqQuestionText: val,
                                      };
                                      qm.setMcqGroupQuestions(next);
                                    }}
                                    height={150}
                                  />
                                </div>

                                {/* Statements */}
                                {q.mcqType === "MultipleCompletion" && (
                                  <div className="space-y-3 p-4 bg-slate-50 border border-slate-100 rounded-xl">
                                    <label className="text-xs font-bold text-slate-500 uppercase block">
                                      বিবৃতিসমূহ (Statements)
                                    </label>
                                    {q.mcqStatements.map((stmt, sIdx) => (
                                      <div
                                        key={sIdx}
                                        className="flex items-center gap-2"
                                      >
                                        <span className="font-bold text-slate-400 text-sm w-6 text-center">
                                          {sIdx === 0
                                            ? "i."
                                            : sIdx === 1
                                              ? "ii."
                                              : "iii."}
                                        </span>
                                        <Input
                                          value={stmt}
                                          onChange={(e) => {
                                            const next = [
                                              ...qm.mcqGroupQuestions,
                                            ];
                                            const stmts = [
                                              ...next[qIndex].mcqStatements,
                                            ];
                                            stmts[sIdx] = e.target.value;
                                            next[qIndex] = {
                                              ...next[qIndex],
                                              mcqStatements: stmts,
                                            };
                                            qm.setMcqGroupQuestions(next);
                                          }}
                                          className="bg-white"
                                        />
                                      </div>
                                    ))}
                                  </div>
                                )}

                                {/* Options Input with Rich Inline Text + 1-Click Clear + Image Slot */}
                                <div className="space-y-3">
                                  <div className="flex items-center justify-between">
                                    <label className="text-xs font-bold text-slate-500 uppercase block">
                                      অপশনসমূহ ও সঠিক উত্তর নির্বাচন
                                    </label>
                                    <span className="text-[11px] text-slate-400 font-medium hidden sm:inline">
                                      (টেক্সট লিখুন বা [📷] বাটনে চিত্র দিন /
                                      [✕] দিয়ে শুধু চিত্র রাখুন)
                                    </span>
                                  </div>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                    {q.mcqOptions.map((opt, oIdx) => {
                                      const isCorrect =
                                        q.mcqCorrectAnswer === oIdx;
                                      const optImage =
                                        extractFirstImageSrc(opt);
                                      const optText =
                                        extractTextFromOption(opt);
                                      const letter =
                                        OPTION_LETTERS[oIdx] ||
                                        String(oIdx + 1);

                                      const handleGroupOptionTextChange = (
                                        newText,
                                      ) => {
                                        const next = [...qm.mcqGroupQuestions];
                                        const opts = [
                                          ...next[qIndex].mcqOptions,
                                        ];
                                        opts[oIdx] = buildOptionHtml(
                                          newText,
                                          optImage,
                                        );
                                        next[qIndex] = {
                                          ...next[qIndex],
                                          mcqOptions: opts,
                                        };
                                        qm.setMcqGroupQuestions(next);
                                      };

                                      const handleGroupOptionTextClear = () => {
                                        const next = [...qm.mcqGroupQuestions];
                                        const opts = [
                                          ...next[qIndex].mcqOptions,
                                        ];
                                        opts[oIdx] = buildOptionHtml(
                                          "",
                                          optImage,
                                        );
                                        next[qIndex] = {
                                          ...next[qIndex],
                                          mcqOptions: opts,
                                        };
                                        qm.setMcqGroupQuestions(next);
                                      };

                                      const handleGroupOptionImageAttach = (
                                        path,
                                      ) => {
                                        const next = [...qm.mcqGroupQuestions];
                                        const opts = [
                                          ...next[qIndex].mcqOptions,
                                        ];
                                        opts[oIdx] = buildOptionHtml(
                                          optText,
                                          path,
                                        );
                                        next[qIndex] = {
                                          ...next[qIndex],
                                          mcqOptions: opts,
                                        };
                                        qm.setMcqGroupQuestions(next);
                                      };

                                      const handleGroupOptionImageRemove =
                                        () => {
                                          const next = [
                                            ...qm.mcqGroupQuestions,
                                          ];
                                          const opts = [
                                            ...next[qIndex].mcqOptions,
                                          ];
                                          opts[oIdx] = buildOptionHtml(
                                            optText,
                                            "",
                                          );
                                          next[qIndex] = {
                                            ...next[qIndex],
                                            mcqOptions: opts,
                                          };
                                          qm.setMcqGroupQuestions(next);
                                        };

                                      return (
                                        <div
                                          key={oIdx}
                                          className={`flex items-center justify-between gap-2.5 p-3 rounded-2xl border transition-all ${isCorrect ? "bg-emerald-50 border-emerald-500/40 ring-1 ring-emerald-500/20 shadow-xs" : "bg-slate-50/50 border-slate-200 hover:border-slate-300"}`}
                                        >
                                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                            <button
                                              type="button"
                                              onClick={() => {
                                                const next = [
                                                  ...qm.mcqGroupQuestions,
                                                ];
                                                next[qIndex] = {
                                                  ...next[qIndex],
                                                  mcqCorrectAnswer: oIdx,
                                                };
                                                qm.setMcqGroupQuestions(next);
                                              }}
                                              className={`size-6 rounded-full border flex items-center justify-center shrink-0 font-bold text-xs transition-colors cursor-pointer ${isCorrect ? "bg-emerald-500 text-white border-emerald-500 shadow-2xs" : "border-slate-300 text-transparent hover:border-purple-600"}`}
                                              title={
                                                isCorrect
                                                  ? "সঠিক উত্তর হিসেবে নির্বাচিত"
                                                  : "সঠিক উত্তর হিসেবে নির্বাচন করুন"
                                              }
                                            >
                                              ✓
                                            </button>
                                            <span className="font-bold text-slate-600 text-sm shrink-0">
                                              {letter})
                                            </span>

                                            <div className="relative flex-1 min-w-0 flex items-center">
                                              <input
                                                type="text"
                                                placeholder={
                                                  optImage
                                                    ? "শুধু চিত্র (টেক্সট নেই)"
                                                    : `অপশন ${letter} লিখুন...`
                                                }
                                                value={optText}
                                                onChange={(e) =>
                                                  handleGroupOptionTextChange(
                                                    e.target.value,
                                                  )
                                                }
                                                className={`w-full text-xs font-semibold px-2.5 py-1.5 rounded-lg border transition outline-none pr-6 ${
                                                  optText
                                                    ? "bg-white text-slate-800 border-slate-200 focus:border-purple-500 focus:ring-1 focus:ring-purple-200"
                                                    : optImage
                                                      ? "bg-slate-100/80 text-slate-400 italic border-transparent placeholder:text-slate-400"
                                                      : "bg-white text-slate-700 border-dashed border-slate-300 focus:border-purple-500"
                                                }`}
                                              />
                                              {optText && (
                                                <button
                                                  type="button"
                                                  onClick={
                                                    handleGroupOptionTextClear
                                                  }
                                                  className="absolute right-1.5 p-0.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                                                  title="টেক্সট মুছে শুধু চিত্র রাখুন"
                                                >
                                                  <X className="size-3.5" />
                                                </button>
                                              )}
                                            </div>
                                          </div>

                                          <QuestionImageSlot
                                            compact
                                            imageUrl={optImage}
                                            onImageAttached={
                                              handleGroupOptionImageAttach
                                            }
                                            onImageRemoved={
                                              handleGroupOptionImageRemove
                                            }
                                            label={`অপশন ${letter}`}
                                          />
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>

                                {/* Explanation Input */}
                                <div className="space-y-1.5">
                                  <label className="text-[10px] font-bold text-slate-500 uppercase block">
                                    ব্যাখ্যা (ঐচ্ছিক)
                                  </label>
                                  <Editor
                                    value={q.mcqExplanation}
                                    onChange={(val) => {
                                      const next = [...qm.mcqGroupQuestions];
                                      next[qIndex] = {
                                        ...next[qIndex],
                                        mcqExplanation: val,
                                      };
                                      qm.setMcqGroupQuestions(next);
                                    }}
                                    height={150}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              qm.setMcqGroupQuestions([
                                ...qm.mcqGroupQuestions,
                                {
                                  mcqType: "Simple",
                                  mcqQuestionText: "",
                                  mcqStatements: ["", "", ""],
                                  mcqOptions: ["", "", "", ""],
                                  mcqCorrectAnswer: 0,
                                  mcqExplanation: "",
                                },
                              ]);
                            }}
                            className="w-full py-3.5 border-2 border-dashed border-purple-600/40 text-purple-600 hover:bg-purple-600/5 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2"
                          >
                            <Plus className="size-4" />
                            <span>নতুন উপ-প্রশ্ন যোগ করুন</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {qm.formCategory === "Creative" && (
                    <div className="space-y-6">
                      {/* Stem input */}
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                          উদ্দীপক (নরমাল ফন্ট সাইজ ১৬ পিক্সেল রাখতে হবে)
                        </label>
                        <Editor
                          value={qm.creativeStem}
                          onChange={qm.setCreativeStem}
                          placeholder="অনুচ্ছেদ/তথ্যচিত্র এখানে লিখুন যা পড়ে সৃজনশীল প্রশ্নগুলোর উত্তর দিতে হবে..."
                          height={250}
                        />
                      </div>

                      {/* Creative sub questions (ক, খ, গ, ঘ) */}
                      <div className="space-y-4 border-t border-black/[0.05] pt-5">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">
                          প্রশ্নসমূহ
                        </label>

                        {[
                          {
                            id: "A",
                            label: "ক) জ্ঞানমূলক (১ নম্বর)",
                            value: qm.creativeCognitiveA,
                            setter: qm.setCreativeCognitiveA,
                            placeholder: "যেমন: শব্দ কাকে বলে?",
                            answerValue: qm.creativeCognitiveA_Answer,
                            answerSetter: qm.setCreativeCognitiveA_Answer,
                            answerPlaceholder: "ক নং প্রশ্নের উত্তর...",
                          },
                          {
                            id: "B",
                            label: "খ) অনুধাবনমূলক (২ নম্বর)",
                            value: qm.creativeCognitiveB,
                            setter: qm.setCreativeCognitiveB,
                            placeholder: "যেমন: উদাহরণসহ ব্যাখ্যা করো...",
                            answerValue: qm.creativeCognitiveB_Answer,
                            answerSetter: qm.setCreativeCognitiveB_Answer,
                            answerPlaceholder: "খ নং প্রশ্নের উত্তর...",
                          },
                          {
                            id: "C",
                            label: "গ) প্রয়োগমূলক (৩ নম্বর)",
                            value: qm.creativeCognitiveC,
                            setter: qm.setCreativeCognitiveC,
                            placeholder:
                              "যেমন: উদ্দীপকের ঘটনার আলোকে প্রমাণ করো...",
                            answerValue: qm.creativeCognitiveC_Answer,
                            answerSetter: qm.setCreativeCognitiveC_Answer,
                            answerPlaceholder: "গ নং প্রশ্নের উত্তর...",
                          },
                          {
                            id: "D",
                            label: "ঘ) উচ্চতর চিন্তাদক্ষতা (৪ নম্বর)",
                            value: qm.creativeCognitiveD,
                            setter: qm.setCreativeCognitiveD,
                            placeholder:
                              "যেমন: উদ্দীপকের ঘটনাটির যৌক্তিক মূল্যায়ন করো...",
                            answerValue: qm.creativeCognitiveD_Answer,
                            answerSetter: qm.setCreativeCognitiveD_Answer,
                            answerPlaceholder: "ঘ নং প্রশ্নের উত্তর...",
                          },
                        ].map((item) => (
                          <div
                            key={item.id}
                            className="space-y-4 p-4 border border-black/[0.04] bg-white/[0.30] rounded-2xl"
                          >
                            <div className="space-y-1.5">
                              <label className="text-[12px] font-bold text-slate-600 block">
                                {item.label}
                              </label>
                              <Input
                                required
                                placeholder={item.placeholder}
                                value={item.value}
                                onChange={(e) => item.setter(e.target.value)}
                                className="bg-white/[0.45] border-black/[0.08] backdrop-blur-sm focus-visible:ring-purple-600/20 focus-visible:border-purple-600 h-11"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <label className="text-[10px] font-bold text-slate-600 block">
                                {item.id === "A"
                                  ? "ক"
                                  : item.id === "B"
                                    ? "খ"
                                    : item.id === "C"
                                      ? "গ"
                                      : "ঘ"}{" "}
                                নং প্রশ্নের উত্তর{" "}
                                <span className="normal-case tracking-normal">
                                  (নরমাল ফন্ট সাইজ ১৬ পিক্সেল রাখতে হবে)
                                </span>
                              </label>
                              <Editor
                                value={item.answerValue}
                                onChange={item.answerSetter}
                                placeholder={item.answerPlaceholder}
                                height={150}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {!["MCQ", "Creative"].includes(qm.formCategory) && (
                    <div className="space-y-5">
                      {/* Main Question Text */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                          প্রশ্ন (Question){" "}
                          <span className="normal-case tracking-normal">
                            (নরমাল ফন্ট সাইজ ১৬ পিক্সেল রাখতে হবে)
                          </span>
                        </label>
                        <Editor
                          value={qm.generalQuestionText}
                          onChange={qm.setGeneralQuestionText}
                          placeholder="প্রশ্ন লিখুন..."
                          height={200}
                        />
                      </div>

                      {/* Suggested Answer */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                          উত্তর (Answer) - ঐচ্ছিক{" "}
                          <span className="normal-case tracking-normal">
                            (নরমাল ফন্ট সাইজ ১৬ পিক্সেল রাখতে হবে)
                          </span>
                        </label>
                        <Editor
                          value={qm.generalSuggestedAnswer}
                          onChange={qm.setGeneralSuggestedAnswer}
                          placeholder="উত্তর লিখুন..."
                          height={200}
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Marks weight */}
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                            প্রশ্ন নম্বর (Marks)
                          </label>
                          <Input
                            type="number"
                            required
                            value={qm.generalMarks}
                            onChange={(e) =>
                              qm.setGeneralMarks(Number(e.target.value))
                            }
                            className="bg-white/[0.45] border-black/[0.08] backdrop-blur-sm focus-visible:ring-purple-600/20 focus-visible:border-purple-600 h-11"
                            min={1}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Question Metadata Link Section (School, Board, Year, Level, Special Search) */}
                  <div className="p-5 bg-black/[0.01] border border-black/[0.04] rounded-2xl space-y-4 pt-4">
                    <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5 border-b border-black/[0.04] pb-2">
                      <Database className="size-4 text-purple-600" />
                      <span>প্রশ্ন মেটাডাটা লিঙ্ক করুন (ঐচ্ছিক)</span>
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {/* Dynamic Exam History Builder (Board & Year Pairs) */}
                      <div className="col-span-1 sm:col-span-2 lg:col-span-4 bg-white/70 p-4 border border-black/[0.06] rounded-xl space-y-3">
                        <div className="flex justify-between items-center">
                          <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                            পরীক্ষার বোর্ড ও সাল
                          </label>
                          <button
                            type="button"
                            onClick={qm.addExamHistoryRow}
                            className="text-xs font-bold text-purple-600 hover:text-purple-800 flex items-center gap-1 bg-purple-50 hover:bg-purple-100 px-2.5 py-1 rounded-lg border border-purple-200/60 transition cursor-pointer"
                          >
                            <Plus className="size-3.5" />
                            <span>যোগ করুন</span>
                          </button>
                        </div>

                        <div className="space-y-3">
                          {(qm.formExamHistory || []).map((item, idx) => (
                            <div
                              key={idx}
                              className="p-3 bg-slate-50/80 border border-slate-200/80 rounded-xl space-y-2.5 relative"
                            >
                              <div className="flex items-center justify-between gap-2">
                                {/* Board Dropdown Selector */}
                                <div className="w-full sm:w-1/2 relative">
                                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                                    বোর্ড #{idx + 1}
                                  </label>
                                  <div className="relative">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setActiveDropdown(
                                          activeDropdown === `eh-board-${idx}`
                                            ? null
                                            : `eh-board-${idx}`,
                                        )
                                      }
                                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 flex justify-between items-center shadow-xs hover:border-purple-600/40 transition cursor-pointer"
                                    >
                                      <span className="truncate">
                                        {item.board || "বোর্ড নির্বাচন করুন"}
                                      </span>
                                      <ChevronRight
                                        className={`size-3.5 text-slate-400 shrink-0 transition-transform ${activeDropdown === `eh-board-${idx}` ? "rotate-90 text-purple-600" : ""}`}
                                      />
                                    </button>
                                    {activeDropdown === `eh-board-${idx}` && (
                                      <>
                                        <div
                                          className="fixed inset-0 z-10"
                                          onClick={() =>
                                            setActiveDropdown(null)
                                          }
                                        />
                                        <div className="absolute left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-xl z-30 max-h-48 overflow-y-auto p-1 space-y-0.5 animate-in fade-in duration-150">
                                          {activeBoards.map((bd) => (
                                            <button
                                              key={bd._id}
                                              type="button"
                                              onClick={() => {
                                                qm.updateExamHistoryBoard(
                                                  idx,
                                                  bd.name,
                                                );
                                                setActiveDropdown(null);
                                              }}
                                              className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                                                item.board === bd.name
                                                  ? "bg-purple-50 text-purple-700 font-bold"
                                                  : "text-slate-700 hover:bg-slate-50"
                                              }`}
                                            >
                                              {bd.name}
                                            </button>
                                          ))}
                                        </div>
                                      </>
                                    )}
                                  </div>
                                </div>

                                {/* Delete Row Button */}
                                {qm.formExamHistory.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => qm.removeExamHistoryRow(idx)}
                                    className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1.5 rounded-lg border border-red-200/80 transition cursor-pointer self-end mb-0.5"
                                    title="এই সারিটি মুছুন"
                                  >
                                    <Trash2 className="size-4" />
                                  </button>
                                )}
                              </div>

                              {/* Year Chips / Badges */}
                              <div>
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                                  পরীক্ষার সালসমূহ (
                                  {item.years && item.years.length
                                    ? item.years.join(", ")
                                    : "কোনো সাল সিলেক্ট করা হয়নি"}
                                  )
                                </label>
                                <div className="flex flex-wrap gap-1.5">
                                  {activeYears.map((yr) => {
                                    const isSelected =
                                      item.years &&
                                      item.years.includes(yr.name);
                                    return (
                                      <button
                                        key={yr._id}
                                        type="button"
                                        onClick={() =>
                                          qm.toggleExamHistoryYear(idx, yr.name)
                                        }
                                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                                          isSelected
                                            ? "bg-purple-600 text-white border-purple-600 font-bold shadow-xs"
                                            : "bg-white border-slate-200 text-slate-600 hover:bg-slate-100 hover:border-purple-600/30"
                                        }`}
                                      >
                                        {isSelected ? `✓ ${yr.name}` : yr.name}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* School Selection */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                          শীর্ষস্থানীয় স্কুল
                        </label>
                        <div className="relative">
                          <button
                            type="button"
                            onClick={() =>
                              setActiveDropdown(
                                activeDropdown === "school" ? null : "school",
                              )
                            }
                            className={`w-full px-4 border rounded-xl text-sm font-semibold text-slate-700 flex justify-between items-center h-10 shadow-sm truncate pr-8 relative transition-all ${
                              activeDropdown === "school"
                                ? "border-purple-600 ring-4 ring-purple-600/10 bg-white"
                                : qm.formSchool && qm.formSchool.length > 0
                                  ? "border-purple-600/50 bg-white hover:bg-slate-50"
                                  : "border-black/[0.08] bg-white hover:bg-slate-50 hover:border-purple-600/40"
                            }`}
                          >
                            <span className="truncate pr-1">
                              {qm.formSchool && qm.formSchool.length > 0
                                ? qm.formSchool.join(", ")
                                : "স্কুল নির্বাচন করুন"}
                            </span>
                            <ChevronRight
                              className={`size-4 text-slate-400 absolute right-4 transition-transform duration-200 ${activeDropdown === "school" ? "rotate-90" : ""}`}
                            />
                          </button>

                          {activeDropdown === "school" && (
                            <>
                              <div
                                className="fixed inset-0 z-10"
                                onClick={() => {
                                  setActiveDropdown(null);
                                  setSchoolSearchQuery("");
                                }}
                              />
                              <div className="absolute left-0 right-0 mt-1 bg-white border border-black/[0.08] rounded-xl shadow-xl z-20 max-h-64 overflow-y-auto p-1.5 space-y-1 animate-in fade-in slide-in-from-top-1 duration-200">
                                {/* Sticky Search Input */}
                                <div className="sticky top-0 bg-white pt-0.5 pb-1 px-0.5 border-b border-slate-100 z-10">
                                  <div className="relative">
                                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-slate-400" />
                                    <input
                                      type="text"
                                      value={schoolSearchQuery}
                                      onChange={(e) =>
                                        setSchoolSearchQuery(e.target.value)
                                      }
                                      placeholder="স্কুল নাম লিখে খুঁজুন..."
                                      className="w-full pl-8 pr-7 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-purple-600 bg-slate-50/50"
                                      autoFocus
                                      onClick={(e) => e.stopPropagation()}
                                    />
                                    {schoolSearchQuery && (
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setSchoolSearchQuery("");
                                        }}
                                        className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold transition p-0.5"
                                        title="ক্লিয়ার করুন"
                                      >
                                        ✕
                                      </button>
                                    )}
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => {
                                    qm.setFormSchool([]);
                                  }}
                                  className="w-full text-left px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-500 hover:bg-slate-50"
                                >
                                  রিসেট / খালি করুন
                                </button>

                                {activeSchools.filter((sch) =>
                                  !schoolSearchQuery.trim()
                                    ? true
                                    : sch.name
                                        ?.toLowerCase()
                                        .includes(
                                          schoolSearchQuery
                                            .toLowerCase()
                                            .trim(),
                                        ),
                                ).length === 0 ? (
                                  <div className="px-3 py-3 text-xs text-slate-400 text-center italic">
                                    &ldquo;{schoolSearchQuery}&rdquo; দিয়ে কোনো
                                    স্কুল পাওয়া যায়নি
                                  </div>
                                ) : (
                                  activeSchools
                                    .filter((sch) =>
                                      !schoolSearchQuery.trim()
                                        ? true
                                        : sch.name
                                            ?.toLowerCase()
                                            .includes(
                                              schoolSearchQuery
                                                .toLowerCase()
                                                .trim(),
                                            ),
                                    )
                                    .map((sch) => {
                                      const isSelected =
                                        qm.formSchool &&
                                        qm.formSchool.includes(sch.name);
                                      return (
                                        <button
                                          key={sch._id}
                                          type="button"
                                          onClick={() => {
                                            const nextSchools = isSelected
                                              ? qm.formSchool.filter(
                                                  (s) => s !== sch.name,
                                                )
                                              : [
                                                  ...(qm.formSchool || []),
                                                  sch.name,
                                                ];
                                            qm.setFormSchool(nextSchools);
                                          }}
                                          className={`w-full text-left px-3.5 py-2 rounded-lg text-sm font-semibold transition flex justify-between items-center ${
                                            isSelected
                                              ? "bg-purple-50 text-purple-700 font-bold"
                                              : "text-slate-700 hover:bg-slate-50"
                                          }`}
                                        >
                                          <span>{sch.name}</span>
                                          {isSelected && (
                                            <Check className="size-4 shrink-0 text-purple-600" />
                                          )}
                                        </button>
                                      );
                                    })
                                )}
                              </div>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Level Tag Selection */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                          লেভেল (Level)
                        </label>
                        <div className="relative">
                          <button
                            type="button"
                            onClick={() =>
                              setActiveDropdown(
                                activeDropdown === "levelTag"
                                  ? null
                                  : "levelTag",
                              )
                            }
                            className={`w-full px-4 border rounded-xl text-sm font-semibold text-slate-700 flex justify-between items-center h-10 shadow-sm transition-all ${
                              activeDropdown === "levelTag"
                                ? "border-purple-600 ring-4 ring-purple-600/10 bg-white"
                                : qm.formLevelTag
                                  ? "border-purple-600/50 bg-white hover:bg-slate-50"
                                  : "border-black/[0.08] bg-white hover:bg-slate-50 hover:border-purple-600/40"
                            }`}
                          >
                            {qm.formLevelTag || "লেভেল নির্বাচন করুন"}
                            <ChevronRight
                              className={`size-4 text-slate-400 transition-transform duration-200 ${activeDropdown === "levelTag" ? "rotate-90" : ""}`}
                            />
                          </button>

                          {activeDropdown === "levelTag" && (
                            <>
                              <div
                                className="fixed inset-0 z-10"
                                onClick={() => setActiveDropdown(null)}
                              />
                              <div className="absolute left-0 right-0 mt-1 bg-white border border-black/[0.08] rounded-xl shadow-xl z-20 max-h-52 overflow-y-auto p-1.5 space-y-0.5 animate-in fade-in slide-in-from-top-1 duration-200">
                                <button
                                  type="button"
                                  onClick={() => {
                                    qm.setFormLevelTag("");
                                    setActiveDropdown(null);
                                  }}
                                  className="w-full text-left px-3.5 py-2 rounded-lg text-sm font-semibold text-slate-500 hover:bg-slate-50"
                                >
                                  রিসেট / খালি করুন
                                </button>
                                {activeLevels.map((lvl) => (
                                  <button
                                    key={lvl._id}
                                    type="button"
                                    onClick={() => {
                                      qm.setFormLevelTag(lvl.name);
                                      setActiveDropdown(null);
                                    }}
                                    className={`w-full text-left px-3.5 py-2 rounded-lg text-sm font-semibold transition ${
                                      qm.formLevelTag === lvl.name
                                        ? "bg-purple-50 text-purple-700 font-bold"
                                        : "text-slate-700 hover:bg-slate-50"
                                    }`}
                                  >
                                    {lvl.name}
                                  </button>
                                ))}
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Special Search Keywords Multi-Select Tags */}
                    {activeSpecialSearches.length > 0 && (
                      <div className="space-y-2 pt-2 border-t border-black/[0.03] animate-in fade-in duration-300">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                          স্পেশাল সার্চ কিওয়ার্ড লিঙ্ক করুন (ঐচ্ছিক)
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {activeSpecialSearches.map((ss) => {
                            const isSelected = qm.formSpecialSearch.includes(
                              ss.name,
                            );
                            return (
                              <button
                                key={ss._id}
                                type="button"
                                onClick={() => {
                                  qm.setFormSpecialSearch((prev) =>
                                    prev.includes(ss.name)
                                      ? prev.filter((t) => t !== ss.name)
                                      : [...prev, ss.name],
                                  );
                                }}
                                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                                  isSelected
                                    ? "bg-purple-600/10 border-purple-600/30 text-purple-600 font-bold"
                                    : "bg-white border-black/[0.06] text-slate-600 hover:bg-slate-50"
                                }`}
                              >
                                {isSelected ? `✓ #${ss.name}` : `#${ss.name}`}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Draft Questions list inside Step 2 */}
                  {!qm.editingQuestion && qm.questionsList.length > 0 && (
                    <div className="space-y-3 pt-5 border-t border-black/[0.05] animate-in fade-in duration-200">
                      <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                        <Database className="size-4 text-purple-600" />
                        <span>
                          যুক্ত করা প্রশ্নসমূহ ({qm.questionsList.length})
                        </span>
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-48 overflow-y-auto pr-1">
                        {qm.questionsList.map((q, idx) => {
                          const catLabel =
                            getCategoryDisplayName(
                              q.category,
                              qm.selectedSyllabusObj?.subjectId ||
                                qm.selectedSyllabusObj,
                            ) || q.category;
                          const isEditingThis = qm.editingDraftId === q.id;
                          return (
                            <div
                              key={q.id || idx}
                              className={`flex items-center justify-between p-3.5 border rounded-xl text-xs font-semibold text-slate-700 transition-all duration-200 ${
                                isEditingThis
                                  ? "bg-purple-600/5 border-purple-600/30 ring-1 ring-purple-600/20 shadow-sm"
                                  : "bg-white/[0.30] border-black/[0.05]"
                              }`}
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <span className="bg-purple-600/10 text-purple-600 font-bold size-5 rounded-full flex items-center justify-center shrink-0">
                                  {idx + 1}
                                </span>
                                <div className="min-w-0">
                                  <span className="font-bold text-purple-600 mr-2 uppercase text-[9px] bg-purple-600/10 px-1.5 py-0.5 rounded">
                                    {catLabel}
                                  </span>
                                  <span className="truncate block mt-1 font-serif">
                                    {q.category === "MCQ" &&
                                      stripHtml(q.mcqData?.questionText)}
                                    {q.category === "Creative" &&
                                      stripHtml(q.creativeData?.stem)}
                                    {!["MCQ", "Creative"].includes(
                                      q.category,
                                    ) && stripHtml(q.generalData?.questionText)}
                                  </span>
                                </div>
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => qm.editDraftQuestion(q.id)}
                                  className={`p-1.5 rounded-lg transition cursor-pointer ${
                                    isEditingThis
                                      ? "text-purple-600 bg-purple-600/10"
                                      : "text-slate-400 hover:text-purple-600 hover:bg-purple-600/10"
                                  }`}
                                  title="এডিট করুন"
                                >
                                  <Pencil className="size-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteConfirmId(q.id)}
                                  className="text-slate-400 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 transition cursor-pointer"
                                  title="মুছে ফেলুন"
                                >
                                  <Trash2 className="size-4" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Step 2 Action Buttons */}
                  <div className="flex justify-between items-center gap-2 pt-4 sm:pt-6 border-t border-black/[0.05]">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handlePrevStep}
                      className="border-black/[0.10] text-slate-600 hover:bg-black/[0.02] rounded-xl h-8 sm:h-10 px-2.5 sm:px-5 flex items-center gap-1 font-semibold cursor-pointer text-xs sm:text-sm shrink-0"
                    >
                      <ChevronLeft className="size-3.5 sm:size-4" />
                      পেছনে
                    </Button>

                    <div className="flex gap-2 sm:gap-3 flex-wrap justify-end">
                      {qm.editingDraftId ? (
                        <>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={qm.cancelEditDraft}
                            className="border-rose-200 text-rose-650 hover:bg-rose-50 hover:border-rose-300 rounded-xl h-8 sm:h-10 px-2.5 sm:px-5 flex items-center gap-1 font-semibold cursor-pointer bg-white/[0.45] backdrop-blur-sm text-xs sm:text-sm shrink-0"
                          >
                            বাতিল
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={qm.updateDraftQuestion}
                            className="border-emerald-200 text-emerald-650 hover:bg-emerald-50 hover:border-emerald-300 rounded-xl h-8 sm:h-10 px-2.5 sm:px-5 flex items-center gap-1 font-semibold cursor-pointer bg-white/[0.45] backdrop-blur-sm text-xs sm:text-sm shrink-0"
                          >
                            <Save className="size-3.5 sm:size-4" />
                            আপডেট
                          </Button>
                        </>
                      ) : (
                        !qm.editingQuestion && (
                          <Button
                            type="button"
                            onClick={qm.addQuestionToList}
                            className="border-[#900EB0]/20 text-[#900EB0] hover:bg-[#900EB0]/10 hover:border-[#900EB0]/40 rounded-xl h-8 sm:h-10 px-2.5 sm:px-5 flex items-center gap-1 font-semibold cursor-pointer bg-white/[0.45] backdrop-blur-sm text-xs sm:text-sm shrink-0"
                          >
                            <Plus className="size-3.5 sm:size-4" />
                            যোগ করুন
                          </Button>
                        )
                      )}
                      <Button
                        type="button"
                        onClick={handleNextStep}
                        className="bg-[#900EB0] hover:bg-[#720A7B] text-white rounded-xl h-8 sm:h-10 px-3 sm:px-6 flex items-center gap-1 font-semibold cursor-pointer shadow-md shadow-[#900EB0]/20 text-xs sm:text-sm shrink-0"
                      >
                        প্রিভিউ
                        <ChevronRight className="size-3.5 sm:size-4" />
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </motion.div>
          )}

          {/* STEP 3: Live Preview & Submit */}
          {qm.activeStep === 3 && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-6"
            >
              {/* Live Preview Paper Card (Left 2 cols) */}
              <div className="lg:col-span-2 bg-white/[0.80] backdrop-blur-md rounded-2xl border border-black/[0.08] shadow-xl overflow-hidden flex flex-col">
                <div className="border-b border-black/[0.05] bg-white/[0.5] backdrop-blur-md px-3.5 sm:px-6 py-2.5 sm:py-4 flex justify-between items-center gap-2">
                  <h4 className="font-bold text-[10px] sm:text-sm text-slate-800 tracking-wide uppercase font-sans">
                    NCTB Live Exam Preview Sheet
                  </h4>
                  <span className="bg-purple-600/10 text-purple-600 text-[10px] sm:text-[11px] font-bold px-2 py-0.5 sm:px-3 sm:py-1 rounded-full border border-purple-600/20 whitespace-nowrap">
                    শ্রেণী:{" "}
                    {CLASSES_MAP.find((c) => c.value === qm.formClass)?.label}
                  </span>
                </div>

                {/* Exam Sheet Mockup */}
                <div className="p-8 flex-1 bg-white/[0.70] backdrop-blur-sm text-slate-800 space-y-8 select-none font-serif leading-relaxed max-h-[70vh] overflow-y-auto custom-scrollbar">
                  {/* Header details */}
                  {qm.hasValidQuestions && (
                    <div className="text-center space-y-1.5 border-b border-black/[0.05] pb-4">
                      <div className="text-xs text-slate-500 flex justify-center gap-4 font-sans font-semibold">
                        <span>
                          বিষয়:{" "}
                          {qm.formSubjects.find(
                            (s) => s._id === qm.formSubjectId,
                          )?.subjectName || "—"}
                        </span>
                        <span>অধ্যায়: {qm.formChapterNumber || "—"}</span>
                      </div>
                    </div>
                  )}

                  {!qm.hasValidQuestions ? (
                    <div className="py-12 sm:py-16 px-4 flex flex-col items-center justify-center text-center">
                      <div className="size-16 sm:size-20 rounded-3xl bg-purple-50 border border-purple-100 flex items-center justify-center text-[#900EB0] mb-4 shadow-sm">
                        <FileText className="size-8 sm:size-10 stroke-[1.5]" />
                      </div>
                      <h3 className="text-base sm:text-lg font-bold text-slate-800 font-sans">
                        কোনো প্রশ্ন প্রিভিউ নেই
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-500 max-w-md mt-1.5 leading-relaxed font-sans">
                        বর্তমানে প্রিভিউ করার মতো কোনো প্রশ্ন প্রস্তুত নেই।
                        প্রশ্ন তৈরি করতে পূর্ববর্তী ধাপে ফিরে যান অথবা আপনার
                        সংরক্ষিত প্রশ্ন দেখতে নিচের বাটনে ক্লিক করুন।
                      </p>

                      <div className="flex flex-col sm:flex-row items-center gap-3 mt-6">
                        <Button
                          type="button"
                          onClick={() => navigate("/dashboard/my-questions")}
                          className="bg-gradient-to-r from-[#900EB0] to-[#B010CA] hover:from-[#720A7B] hover:to-[#900EB0] text-white font-semibold h-10 px-5 rounded-xl shadow-md shadow-[#900EB0]/20 text-xs sm:text-sm flex items-center gap-2 cursor-pointer transition-all"
                        >
                          <BookOpen className="size-4" />
                          <span>আমার তৈরি প্রশ্ন পেজে যান</span>
                        </Button>

                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => qm.setActiveStep(2)}
                          className="border-slate-200 text-slate-700 hover:bg-slate-100/80 rounded-xl h-10 px-4 text-xs sm:text-sm flex items-center gap-1.5 font-sans cursor-pointer"
                        >
                          <ChevronLeft className="size-4" />
                          <span>প্রশ্ন এডিটরে যান</span>
                        </Button>
                      </div>
                    </div>
                  ) : qm.questionsList.length > 0 ? (
                    <div className="space-y-8 divide-y divide-black/[0.05]">
                      {qm.questionsList.map((q, idx) => {
                        const diffConfig =
                          DIFFICULTY_MAP[q.difficulty] || DIFFICULTY_MAP.Medium;
                        const catLabel =
                          getCategoryDisplayName(
                            q.category,
                            qm.selectedSyllabusObj?.subjectId ||
                              qm.selectedSyllabusObj,
                          ) || q.category;

                        return (
                          <div
                            key={q.id || idx}
                            className={`space-y-4 ${idx > 0 ? "pt-6" : ""}`}
                          >
                            {/* Header tags for this item if multiple */}
                            <div className="flex flex-wrap gap-2 items-center text-[10px] font-sans font-bold text-slate-400 mb-2">
                              <span>
                                প্রশ্ন {(idx + 1).toLocaleString("bn-BD")}
                              </span>
                              <span>•</span>
                              <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded uppercase">
                                {catLabel}
                              </span>
                              <span>•</span>
                              <span
                                className={`px-2 py-0.5 rounded border ${diffConfig.color}`}
                              >
                                {diffConfig.label}
                              </span>
                              {(() => {
                                const formattedYear = getFormattedTagValue(
                                  q.year,
                                );
                                return formattedYear ? (
                                  <>
                                    <span>•</span>
                                    <span className="bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded">
                                      {formattedYear}
                                    </span>
                                  </>
                                ) : null;
                              })()}
                              {(() => {
                                const formattedBoard = getFormattedTagValue(
                                  q.board,
                                );
                                return formattedBoard ? (
                                  <>
                                    <span>•</span>
                                    <span className="bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded">
                                      {formattedBoard}
                                    </span>
                                  </>
                                ) : null;
                              })()}
                              {(() => {
                                const formattedSchool = getFormattedTagValue(
                                  q.school,
                                );
                                return formattedSchool ? (
                                  <>
                                    <span>•</span>
                                    <span className="bg-purple-50 text-purple-700 border border-purple-200 px-2 py-0.5 rounded truncate max-w-[150px]">
                                      {formattedSchool}
                                    </span>
                                  </>
                                ) : null;
                              })()}
                              {q.level && (
                                <>
                                  <span>•</span>
                                  <span className="bg-rose-50 text-rose-700 border border-rose-200 px-2 py-0.5 rounded">
                                    {q.level}
                                  </span>
                                </>
                              )}
                              {q.specialSearch &&
                                q.specialSearch.length > 0 && (
                                  <>
                                    <span>•</span>
                                    <span className="bg-slate-100 text-slate-600 border border-slate-200 px-2 py-0.5 rounded">
                                      {q.specialSearch.join(", ")}
                                    </span>
                                  </>
                                )}
                            </div>

                            {/* MCQ */}
                            {q.category === "MCQ" && q.mcqData && (
                              <div className="space-y-3">
                                {q.mcqData.mcqType === "Contextual" &&
                                  q.mcqData.stem && (
                                    <div className="text-[14px] leading-relaxed font-serif text-slate-800">
                                      <strong className="font-bold text-slate-900 mr-1.5">
                                        উদ্দীপক:
                                      </strong>
                                      <RichTextRender
                                        content={q.mcqData.stem}
                                        inline={true}
                                        className="inline text-[14px] leading-relaxed font-serif text-slate-800"
                                      />
                                    </div>
                                  )}

                                <div className="text-[15px] flex justify-between items-start gap-4 w-full text-slate-800">
                                  <div className="flex gap-2">
                                    <span className="font-normal text-black shrink-0">
                                      {(idx + 1).toLocaleString("bn-BD")}.
                                    </span>
                                    <RichTextRender
                                      content={
                                        q.mcqData.questionText ||
                                        "প্রশ্ন বিবরণ..."
                                      }
                                      className="font-normal"
                                    />
                                  </div>
                                  <span className="text-slate-700 text-xs font-sans font-bold whitespace-nowrap pt-1">
                                    {(q.mcqData?.marks || 1).toLocaleString(
                                      "bn-BD",
                                    )}
                                  </span>
                                </div>
                                {q.mcqData.mcqType === "MultipleCompletion" &&
                                  q.mcqData.statements && (
                                    <div className="space-y-1 pl-8 mt-2 font-normal text-sm font-sans">
                                      {q.mcqData.statements.map(
                                        (st, sIdx) =>
                                          st && (
                                            <div
                                              key={sIdx}
                                              className="flex gap-1 items-start"
                                            >
                                              <span className="shrink-0">
                                                {sIdx === 0
                                                  ? "i. "
                                                  : sIdx === 1
                                                    ? "ii. "
                                                    : "iii. "}
                                              </span>
                                              <RichTextRender
                                                content={st}
                                                className="inline-block font-sans font-normal"
                                              />
                                            </div>
                                          ),
                                      )}
                                      <div className="mt-2 font-semibold">
                                        নিচের কোনটি সঠিক?
                                      </div>
                                    </div>
                                  )}

                                {/* Options Grid */}
                                <div className="grid grid-cols-2 gap-x-8 gap-y-2 pl-6 text-sm font-sans text-black">
                                  {q.mcqData.options &&
                                    q.mcqData.options.map((opt, oIdx) => (
                                      <div
                                        key={oIdx}
                                        className="flex gap-1.5 items-center"
                                      >
                                        <span className="text-black shrink-0 font-normal">
                                          {oIdx === 0
                                            ? "ক)"
                                            : oIdx === 1
                                              ? "খ)"
                                              : oIdx === 2
                                                ? "গ)"
                                                : "ঘ)"}
                                        </span>
                                        <RichTextRender
                                          content={opt || "অপশন..."}
                                          inline
                                          className="font-sans font-normal text-[14px]"
                                        />
                                      </div>
                                    ))}
                                </div>

                                <div className="mt-4 text-xs font-sans text-emerald-600 bg-emerald-50/50 p-2.5 rounded-xl border border-emerald-100 flex items-center gap-2 w-fit">
                                  <CheckCircle2 className="size-4 shrink-0" />
                                  <span>
                                    <strong>সঠিক উত্তর:</strong>{" "}
                                    {q.mcqData.correctAnswer === 0
                                      ? "ক"
                                      : q.mcqData.correctAnswer === 1
                                        ? "খ"
                                        : q.mcqData.correctAnswer === 2
                                          ? "গ"
                                          : "ঘ"}
                                  </span>
                                </div>
                              </div>
                            )}

                            {/* Creative */}
                            {q.category === "Creative" && q.creativeData && (
                              <div className="space-y-5">
                                {q.creativeData.stem && (
                                  <div className="flex items-start gap-1.5 text-[14px] leading-relaxed font-serif text-slate-800">
                                    <strong className="font-bold text-slate-900 shrink-0">
                                      উদ্দীপক:
                                    </strong>
                                    <div className="flex-1 min-w-0">
                                      <RichTextRender
                                        content={q.creativeData.stem}
                                        inline={true}
                                        className="text-[14px] leading-relaxed font-serif text-slate-800"
                                      />
                                    </div>
                                  </div>
                                )}

                                <div className="pl-2 space-y-3.5 text-[14px] font-sans font-normal text-slate-800">
                                  <div className="flex flex-col gap-2">
                                    <div className="flex justify-between items-start gap-2">
                                      <span className="w-6 font-normal text-black">
                                        ক.
                                      </span>
                                      <span className="flex-1 font-serif font-normal text-slate-800">
                                        {q.creativeData.subQuestions?.cognitiveA
                                          ?.text || "জ্ঞানমূলক প্রশ্ন..."}
                                      </span>
                                      <span className="text-slate-700 text-xs font-bold">
                                        {(
                                          q.creativeData.subQuestions
                                            ?.cognitiveA?.marks || 1
                                        ).toLocaleString("bn-BD")}
                                      </span>
                                    </div>
                                    {q.creativeData.subQuestions?.cognitiveA
                                      ?.answer && (
                                      <div className="ml-8 mt-1 p-3 bg-green-50/50 border border-green-100 rounded-lg flex items-start gap-1.5 text-[14px] text-green-800 font-serif">
                                        <span className="font-bold text-green-700 shrink-0 text-[14px]">
                                          উত্তর:
                                        </span>
                                        <div className="flex-1 min-w-0">
                                          <RichTextRender
                                            content={
                                              q.creativeData.subQuestions
                                                .cognitiveA.answer
                                            }
                                            inline={true}
                                            className="text-[14px] font-serif [&_*]:!text-[14px]"
                                          />
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                  <div className="flex flex-col gap-2">
                                    <div className="flex justify-between items-start gap-2">
                                      <span className="w-6 font-normal text-black">
                                        খ.
                                      </span>
                                      <span className="flex-1 font-serif font-normal text-slate-800">
                                        {q.creativeData.subQuestions?.cognitiveB
                                          ?.text || "অনুধাবনমূলক প্রশ্ন..."}
                                      </span>
                                      <span className="text-slate-700 text-xs font-bold">
                                        {(
                                          q.creativeData.subQuestions
                                            ?.cognitiveB?.marks || 2
                                        ).toLocaleString("bn-BD")}
                                      </span>
                                    </div>
                                    {q.creativeData.subQuestions?.cognitiveB
                                      ?.answer && (
                                      <div className="ml-8 mt-1 p-3 bg-green-50/50 border border-green-100 rounded-lg flex items-start gap-1.5 text-[14px] text-green-800 font-serif">
                                        <span className="font-bold text-green-700 shrink-0 text-[14px]">
                                          উত্তর:
                                        </span>
                                        <div className="flex-1 min-w-0">
                                          <RichTextRender
                                            content={
                                              q.creativeData.subQuestions
                                                .cognitiveB.answer
                                            }
                                            inline={true}
                                            className="text-[14px] font-serif [&_*]:!text-[14px]"
                                          />
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                  <div className="flex flex-col gap-2">
                                    <div className="flex justify-between items-start gap-2">
                                      <span className="w-6 font-normal text-black">
                                        গ.
                                      </span>
                                      <span className="flex-1 font-serif font-normal text-slate-800">
                                        {q.creativeData.subQuestions?.cognitiveC
                                          ?.text || "প্রয়োগমূলক প্রশ্ন..."}
                                      </span>
                                      <span className="text-slate-700 text-xs font-bold">
                                        {(
                                          q.creativeData.subQuestions
                                            ?.cognitiveC?.marks || 3
                                        ).toLocaleString("bn-BD")}
                                      </span>
                                    </div>
                                    {q.creativeData.subQuestions?.cognitiveC
                                      ?.answer && (
                                      <div className="ml-8 mt-1 p-3 bg-green-50/50 border border-green-100 rounded-lg flex items-start gap-1.5 text-[15px] text-green-800 font-serif">
                                        <span className="font-bold text-green-700 shrink-0">
                                          উত্তর:
                                        </span>
                                        <div className="flex-1 min-w-0">
                                          <RichTextRender
                                            content={
                                              q.creativeData.subQuestions
                                                .cognitiveC.answer
                                            }
                                            inline={true}
                                          />
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                  <div className="flex flex-col gap-2">
                                    <div className="flex justify-between items-start gap-2">
                                      <span className="w-6 font-normal text-black">
                                        ঘ.
                                      </span>
                                      <span className="flex-1 font-serif font-normal text-slate-800">
                                        {q.creativeData.subQuestions?.cognitiveD
                                          ?.text ||
                                          "উচ্চতর চিন্তাদক্ষতা প্রশ্ন..."}
                                      </span>
                                      <span className="text-slate-700 text-xs font-bold">
                                        {(
                                          q.creativeData.subQuestions
                                            ?.cognitiveD?.marks || 4
                                        ).toLocaleString("bn-BD")}
                                      </span>
                                    </div>
                                    {q.creativeData.subQuestions?.cognitiveD
                                      ?.answer && (
                                      <div className="ml-8 mt-1 p-3 bg-green-50/50 border border-green-100 rounded-lg flex items-start gap-1.5 text-[15px] text-green-800 font-serif">
                                        <span className="font-bold text-green-700 shrink-0">
                                          উত্তর:
                                        </span>
                                        <div className="flex-1 min-w-0">
                                          <RichTextRender
                                            content={
                                              q.creativeData.subQuestions
                                                .cognitiveD.answer
                                            }
                                            inline={true}
                                          />
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* General */}
                            {!["MCQ", "Creative"].includes(q.category) &&
                              q.generalData && (
                                <div className="space-y-4">
                                  <div className="text-[15px] flex justify-between items-start gap-4 w-full text-slate-800">
                                    <div className="flex gap-2 font-medium">
                                      <span className="font-normal text-black shrink-0">
                                        {(idx + 1).toLocaleString("bn-BD")}.
                                      </span>
                                      <RichTextRender
                                        content={
                                          q.generalData.questionText ||
                                          "প্রশ্ন বিবরণ..."
                                        }
                                        className="font-serif font-normal inline-block"
                                      />
                                    </div>
                                    <span className="text-slate-700 text-xs font-sans font-bold whitespace-nowrap pt-1">
                                      {(
                                        q.generalData.marks || 0
                                      ).toLocaleString("bn-BD")}
                                    </span>
                                  </div>

                                  {q.generalData.stem && (
                                    <div className="leading-relaxed text-slate-700 font-serif">
                                      <RichTextRender
                                        content={q.generalData.stem}
                                      />
                                    </div>
                                  )}

                                  {q.generalData.suggestedAnswer && (() => {
                                    const isBlockFormatted =
                                      ["LetterWriting", "Amplification", "Essay", "ReportWriting", "Paragraph", "BroadQuestion", "DescriptiveQuestion", "Translation", "Poem", "PoemTheme", "ProseTheme"].includes(
                                        q.category,
                                      ) ||
                                      (q.generalData.suggestedAnswer.match(/<p[\s>]/gi) || []).length > 1;

                                    return (
                                      <div
                                        className={
                                          q.category === "Amplification"
                                            ? "amplification-solution text-sm text-slate-700 leading-relaxed pt-1 space-y-2 [&_p]:mb-2.5 last:[&_p]:mb-0"
                                            : "text-[14px] text-slate-700 leading-relaxed pt-1 space-y-1"
                                        }
                                      >
                                        {isBlockFormatted ? (
                                          ["Summary", "Substance"].includes(q.category) && (
                                            <span className="font-bold text-slate-800 block text-xs uppercase tracking-wider">
                                              {q.category === "Summary"
                                                ? "সারাংশ:"
                                                : "সারমর্ম:"}
                                            </span>
                                          )
                                        ) : (
                                          !/^\s*(?:<[^>]+>)*\s*(?:উত্তর|সারাংশ|সারমর্ম|মূলভাব|বঙ্গানুবাদ)\s*(?::|ঃ)/i.test(
                                            q.generalData.suggestedAnswer,
                                          ) && (
                                            <strong className="text-inherit mr-1.5">
                                              {q.category === "Summary"
                                                ? "সারাংশ: "
                                                : q.category === "Substance"
                                                  ? "সারমর্ম: "
                                                  : "উত্তর: "}
                                            </strong>
                                          )
                                        )}
                                        <RichTextRender
                                          content={q.generalData.suggestedAnswer}
                                          className={
                                            isBlockFormatted
                                              ? "block"
                                              : "inline-block font-serif"
                                          }
                                          inline={!isBlockFormatted}
                                        />
                                      </div>
                                    );
                                  })()}
                                </div>
                              )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {/* Metadata Tags for Single Question Preview */}
                      {(qm.formYear.length > 0 ||
                        qm.formBoard.length > 0 ||
                        qm.formSchool.length > 0 ||
                        qm.formLevel ||
                        qm.formSpecialSearch.length > 0) && (
                        <div className="flex flex-wrap gap-2 items-center text-[10px] font-sans font-bold text-slate-400 mb-2 border-b border-black/[0.03] pb-2">
                          <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded uppercase">
                            {getCategoryDisplayName(
                              qm.formCategory,
                              qm.selectedSyllabusObj?.subjectId ||
                                qm.selectedSyllabusObj,
                            ) || qm.formCategory}
                          </span>
                          <span>•</span>
                          <span
                            className={`px-2 py-0.5 rounded border ${(DIFFICULTY_MAP[qm.formDifficulty] || DIFFICULTY_MAP.Medium).color}`}
                          >
                            {
                              (
                                DIFFICULTY_MAP[qm.formDifficulty] ||
                                DIFFICULTY_MAP.Medium
                              ).label
                            }
                          </span>
                          {qm.formYear && qm.formYear.length > 0 && (
                            <>
                              <span>•</span>
                              <span className="bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded">
                                {qm.formYear.join(", ")}
                              </span>
                            </>
                          )}
                          {qm.formBoard && qm.formBoard.length > 0 && (
                            <>
                              <span>•</span>
                              <span className="bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded">
                                {qm.formBoard.join(", ")}
                              </span>
                            </>
                          )}
                          {qm.formSchool && qm.formSchool.length > 0 && (
                            <>
                              <span>•</span>
                              <span
                                className="bg-purple-50 text-purple-700 border border-purple-200 px-2 py-0.5 rounded truncate max-w-[150px]"
                                title={qm.formSchool.join(", ")}
                              >
                                {qm.formSchool.join(", ")}
                              </span>
                            </>
                          )}
                          {qm.formLevel && (
                            <>
                              <span>•</span>
                              <span className="bg-rose-50 text-rose-700 border border-rose-200 px-2 py-0.5 rounded">
                                {LEVEL_LABELS[qm.formLevel] || qm.formLevel}
                              </span>
                            </>
                          )}
                          {qm.formSpecialSearch &&
                            qm.formSpecialSearch.length > 0 && (
                              <>
                                <span>•</span>
                                <span className="bg-slate-100 text-slate-600 border border-slate-200 px-2 py-0.5 rounded">
                                  {qm.formSpecialSearch.join(", ")}
                                </span>
                              </>
                            )}
                        </div>
                      )}

                      {/* Current Single Question Preview */}
                      {qm.formCategory === "MCQ" &&
                      qm.isGroupedMcq &&
                      qm.mcqGroupQuestions?.length > 0 ? (
                        <div className="space-y-6">
                          <div className="text-[14px] leading-relaxed font-serif text-slate-800">
                            <RichTextRender
                              content={qm.mcqStem || ""}
                              inline={true}
                              className="inline text-[14px] leading-relaxed font-serif text-slate-800"
                            />
                          </div>

                          <div className="space-y-6 divide-y divide-black/[0.05]">
                            {qm.mcqGroupQuestions.map((q, qIdx) => (
                              <div
                                key={qIdx}
                                className={`space-y-2.5 ${qIdx > 0 ? "pt-6" : ""}`}
                              >
                                <div className="text-[15px] flex justify-between items-start gap-4 w-full">
                                  <div className="flex gap-2">
                                    <span className="font-normal text-black shrink-0">
                                      {(qIdx + 1).toLocaleString("bn-BD")}.
                                    </span>
                                    <RichTextRender
                                      content={
                                        q.mcqQuestionText || "প্রশ্ন বিবরণ"
                                      }
                                    />
                                  </div>
                                  <span className="text-slate-700 text-xs font-sans font-bold whitespace-nowrap pt-1">
                                    ১
                                  </span>
                                </div>
                                {q.mcqType === "MultipleCompletion" &&
                                  q.mcqStatements && (
                                    <div className="space-y-1 pl-6 mt-2 font-normal text-sm font-sans">
                                      {q.mcqStatements.map(
                                        (st, idx) =>
                                          st && (
                                            <div
                                              key={idx}
                                              className="flex gap-1 items-start"
                                            >
                                              <span className="shrink-0">
                                                {idx === 0
                                                  ? "i. "
                                                  : idx === 1
                                                    ? "ii. "
                                                    : "iii. "}
                                              </span>
                                              <RichTextRender
                                                content={st}
                                                className="inline-block font-sans font-normal"
                                              />
                                            </div>
                                          ),
                                      )}
                                      <div className="mt-2 font-semibold">
                                        নিচের কোনটি সঠিক?
                                      </div>
                                    </div>
                                  )}
                                <div className="grid grid-cols-2 gap-x-8 gap-y-2 pl-6 text-[14px] font-sans text-black">
                                  {q.mcqOptions &&
                                    q.mcqOptions.map((opt, optIdx) => (
                                      <div
                                        key={optIdx}
                                        className="flex gap-1.5 items-start"
                                      >
                                        <span className="font-normal text-black shrink-0">
                                          {optIdx === 0
                                            ? "ক)"
                                            : optIdx === 1
                                              ? "খ)"
                                              : optIdx === 2
                                                ? "গ)"
                                                : "ঘ)"}
                                        </span>
                                        <RichTextRender
                                          content={opt || "অপশন..."}
                                          inline
                                          className="font-sans font-normal text-black"
                                        />
                                      </div>
                                    ))}
                                </div>
                                {/* Correct Answer Badge */}
                                <div className="mt-4 pt-3 border-t border-black/[0.02] text-xs font-sans flex items-center gap-2 text-emerald-600 bg-emerald-50/50 p-2.5 rounded-xl border border-emerald-100">
                                  <CheckCircle2 className="size-4 shrink-0" />
                                  <span>
                                    <strong>সঠিক উত্তর:</strong>{" "}
                                    {q.mcqCorrectAnswer === 0
                                      ? "ক"
                                      : q.mcqCorrectAnswer === 1
                                        ? "খ"
                                        : q.mcqCorrectAnswer === 2
                                          ? "গ"
                                          : "ঘ"}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : qm.formCategory === "MCQ" &&
                        qm.mcqQuestionText &&
                        !qm.isGroupedMcq ? (
                        <div className="space-y-4">
                          {qm.mcqType === "Contextual" && qm.mcqStem && (
                            <div className="flex items-start gap-1.5 text-[14px] leading-relaxed font-serif text-slate-800">
                              <strong className="font-bold text-slate-900 shrink-0">
                                উদ্দীপক:
                              </strong>
                              <div className="flex-1 min-w-0">
                                <RichTextRender
                                  content={qm.mcqStem}
                                  inline={true}
                                  className="text-[14px] leading-relaxed font-serif text-slate-800"
                                />
                              </div>
                            </div>
                          )}

                          <div className="space-y-2.5">
                            <div className="text-[15px] flex justify-between items-start gap-4 w-full">
                              <div className="flex gap-2">
                                <span className="font-normal text-black shrink-0">
                                  ১.
                                </span>
                                <RichTextRender
                                  content={qm.mcqQuestionText || "প্রশ্ন বিবরণ"}
                                />
                              </div>
                              <span className="text-slate-700 text-xs font-sans font-bold whitespace-nowrap pt-1 ">
                                ১
                              </span>
                            </div>
                            {qm.mcqType === "MultipleCompletion" && (
                              <div className="space-y-1 pl-6 mt-2 font-normal text-sm font-sans">
                                {qm.mcqStatements.map(
                                  (st, idx) =>
                                    st && (
                                      <div
                                        key={idx}
                                        className="flex gap-1 items-start"
                                      >
                                        <span className="shrink-0">
                                          {idx === 0
                                            ? "i. "
                                            : idx === 1
                                              ? "ii. "
                                              : "iii. "}
                                        </span>
                                        <RichTextRender
                                          content={st}
                                          className="inline-block font-sans font-normal"
                                        />
                                      </div>
                                    ),
                                )}
                                <div className="mt-2 font-semibold">
                                  নিচের কোনটি সঠিক?
                                </div>
                              </div>
                            )}

                            {/* Options Grid */}
                            <div className="grid grid-cols-2 gap-x-8 gap-y-2 pl-6 text-[14px] font-sans text-black">
                              {qm.mcqOptions.map((opt, idx) => (
                                <div
                                  key={idx}
                                  className="flex gap-1.5 items-start"
                                >
                                  <span className="font-normal text-black shrink-0">
                                    {idx === 0
                                      ? "ক)"
                                      : idx === 1
                                        ? "খ)"
                                        : idx === 2
                                          ? "গ)"
                                          : "ঘ)"}
                                  </span>
                                  <RichTextRender
                                    content={opt || "অপশন..."}
                                    inline
                                    className="font-sans font-normal text-black"
                                  />
                                </div>
                              ))}
                            </div>

                            {/* Correct Answer Badge */}
                            <div className="mt-6 pt-4 border-t border-black/[0.05] text-xs font-sans flex items-center gap-2 text-emerald-600 bg-emerald-50/50 p-2.5 rounded-xl border border-emerald-100">
                              <CheckCircle2 className="size-4 shrink-0" />
                              <span>
                                <strong>সঠিক উত্তর:</strong>{" "}
                                {qm.mcqCorrectAnswer === 0
                                  ? "ক"
                                  : qm.mcqCorrectAnswer === 1
                                    ? "খ"
                                    : qm.mcqCorrectAnswer === 2
                                      ? "গ"
                                      : "ঘ"}
                              </span>
                            </div>
                          </div>
                        </div>
                      ) : null}

                      {qm.formCategory === "Creative" && qm.creativeStem && (
                        <div className="space-y-4">
                          {qm.creativeStem && (
                            <div className="flex items-start gap-1.5 text-[14px] leading-relaxed font-serif text-slate-800">
                              <strong className="font-bold text-slate-900 shrink-0">
                                উদ্দীপক:
                              </strong>
                              <div className="flex-1 min-w-0">
                                <RichTextRender
                                  content={qm.creativeStem}
                                  inline={true}
                                  className="text-[14px] leading-relaxed font-serif text-slate-800"
                                />
                              </div>
                            </div>
                          )}

                          <div className="pl-2 space-y-3.5 text-[14px] font-sans font-normal text-slate-800">
                            <div className="flex flex-col gap-2">
                              <div className="flex justify-between items-start gap-2">
                                <span className="w-6 font-normal text-black">
                                  ক.
                                </span>
                                <span className="flex-1 font-serif font-normal text-slate-800 text-[14px]">
                                  {qm.creativeCognitiveA ||
                                    "জ্ঞানমূলক প্রশ্ন..."}
                                </span>
                                <span className="text-slate-700 text-xs font-serif font-bold">
                                  ১
                                </span>
                              </div>
                              {qm.creativeCognitiveA_Answer && (
                                <div className="ml-8 mt-1 p-3 bg-green-50/50 border border-green-100 rounded-lg flex items-start gap-1.5 text-[14px] text-green-800 font-serif">
                                  <span className="font-bold text-green-700 shrink-0 text-[14px]">
                                    উত্তর:
                                  </span>
                                  <div className="flex-1 min-w-0">
                                    <RichTextRender
                                      content={qm.creativeCognitiveA_Answer}
                                      inline={true}
                                      className="text-[14px] font-serif [&_*]:!text-[14px]"
                                    />
                                  </div>
                                </div>
                              )}
                            </div>
                            <div className="flex flex-col gap-2">
                              <div className="flex justify-between items-start gap-2">
                                <span className="w-6 font-normal text-black">
                                  খ.
                                </span>
                                <span className="flex-1 font-serif font-normal text-slate-800 text-[14px]">
                                  {qm.creativeCognitiveB ||
                                    "অনুধাবনমূলক প্রশ্ন..."}
                                </span>
                                <span className="text-slate-700 text-xs font-serif font-bold">
                                  ২
                                </span>
                              </div>
                              {qm.creativeCognitiveB_Answer && (
                                <div className="ml-8 mt-1 p-3 bg-green-50/50 border border-green-100 rounded-lg flex items-start gap-1.5 text-[14px] text-green-800 font-serif">
                                  <span className="font-bold text-green-700 shrink-0 text-[14px]">
                                    উত্তর:
                                  </span>
                                  <div className="flex-1 min-w-0">
                                    <RichTextRender
                                      content={qm.creativeCognitiveB_Answer}
                                      inline={true}
                                      className="text-[14px] font-serif [&_*]:!text-[14px]"
                                    />
                                  </div>
                                </div>
                              )}
                            </div>
                            <div className="flex flex-col gap-2">
                              <div className="flex justify-between items-start gap-2">
                                <span className="w-6 font-normal text-black">
                                  গ.
                                </span>
                                <span className="flex-1 font-serif font-normal text-slate-800 text-[14px]">
                                  {qm.creativeCognitiveC ||
                                    "প্রয়োগমূলক প্রশ্ন..."}
                                </span>
                                <span className="text-slate-700 text-xs font-serif font-bold">
                                  ৩
                                </span>
                              </div>
                              {qm.creativeCognitiveC_Answer && (
                                <div className="ml-8 mt-1 p-3 bg-green-50/50 border border-green-100 rounded-lg flex items-start gap-1.5 text-[14px] text-green-800 font-serif">
                                  <span className="font-bold text-green-700 shrink-0 text-[14px]">
                                    উত্তর:
                                  </span>
                                  <div className="flex-1 min-w-0">
                                    <RichTextRender
                                      content={qm.creativeCognitiveC_Answer}
                                      inline={true}
                                      className="text-[14px] font-serif [&_*]:!text-[14px]"
                                    />
                                  </div>
                                </div>
                              )}
                            </div>
                            <div className="flex flex-col gap-2">
                              <div className="flex justify-between items-start gap-2">
                                <span className="w-6 font-normal text-black">
                                  ঘ.
                                </span>
                                <span className="flex-1 font-serif font-normal text-slate-800 text-[14px]">
                                  {qm.creativeCognitiveD ||
                                    "উচ্চতর চিন্তাদক্ষতা প্রশ্ন..."}
                                </span>
                                <span className="text-slate-700 text-xs font-serif font-bold">
                                  ৪
                                </span>
                              </div>
                              {qm.creativeCognitiveD_Answer && (
                                <div className="ml-8 mt-1 p-3 bg-green-50/50 border border-green-100 rounded-lg flex items-start gap-1.5 text-[14px] text-green-800 font-serif">
                                  <span className="font-bold text-green-700 shrink-0 text-[14px]">
                                    উত্তর:
                                  </span>
                                  <div className="flex-1 min-w-0">
                                    <RichTextRender
                                      content={qm.creativeCognitiveD_Answer}
                                      inline={true}
                                      className="text-[14px] font-serif [&_*]:!text-[14px]"
                                    />
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                      {!["MCQ", "Creative"].includes(qm.formCategory) &&
                        qm.generalQuestionText && (
                          <div className="space-y-4">
                            {qm.generalStem && (
                              <div className="p-4 bg-white/[0.40] border border-black/[0.04] shadow-sm rounded-xl text-sm font-serif">
                                <RichTextRender content={qm.generalStem} />
                              </div>
                            )}

                            <div className="text-[15px] flex justify-between items-start gap-4 w-full text-slate-800">
                              <div className="flex gap-2">
                                <span className="font-bold shrink-0">১.</span>
                                <RichTextRender
                                  content={
                                    qm.generalQuestionText || "প্রশ্ন বিবরণ"
                                  }
                                  className="font-serif font-normal inline-block"
                                />
                              </div>
                              <span className="text-slate-700 text-xs font-sans font-bold whitespace-nowrap pt-1 ">
                                {qm.generalMarks}
                              </span>
                            </div>

                            {qm.generalSuggestedAnswer && (() => {
                              const isBlockFormatted =
                                ["LetterWriting", "Amplification", "Essay", "ReportWriting", "Paragraph", "BroadQuestion", "DescriptiveQuestion", "Translation", "Poem", "PoemTheme", "ProseTheme"].includes(
                                  qm.formCategory,
                                ) ||
                                (qm.generalSuggestedAnswer.match(/<p[\s>]/gi) || []).length > 1;

                              return (
                                <div className="p-3.5 bg-[#4F46E5]/5 border border-[#4F46E5]/10 rounded-xl text-[14px] text-slate-700">
                                  <div className="leading-relaxed text-slate-800">
                                    <RichTextRender
                                      content={qm.generalSuggestedAnswer}
                                      inline={!isBlockFormatted}
                                      className="block"
                                    />
                                  </div>
                                </div>
                              );
                            })()}
                          </div>
                        )}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Sidebar (Right 1 col) */}
              <div className="bg-glass p-3.5 sm:p-6 rounded-2xl border border-black/[0.05] backdrop-blur-md shadow-sm space-y-3 sm:space-y-4 h-fit">
                <h4 className="font-bold text-slate-800 text-sm sm:text-[16px] border-b border-black/[0.05] pb-2 flex items-center gap-1.5 sm:gap-2">
                  <Database className="size-3.5 sm:size-4 text-[#900EB0]" />
                  সংরক্ষণ করুন
                </h4>

                <p className="text-[11px] sm:text-xs text-slate-500 leading-relaxed">
                  {!qm.hasValidQuestions
                    ? "ডাটাবেজে সংরক্ষণ করার জন্য কোনো প্রশ্ন নেই।"
                    : "সব তথ্য পুনরায় যাচাই করে ডাটাবেজে সেভ করুন। প্রশ্ন সংরক্ষণের পর আপনার 'আমার তৈরি প্রশ্ন' মডিউলে দেখতে পাবেন।"}
                </p>

                <div className="space-y-2 pt-2">
                  <RippleButton
                    onClick={qm.handleSaveQuestion}
                    disabled={!qm.hasValidQuestions || qm.formLoading}
                    className={`w-full flex items-center justify-center gap-2 text-white font-semibold h-9 sm:h-11 rounded-xl shadow-md shadow-[#900EB0]/20 text-xs sm:text-base ${
                      !qm.hasValidQuestions || qm.formLoading
                        ? "opacity-40 cursor-not-allowed bg-slate-400 shadow-none pointer-events-none"
                        : "bg-gradient-to-r from-[#900EB0] to-[#B010CA] hover:from-[#720A7B] hover:to-[#900EB0] cursor-pointer"
                    }`}
                  >
                    <Save className="size-3.5 sm:size-4" />
                    {qm.formLoading ? "সংরক্ষণ হচ্ছে..." : "ডাটাবেজে সেভ করুন"}
                    {qm.hasValidQuestions && !qm.formLoading && (
                      <RippleButtonRipples color="rgba(255, 255, 255, 0.3)" />
                    )}
                  </RippleButton>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={handlePrevStep}
                    disabled={qm.formLoading}
                    className="w-full border-black/[0.10] text-slate-600 hover:bg-black/[0.02] rounded-xl h-8 sm:h-10 px-3 sm:px-5 flex items-center justify-center gap-1 font-semibold bg-white/[0.45] backdrop-blur-sm shadow-sm text-xs sm:text-sm"
                  >
                    <ChevronLeft className="size-3.5 sm:size-4" />
                    পেছনে
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={!!deleteConfirmId}
        onOpenChange={(open) => !open && setDeleteConfirmId(null)}
      >
        <DialogContent className="max-w-md p-0 border border-slate-200/50 overflow-hidden bg-glass-elevated backdrop-blur-xl shadow-2xl rounded-2xl relative font-bengali">
          <div className="p-6 space-y-4">
            <DialogHeader className="space-y-3 text-left">
              <div className="size-12 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 shadow-sm">
                <AlertCircle
                  className="size-6 text-rose-600 animate-pulse"
                  strokeWidth={2.5}
                />
              </div>
              <DialogTitle className="text-lg font-bold text-slate-900 tracking-tight">
                প্রশ্নটি কি মুছে ফেলতে চান?
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-600 leading-relaxed font-medium">
                প্রশ্নটি মুছে ফেললে তা তালিকা থেকে সম্পূর্ণভাবে চলে যাবে। আপনি
                কি নিশ্চিতভাবে এটি মুছে ফেলতে চান?
              </DialogDescription>
            </DialogHeader>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200/60">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDeleteConfirmId(null)}
                className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 font-semibold text-xs transition cursor-pointer shadow-sm h-10"
              >
                বাতিল করুন
              </Button>
              <Button
                type="button"
                onClick={() => {
                  qm.removeQuestionFromList(deleteConfirmId);
                  setDeleteConfirmId(null);
                }}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white font-bold text-xs shadow-md shadow-red-500/20 transition flex items-center gap-2 cursor-pointer h-10"
              >
                <Trash2 className="size-4 text-white" />
                হ্যাঁ, মুছে ফেলুন
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
