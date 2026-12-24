import QuestionListSkeleton from "@/components/skeletons/QuestionListSkeleton";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { CATEGORIES_MAP, getCategoryDisplayName } from "@/constants/categories";
import { CLASSES_MAP } from "@/constants/classes";
import { groupPassageQuestions } from "@/lib/questionUtils";
import QuestionFolderExplorer from "@/pages/MyQuestions/components/QuestionFolderExplorer";
import QuestionMetadataTooltip from "@/pages/MyQuestions/components/QuestionMetadataTooltip";
import { getStructuredGeneralData } from "@/utils/generalQuestionUtils";
import {
  AlertCircle,
  ArrowDownWideNarrow,
  ArrowUpNarrowWide,
  BookOpen,
  Calendar,
  Check,
  CheckSquare,
  ChevronDown,
  Database,
  Edit3,
  Eye,
  EyeOff,
  Filter,
  GraduationCap,
  HelpCircle,
  Loader2,
  Plus,
  RotateCcw,
  School,
  Search,
  Sparkles,
  Trash2,
  User,
  X,
  XCircle,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import React from "react";
import { toast } from "sonner";
import RichTextRender from "../../components/RichTextRender.jsx";
import { useQuestionBank } from "./hook/useQuestionBank";

const TYPE_LABELS = {
  School: "স্কুল (School)",
  College: "কলেজ (College)",
  Madrasah: "মাদ্রাসা (Madrasah)",
};

const LEVEL_LABELS = {
  Primary: "প্রাথমিক (Primary)",
  Secondary: "মাধ্যমিক (Secondary)",
  "Higher Secondary": "উচ্চমাধ্যমিক (Higher Secondary)",
  Ebtedayee: "ইবতেদায়ী (Ebtedayee)",
  Dakhil: "দাখিল (Dakhil)",
  Alim: "আলিম (Alim)",
};

const DIFFICULTY_MAP = {
  Easy: {
    label: "সহজ",
    color: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20",
  },
  Medium: {
    label: "মধ্যম",
    color: "bg-[#F97316]/10 text-[#F97316] border-[#F97316]/20",
  },
  Hard: {
    label: "কঠিন",
    color: "bg-rose-500/10 text-rose-700 border-rose-500/20",
  },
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

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const cardVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      type: "spring",
      stiffness: 100,
      damping: 15,
    },
  },
};

export default function QuestionBank() {
  const {
    hierarchy,
    navigate,
    qm,
    role,
    isLoading,
    isError,
    refetch,
    selectedPreviewQuestion,
    setSelectedPreviewQuestion,
    deleteConfirmId,
    setDeleteConfirmId,
    showFilters,
    setShowFilters,
    filterActiveTypes,
    filterActiveLevels,
    filterActiveClasses,
    handleFilterTypeChange,
    handleFilterLevelChange,
    filterSubjects,
    filterChapters,
    handleResetFilters,
    handleFilterCreatorChange,
    handleFilterStartDateChange,
    handleFilterEndDateChange,
    handleClearDateFilters,
    handleEdit,
    canFilterByCreator,
    creatorsList,
    handleDeleteConfirm,
    canManageQuestion,
    formatBengaliDate,
    getActiveCategories,
    totalCount,
    mcqCount,
    creativeCount,
    otherCount,
    stats,
    // Pagination & Infinite Scroll exports
    pageSize,
    setPageSize,
    visibleQuestions,
    hasMore,
    fetchNextPage,
    isFetchingNextPage,
  } = useQuestionBank();

  const [showAnswers, setShowAnswers] = React.useState(false);
  const [showModalAnswers, setShowModalAnswers] = React.useState(false);
  const [expandedAnswerIds, setExpandedAnswerIds] = React.useState({});

  const toggleIndividualAnswer = (id) => {
    setExpandedAnswerIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const observerRef = React.useRef(null);
  React.useEffect(() => {
    if (!observerRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.1 },
    );
    observer.observe(observerRef.current);
    return () => observer.disconnect();
  }, [hasMore, fetchNextPage, isFetchingNextPage]);

  const hasActiveFilters =
    qm.filterType ||
    qm.filterLevel ||
    qm.filterClass ||
    qm.filterSubjectId ||
    qm.filterChapter ||
    qm.filterCategory ||
    qm.filterDifficulty ||
    qm.filterSearch ||
    qm.filterVersion ||
    qm.filterCreatorId ||
    qm.filterStartDate ||
    qm.filterEndDate;

  const formatBnShortDate = (ymd) => {
    if (!ymd || !/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return "";
    const [y, m, d] = ymd.split("-");
    const digits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
    const conv = (s) => s.replace(/\d/g, (ch) => digits[Number(ch)] ?? ch);
    return `${conv(d)}/${conv(m)}/${conv(y)}`;
  };

  return (
    <div className="space-y-6 pb-12 w-full font-bengali">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3.5 sm:gap-4 bg-glass p-3.5 sm:p-6 rounded-2xl border border-black/[0.05] backdrop-blur-md shadow-sm">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="p-2 sm:p-2.5 bg-[#900EB0]/10 border border-[#900EB0]/20 text-[#900EB0] rounded-xl sm:rounded-2xl shrink-0 shadow-xs">
            <Database className="size-5 sm:size-6" />
          </div>
          <div>
            <h1 className="text-base sm:text-2xl font-bold text-slate-800 tracking-tight font-sans">
              প্রশ্নব্যাংক
            </h1>
            <p className="text-slate-500 text-xs sm:text-sm mt-0.5 sm:mt-1">
              সকল বিষয়ের অধ্যায়ভিত্তিক সৃজনশীল ও MCQ প্রশ্নভাণ্ডার
            </p>
          </div>
        </div>
        {/* Only Question Creator role is allowed to add questions based on App.jsx guard, 
            but administrators can too or we can just redirect them to page and guard handles it */}
        {role === "Question Creator" && (
          <Button
            onClick={() => navigate("/dashboard/add-question")}
            className="bg-[#900EB0] hover:bg-[#720A7B] text-white rounded-xl h-8 sm:h-11 px-3.5 sm:px-5 flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-semibold shadow-md shadow-[#900EB0]/20 cursor-pointer"
          >
            <Plus className="size-3.5 sm:size-4" />
            প্রশ্ন তৈরি করুন
          </Button>
        )}
      </div>

      {/* Statistics Banner */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-4"
      >
        {[
          {
            label: "মোট প্রশ্ন",
            count: totalCount,
            color: "text-[#900EB0]",
            bg: "from-[#900EB0]/15 to-[#B010CA]/15",
            border: "hover:border-[#900EB0]/30",
            icon: Database,
          },
          {
            label: "MCQ প্রশ্ন",
            count: mcqCount,
            color: "text-[#10B981]",
            bg: "from-[#10B981]/10 to-[#059669]/10",
            border: "hover:border-[#10B981]/35",
            icon: CheckSquare,
          },
          {
            label: "সৃজনশীল (CQ)",
            count: creativeCount,
            color: "text-[#F97316]",
            bg: "from-[#F97316]/10 to-[#EA580C]/10",
            border: "hover:border-[#F97316]/35",
            icon: Sparkles,
          },
          {
            label: "সংক্ষিপ্ত ও অন্যান্য",
            count: otherCount,
            color: "text-[#8B5CF6]",
            bg: "from-[#8B5CF6]/15 to-[#7C3AED]/15",
            border: "hover:border-[#8B5CF6]/35",
            icon: HelpCircle,
          },
        ].map((stat, i) => {
          const IconComponent = stat.icon;
          return (
            <motion.div
              key={i}
              variants={cardVariants}
              whileHover={{ y: -6 }}
              className={`group relative bg-white/[0.45] hover:bg-white/[0.65] p-3.5 sm:p-5 rounded-2xl border border-black/[0.04] ${stat.border} backdrop-blur-md shadow-sm hover:shadow-md transition-colors duration-200 flex items-center justify-between overflow-hidden cursor-default`}
            >
              {/* Ultra premium subtle glow background effect */}
              <div
                className={`absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-gradient-to-br ${stat.bg} blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700`}
              />

              <div className="relative z-10 space-y-1 sm:space-y-1.5">
                <span className="text-[11px] sm:text-sm font-bold text-slate-600 block uppercase tracking-wider font-sans">
                  {stat.label}
                </span>
                <span className="text-xl sm:text-3xl font-extrabold text-slate-800 block font-sans tracking-tight">
                  {stat.count.toLocaleString("bn-BD")}
                </span>
              </div>

              <div
                className={`relative z-10 size-9 sm:size-12 rounded-xl bg-gradient-to-br ${stat.bg} ${stat.color} flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform duration-500 ease-out`}
              >
                <IconComponent className="size-4 sm:size-5.5 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6" />
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Institution Type Statistics Banner */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-4"
      >
        {[
          {
            label: "স্কুলের মোট প্রশ্ন",
            count: stats.school,
            color: "text-[#4F46E5]",
            bg: "from-[#4F46E5]/10 to-[#8B5CF6]/10",
            border: "hover:border-[#4F46E5]/35",
            icon: School,
          },
          {
            label: "কলেজের মোট প্রশ্ন",
            count: stats.college,
            color: "text-[#F97316]",
            bg: "from-[#F97316]/10 to-[#EA580C]/10",
            border: "hover:border-[#F97316]/35",
            icon: GraduationCap,
          },
          {
            label: "মাদ্রাসার মোট প্রশ্ন",
            count: stats.madrasah,
            color: "text-[#10B981]",
            bg: "from-[#10B981]/10 to-[#059669]/10",
            border: "hover:border-[#10B981]/35",
            icon: BookOpen,
          },
        ].map((stat, i) => {
          const IconComponent = stat.icon;
          return (
            <motion.div
              key={i}
              variants={cardVariants}
              whileHover={{ y: -6 }}
              className={`group relative bg-white/[0.45] hover:bg-white/[0.65] p-3.5 sm:p-5 rounded-2xl border border-black/[0.04] ${stat.border} backdrop-blur-md shadow-sm hover:shadow-md transition-colors duration-200 flex items-center justify-between overflow-hidden cursor-default`}
            >
              {/* Ultra premium subtle glow background effect */}
              <div
                className={`absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-gradient-to-br ${stat.bg} blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700`}
              />

              <div className="relative z-10 space-y-1 sm:space-y-1.5">
                <span className="text-[11px] sm:text-sm font-bold text-slate-600 block uppercase tracking-wider font-sans">
                  {stat.label}
                </span>
                <span className="text-xl sm:text-3xl font-extrabold text-slate-800 block font-sans tracking-tight">
                  {stat.count.toLocaleString("bn-BD")}
                </span>
              </div>

              <div
                className={`relative z-10 size-9 sm:size-12 rounded-xl bg-gradient-to-br ${stat.bg} ${stat.color} flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform duration-500 ease-out`}
              >
                <IconComponent className="size-4 sm:size-5.5 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6" />
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Question Folder Explorer (Hierarchical drill-down) */}
      <QuestionFolderExplorer hierarchy={hierarchy} />

      {/* Filters Panel */}
      <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-black/[0.05] shadow-sm">
        <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-4 items-center justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 sm:size-4 text-slate-400" />
            <Input
              placeholder="প্রশ্ন, উদ্দীপক বা কীওয়ার্ড খুঁজুন..."
              value={qm.filterSearch}
              onChange={(e) => qm.setFilterSearch(e.target.value)}
              className="pl-8 sm:pl-10 h-9 sm:h-11 text-xs sm:text-sm bg-white/[0.45] border-black/[0.08] focus-visible:ring-[#4F46E5]/15 focus-visible:border-[#4F46E5] rounded-xl font-normal text-slate-700 backdrop-blur-sm"
            />
            {qm.filterSearch && (
              <button
                onClick={() => qm.setFilterSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="size-3.5 sm:size-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 w-full sm:w-auto shrink-0 justify-center sm:justify-end flex-nowrap overflow-x-auto no-scrollbar py-0.5">
            <Button
              variant="outline"
              onClick={qm.toggleSortOrder}
              title={
                qm.sortOrder === "desc"
                  ? "নতুন থেকে পুরাতন (সর্বশেষ প্রশ্ন আগে)"
                  : "পুরাতন থেকে নতুন (প্রথম প্রশ্ন আগে)"
              }
              className="border-black/[0.08] text-slate-700 hover:bg-[#900EB0]/5 hover:border-[#900EB0]/20 bg-white/[0.45] rounded-xl h-8 sm:h-11 px-2.5 sm:px-4 text-[11px] sm:text-sm flex items-center gap-1 sm:gap-1.5 font-normal cursor-pointer backdrop-blur-sm transition-all shadow-sm shrink-0 whitespace-nowrap"
            >
              {qm.sortOrder === "desc" ? (
                <>
                  <ArrowDownWideNarrow className="size-3 sm:size-4 text-[#900EB0] shrink-0" />
                  <span className="hidden sm:inline">নতুন থেকে পুরাতন</span>
                </>
              ) : (
                <>
                  <ArrowUpNarrowWide className="size-3 sm:size-4 text-[#900EB0] shrink-0" />
                  <span className="hidden sm:inline">পুরাতন থেকে নতুন</span>
                </>
              )}
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className={`border-black/[0.08] text-slate-700 hover:bg-[#900EB0]/5 hover:border-[#900EB0]/20 bg-white/[0.45] rounded-xl h-8 sm:h-11 px-2 sm:px-4 text-[11px] sm:text-sm flex items-center gap-1 sm:gap-1.5 font-normal cursor-pointer backdrop-blur-sm transition-all shadow-sm shrink-0 whitespace-nowrap ${
                showFilters
                  ? "bg-[#900EB0]/10 border-[#900EB0]/30 text-[#900EB0]"
                  : ""
              }`}
            >
              <Filter className="size-3 sm:size-4 text-[#900EB0] shrink-0" />
              <span>ফিল্টার</span>
              <ChevronDown
                className={`size-3 sm:size-3.5 transition-transform duration-200 ${showFilters ? "rotate-180" : ""}`}
              />
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowAnswers(!showAnswers)}
              className={`border-black/[0.08] text-slate-700 hover:bg-[#900EB0]/5 hover:border-[#900EB0]/20 bg-white/[0.45] rounded-xl h-8 sm:h-11 px-2 sm:px-4 text-[11px] sm:text-sm flex items-center gap-1 sm:gap-1.5 font-normal cursor-pointer backdrop-blur-sm transition-all shadow-sm shrink-0 whitespace-nowrap ${
                showAnswers
                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-600"
                  : ""
              }`}
            >
              {showAnswers ? (
                <>
                  <EyeOff className="size-3 sm:size-4 shrink-0" /> উত্তর লুকান
                </>
              ) : (
                <>
                  <Eye className="size-3 sm:size-4 shrink-0" /> উত্তর দেখান
                </>
              )}
            </Button>

            {hasActiveFilters && (
              <Button
                variant="ghost"
                onClick={handleResetFilters}
                className="text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl h-8 sm:h-11 px-2 sm:px-3.5 text-[11px] sm:text-sm font-normal transition shrink-0 whitespace-nowrap flex items-center gap-1"
              >
                <RotateCcw className="size-3" />
                রিসেট
              </Button>
            )}

            {/* Page Size Selector */}
            <NativeSelect
              aria-label="প্রতি পৃষ্ঠায় প্রশ্নের সংখ্যা"
              value={String(pageSize)}
              onChange={(e) => setPageSize(Number(e.target.value))}
              wrapperClassName="w-auto shrink-0"
              className="h-8 sm:h-11 pl-2.5 sm:pl-4 pr-7 sm:pr-9 text-[11px] sm:text-xs font-normal"
            >
              {[10, 20, 50, 100].map((size) => (
                <option key={size} value={String(size)}>
                  {size}টি
                </option>
              ))}
            </NativeSelect>
          </div>
        </div>

        {/* Dynamic Filters Grid */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="overflow-hidden"
            >
              <div className="pt-3 sm:pt-4">
                <div className="border-t border-black/[0.05] grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 pt-3 pb-1">
                {/* Institution Type */}
                <div className="space-y-1">
                  <label className="text-xs sm:text-[13px] font-normal text-slate-500 uppercase tracking-wider font-sans">
                    প্রতিষ্ঠানের ধরণ
                  </label>
                  <NativeSelect
                    aria-label="প্রতিষ্ঠানের ধরণ ফিল্টার"
                    value={qm.filterType || ""}
                    onChange={(e) => handleFilterTypeChange(e.target.value)}
                    className="text-xs font-normal"
                  >
                    <option value="">সকল ধরণ</option>
                    {filterActiveTypes.map((type) => (
                      <option key={type} value={type}>
                        {TYPE_LABELS[type] || type}
                      </option>
                    ))}
                  </NativeSelect>
                </div>

                {/* Academic Level */}
                <div className="space-y-1">
                  <label className="text-xs sm:text-[13px] font-normal text-slate-500 uppercase tracking-wider font-sans">
                    শিক্ষার স্তর
                  </label>
                  <NativeSelect
                    aria-label="শিক্ষার স্তর ফিল্টার"
                    value={qm.filterLevel || ""}
                    onChange={(e) => handleFilterLevelChange(e.target.value)}
                    className="text-xs font-normal"
                  >
                    <option value="">সকল স্তর</option>
                    {filterActiveLevels.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {LEVEL_LABELS[lvl] || lvl}
                      </option>
                    ))}
                  </NativeSelect>
                </div>

                {/* Class */}
                <div className="space-y-1">
                  <label className="text-xs sm:text-[13px] font-normal text-slate-500 uppercase tracking-wider font-sans">
                    শ্রেণী
                  </label>
                  <NativeSelect
                    aria-label="শ্রেণী ফিল্টার"
                    value={qm.filterClass || ""}
                    onChange={(e) => {
                      qm.setFilterClass(e.target.value);
                      qm.setFilterSubjectId("");
                      qm.setFilterChapter("");
                    }}
                    className="text-xs font-normal"
                  >
                    <option value="">সকল শ্রেণী</option>
                    {filterActiveClasses.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </NativeSelect>
                </div>

                {/* Subject */}
                <div className="space-y-1">
                  <label className="text-xs sm:text-[13px] font-normal text-slate-500 uppercase tracking-wider font-sans">
                    বিষয়
                  </label>
                  <NativeSelect
                    aria-label="বিষয় ফিল্টার"
                    disabled={qm.filterClass && filterSubjects.length === 0}
                    value={qm.filterSubjectId || ""}
                    onChange={(e) => {
                      qm.setFilterSubjectId(e.target.value);
                      qm.setFilterChapter("");
                    }}
                    className="text-xs font-normal"
                  >
                    <option value="">সকল বিষয়</option>
                    {filterSubjects.map((s) => (
                      <option key={s._id} value={s._id}>
                        {s.subjectName}
                      </option>
                    ))}
                  </NativeSelect>
                </div>

                {/* Chapter */}
                <div className="space-y-1">
                  <label className="text-xs sm:text-[13px] font-normal text-slate-500 uppercase tracking-wider font-sans">
                    অধ্যায়
                  </label>
                  <NativeSelect
                    aria-label="অধ্যায় ফিল্টার"
                    disabled={!qm.filterSubjectId}
                    value={
                      qm.filterChapter !== "" && qm.filterChapter != null
                        ? String(qm.filterChapter)
                        : ""
                    }
                    onChange={(e) =>
                      qm.setFilterChapter(
                        e.target.value === "" ? "" : Number(e.target.value),
                      )
                    }
                    className="text-xs font-normal"
                  >
                    <option value="">সকল অধ্যায়</option>
                    {filterChapters.map((ch) => (
                      <option
                        key={ch.chapterNumber}
                        value={String(ch.chapterNumber)}
                      >
                        অধ্যায় {ch.chapterNumber}: {ch.chapterName}
                      </option>
                    ))}
                  </NativeSelect>
                </div>

                {/* Category */}
                <div className="space-y-1">
                  <label className="text-xs sm:text-[13px] font-normal text-slate-500 uppercase tracking-wider font-sans">
                    প্রশ্নের ধরণ
                  </label>
                  <NativeSelect
                    aria-label="প্রশ্নের ধরণ ফিল্টার"
                    disabled={qm.filterClass && filterSubjects.length === 0}
                    value={qm.filterCategory || ""}
                    onChange={(e) => qm.setFilterCategory(e.target.value)}
                    className="text-xs font-normal"
                  >
                    <option value="">সকল ধরণ</option>
                    {getActiveCategories().map((cat) => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label}
                      </option>
                    ))}
                  </NativeSelect>
                </div>

                {/* Difficulty */}
                <div className="space-y-1">
                  <label className="text-xs sm:text-[13px] font-normal text-slate-500 uppercase tracking-wider font-sans">
                    কাঠিন্যতা
                  </label>
                  <NativeSelect
                    aria-label="কাঠিন্যতা ফিল্টার"
                    value={qm.filterDifficulty || ""}
                    onChange={(e) => qm.setFilterDifficulty(e.target.value)}
                    className="text-xs font-normal"
                  >
                    <option value="">সকল কাঠিন্য</option>
                    {Object.keys(DIFFICULTY_MAP).map((k) => (
                      <option key={k} value={k}>
                        {DIFFICULTY_MAP[k].label}
                      </option>
                    ))}
                  </NativeSelect>
                </div>

                {/* Version */}
                <div className="space-y-1">
                  <label className="text-xs sm:text-[13px] font-normal text-slate-500 uppercase tracking-wider font-sans">
                    ভার্সন
                  </label>
                  <NativeSelect
                    aria-label="ভার্সন ফিল্টার"
                    value={qm.filterVersion || ""}
                    onChange={(e) => qm.setFilterVersion(e.target.value)}
                    className="text-xs font-normal"
                  >
                    <option value="">সকল ভার্সন</option>
                    <option value="Bangla">বাংলা</option>
                    <option value="English">ইংরেজি</option>
                  </NativeSelect>
                </div>

                {/* Creator & Date Range Filters (Super Admin & Admin only) */}
                {canFilterByCreator && (
                  <>
                    <div className="space-y-1">
                      <label className="text-xs sm:text-[13px] font-normal text-slate-500 uppercase tracking-wider font-sans">
                        প্রশ্ন নির্মাতা
                      </label>
                      <NativeSelect
                        aria-label="প্রশ্ন নির্মাতা ফিল্টার"
                        value={qm.filterCreatorId || ""}
                        onChange={(e) =>
                          handleFilterCreatorChange(e.target.value)
                        }
                        className="text-xs font-normal"
                      >
                        <option value="">সকল নির্মাতা</option>
                        {creatorsList.map((creator) => (
                          <option key={creator._id} value={creator._id}>
                            {creator.fullName || creator.phoneNumber} (
                            {creator.role})
                          </option>
                        ))}
                      </NativeSelect>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs sm:text-[13px] font-normal text-slate-500">
                        তারিখ থেকে
                      </label>
                      <input
                        type="date"
                        aria-label="তারিখ থেকে ফিল্টার"
                        value={qm.filterStartDate || ""}
                        max={qm.filterEndDate || undefined}
                        onChange={(e) =>
                          handleFilterStartDateChange(e.target.value)
                        }
                        className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-xs font-normal text-slate-700 hover:border-slate-300 focus:border-primary focus:ring-2 focus:ring-purple-100 focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs sm:text-[13px] font-normal text-slate-500">
                        তারিখ পর্যন্ত
                      </label>
                      <input
                        type="date"
                        aria-label="তারিখ পর্যন্ত ফিল্টার"
                        value={qm.filterEndDate || ""}
                        min={qm.filterStartDate || undefined}
                        onChange={(e) =>
                          handleFilterEndDateChange(e.target.value)
                        }
                        className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-xs font-normal text-slate-700 hover:border-slate-300 focus:border-primary focus:ring-2 focus:ring-purple-100 focus:outline-none"
                      />
                    </div>
                  </>
                )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {canFilterByCreator && (qm.filterStartDate || qm.filterEndDate) && (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-normal text-slate-600">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 text-primary border border-purple-200/70">
              <Calendar className="size-3.5 shrink-0" />
              <span>
                প্রদর্শিত: শুধু অনুমোদিত প্রশ্ন •{" "}
                {qm.filterStartDate
                  ? formatBnShortDate(qm.filterStartDate)
                  : "শুরু থেকে"}{" "}
                –{" "}
                {qm.filterEndDate
                  ? formatBnShortDate(qm.filterEndDate)
                  : "আজ পর্যন্ত"}
              </span>
            </span>
            <button
              type="button"
              onClick={handleClearDateFilters}
              className="text-xs font-normal text-slate-500 hover:text-rose-600 underline underline-offset-2 cursor-pointer"
            >
              তারিখ সরান
            </button>
          </div>
        )}
      </div>

      {/* Main List Area */}
      {isLoading ? (
        <QuestionListSkeleton embedded cardCount={5} />
      ) : isError ? (
        <div className="bg-red-50/50 border border-red-100 rounded-2xl p-6 text-center text-red-700 space-y-2">
          <AlertCircle className="size-8 mx-auto text-red-500 animate-bounce" />
          <h3 className="font-bold text-lg">কোয়েরি রিকোয়েস্ট ব্যর্থ হয়েছে</h3>
          <p className="text-sm">
            প্রশ্নব্যাংক লোড করতে সমস্যা হচ্ছে। অনুগ্রহ করে একটু পরে আবার চেষ্টা
            করুন।
          </p>
          <Button
            onClick={() => refetch()}
            className="bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs h-9 px-4 mt-2"
          >
            পুনরায় চেষ্টা করুন
          </Button>
        </div>
      ) : visibleQuestions.length === 0 ? (
        <div className="bg-glass border border-black/[0.06] rounded-2xl shadow-sm p-16 flex flex-col items-center text-center space-y-4">
          <div className="p-4 bg-[#4F46E5]/10 text-[#4F46E5] rounded-full">
            <Database className="size-10" />
          </div>
          <h3 className="text-xl font-bold text-slate-800">
            প্রশ্নব্যাংকে কোনো প্রশ্ন পাওয়া যায়নি
          </h3>
          <p className="text-sm text-slate-500 max-w-md leading-relaxed">
            নির্বাচিত ক্যাটাগরি ও ফিল্টারের অধীনে কোনো প্রশ্ন পাওয়া যায়নি। অন্য
            কোনো শ্রেণী বা বিষয় সিলেক্ট করে অনুসন্ধান করুন।
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-white/[0.45] backdrop-blur-md px-4 py-2 rounded-2xl border border-black/[0.04] text-xs font-semibold text-slate-500">
            <span>
              মোট {visibleQuestions.length.toLocaleString("bn-BD")} টি প্রশ্ন
              পাওয়া গেছে
            </span>
            <div className="flex items-center gap-2">
              <span>প্রদর্শন:</span>
              <NativeSelect
                aria-label="প্রতি পৃষ্ঠায় প্রশ্নের সংখ্যা"
                size="sm"
                value={String(pageSize)}
                onChange={(e) => setPageSize(Number(e.target.value))}
                wrapperClassName="w-auto min-w-[76px]"
                className="text-xs font-normal"
              >
                {[10, 20, 50, 100].map((size) => (
                  <option key={size} value={String(size)}>
                    {size} টি
                  </option>
                ))}
              </NativeSelect>
            </div>
          </div>

          <motion.div
            key="question-bank-list-container"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-4"
          >
            {groupPassageQuestions(visibleQuestions).map((item, index) => {
              if (item.isGroup) {
                const qMeta = item.meta;
                const classLabel =
                  CLASSES_MAP.find((c) => c.value === qMeta.className)?.label ||
                  qMeta.className;

                return (
                  <motion.div
                    key={item.passageGroupId}
                    variants={cardVariants}
                    className="bg-white/[0.60] hover:bg-white/[0.75] p-3.5 sm:p-6 rounded-2xl border-2 border-[#4F46E5]/25 backdrop-blur-md shadow-sm hover:shadow-md transition-all duration-200 flex flex-col space-y-3 sm:space-y-4 relative overflow-hidden"
                  >
                    {/* Header Row */}
                    <div className="flex flex-wrap justify-between items-center gap-1.5 sm:gap-2 border-b border-black/[0.06] pb-2.5 sm:pb-3">
                      <div className="flex flex-wrap items-center gap-1 sm:gap-2 text-[10px] sm:text-[11px] font-sans font-normal text-slate-500">
                        <span className="bg-[#4F46E5]/10 text-[#4F46E5] border border-[#4F46E5]/20 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-lg flex items-center gap-1 sm:gap-1.5 font-sans text-[11px] sm:text-xs font-normal">
                          <BookOpen className="size-3 sm:size-3.5" />
                          উদ্দীপকভিত্তিক প্রশ্নগুচ্ছ ({item.questions.length}টি
                          প্রশ্ন)
                        </span>
                        {/* Question UID Badge */}
                        {qMeta?.questionUid && (
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(qMeta.questionUid);
                              toast.success(
                                `প্রশ্ন আইডি #${qMeta.questionUid} কপি করা হয়েছে`,
                              );
                            }}
                            className="bg-slate-100 hover:bg-slate-200/90 active:scale-95 text-slate-700 border border-slate-200/90 px-1.5 sm:px-2 py-0.5 rounded text-[9px] sm:text-[10px] font-mono font-bold tracking-wider flex items-center gap-0.5 cursor-pointer transition select-none"
                            title="প্রশ্ন আইডি কপি করতে ক্লিক করুন"
                          >
                            <span className="text-slate-400">#</span>
                            <span>{qMeta.questionUid}</span>
                          </button>
                        )}
                        <QuestionMetadataTooltip
                          question={qMeta}
                          classLabel={classLabel}
                        />
                      </div>

                      <div className="flex items-center gap-1.5 sm:gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            item.questions.forEach((q) =>
                              toggleIndividualAnswer(q._id),
                            );
                          }}
                          className="p-1 sm:p-1.5 rounded-lg border transition cursor-pointer flex items-center justify-center shrink-0 bg-[#900EB0]/8 text-[#4F46E5] border-[#900EB0]/30 hover:bg-[#900EB0]/15 text-[10px] sm:text-xs font-semibold px-2 sm:px-2.5 gap-1 font-sans"
                        >
                          <Eye className="size-3 sm:size-3.5" />
                          <span className="hidden sm:inline">
                            সবগুলোর উত্তর দেখান
                          </span>
                          <span className="inline sm:hidden">উত্তর</span>
                        </button>
                      </div>
                    </div>

                    {/* Passage Box */}
                    {item.passageStem && (
                      <div className="p-3 sm:p-4 bg-[#900EB0]/8/70 border border-[#900EB0]/20 rounded-xl text-slate-800 font-serif text-xs sm:text-[14px] leading-relaxed shadow-inner">
                        <RichTextRender
                          content={item.passageStem}
                          inline={false}
                        />
                      </div>
                    )}

                    {/* Sub Questions List */}
                    <div className="space-y-3 sm:space-y-4 pt-2 border-t border-dashed border-[#900EB0]/30/80">
                      {item.questions.map((q, qSubIndex) => {
                        const isAnswerVisible =
                          showAnswers || !!expandedAnswerIds[q._id];
                        const subCatLabel =
                          getCategoryDisplayName(
                            q.category,
                            q.subjectId?.subjectName || q.subjectName,
                          ) || q.category;
                        const subDiffConfig = DIFFICULTY_MAP[q.difficulty] || {
                          label: q.difficulty,
                          color: "text-slate-600 border-slate-200 bg-slate-50",
                        };

                        return (
                          <div
                            key={q._id}
                            className="p-3 sm:p-4 bg-white/70 rounded-xl border border-slate-200/60 space-y-2.5 sm:space-y-3 relative group/sub shadow-2xs"
                          >
                            {/* Sub Question Row Header */}
                            <div className="flex flex-wrap justify-between items-center gap-1.5 sm:gap-2">
                              <div className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-bold text-slate-600 font-sans">
                                <span className="text-[#4F46E5]">
                                  প্রশ্ন{" "}
                                  {(qSubIndex + 1).toLocaleString("bn-BD")}
                                </span>
                                <span className="bg-[#4F46E5]/5 text-[#4F46E5] border border-[#4F46E5]/10 px-1.5 sm:px-2 py-0.5 rounded text-[9px] sm:text-[10px]">
                                  {subCatLabel}
                                </span>
                                <span
                                  className={`px-1.5 sm:px-2 py-0.5 rounded border text-[9px] sm:text-[10px] ${subDiffConfig.color}`}
                                >
                                  {subDiffConfig.label}
                                </span>
                              </div>

                              <div className="flex items-center gap-1 sm:gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => toggleIndividualAnswer(q._id)}
                                  className={`size-6 sm:size-7 rounded sm:rounded-lg border transition cursor-pointer flex items-center justify-center shrink-0 ${isAnswerVisible ? "bg-[#900EB0]/8 text-[#4F46E5] border-[#900EB0]/30" : "bg-slate-50 text-slate-400 hover:text-slate-600 border-slate-200"}`}
                                  title={
                                    isAnswerVisible
                                      ? "উত্তর লুকান"
                                      : "উত্তর দেখান"
                                  }
                                >
                                  {isAnswerVisible ? (
                                    <EyeOff className="size-3 sm:size-3.5" />
                                  ) : (
                                    <Eye className="size-3 sm:size-3.5" />
                                  )}
                                </button>
                              </div>
                            </div>

                            {/* Question Content */}
                            <div className="text-sm sm:text-[15px]">
                              <div className="flex gap-1.5 sm:gap-2">
                                <span className="font-bold shrink-0">
                                  {(qSubIndex + 1).toLocaleString("bn-BD")}.
                                </span>
                                <div className="flex-1">
                                  <RichTextRender
                                    content={q.mcqData?.questionText || ""}
                                  />
                                  {q.mcqData?.mcqType ===
                                    "MultipleCompletion" &&
                                    q.mcqData?.statements && (
                                      <div className="space-y-1 pl-3 sm:pl-6 mt-2 font-normal text-sm sm:text-[15px] text-slate-700">
                                        {q.mcqData.statements.map((st, idx) => (
                                          <div
                                            key={idx}
                                            className="flex gap-1 items-start"
                                          >
                                            <span className="shrink-0 text-slate-500 font-bold">
                                              {idx === 0
                                                ? "i. "
                                                : idx === 1
                                                  ? "ii. "
                                                  : "iii. "}
                                            </span>
                                            <RichTextRender
                                              content={st}
                                              className="inline-block"
                                            />
                                          </div>
                                        ))}
                                        <div className="mt-2 font-semibold">
                                          নিচের কোনটি সঠিক?
                                        </div>
                                      </div>
                                    )}
                                </div>
                              </div>

                              {/* Options Grid */}
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 pl-2 sm:pl-6 mt-2.5 sm:mt-3 text-sm sm:text-[15px]">
                                {q.mcqData?.options?.map((opt, idx) => {
                                  const isCorrect =
                                    isAnswerVisible &&
                                    q.mcqData.correctAnswer === idx;
                                  return (
                                    <div
                                      key={idx}
                                      className={`flex items-center justify-between gap-2.5 px-3.5 sm:px-4 py-2.5 sm:py-3 min-h-[46px] sm:min-h-[50px] h-auto rounded-xl border transition-all duration-300 ${isCorrect ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-700 shadow-sm" : "bg-white border-black/[0.04] text-slate-600 hover:border-black/[0.08]"}`}
                                    >
                                      <div className="flex items-center gap-2.5 min-w-0 flex-1 overflow-visible">
                                        <span
                                          className={`size-6 rounded-full flex items-center justify-center text-xs font-semibold transition-all shrink-0 ${isCorrect ? "bg-emerald-500 text-white" : "bg-black/[0.04] text-slate-500"}`}
                                        >
                                          {idx === 0
                                            ? "ক"
                                            : idx === 1
                                              ? "খ"
                                              : idx === 2
                                                ? "গ"
                                                : "ঘ"}
                                        </span>
                                        <div className="min-w-0 flex-1 overflow-visible mcq-option-render">
                                          <RichTextRender
                                            content={opt}
                                            inline
                                            className={`inline-block leading-relaxed overflow-visible ${isCorrect ? "text-emerald-800 font-semibold" : "font-normal text-slate-700"}`}
                                          />
                                        </div>
                                      </div>
                                      {isCorrect && (
                                        <Check className="size-4 text-emerald-600 shrink-0 ml-2" />
                                      )}
                                    </div>
                                  );
                                })}
                              </div>

                              {isAnswerVisible && q.mcqData?.explanation && (
                                <div className="mt-2.5 sm:mt-3 p-2.5 sm:p-3 bg-[#4F46E5]/5 border border-[#4F46E5]/10 rounded-xl flex items-start gap-1.5 text-xs sm:text-[15px] text-slate-700 leading-relaxed">
                                  <span className="font-semibold shrink-0">
                                    বিশ্লেষণ:
                                  </span>
                                  <div className="flex-1 min-w-0">
                                    <RichTextRender
                                      content={q.mcqData.explanation}
                                      inline
                                    />
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Footer Metadata & Action Buttons */}
                    <div
                      className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-t border-black/[0.05] pt-2.5 sm:pt-3 gap-2.5 sm:gap-3 text-[10px] sm:text-[11px] font-sans text-slate-500"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex flex-wrap items-center gap-x-2.5 sm:gap-x-4 gap-y-1 font-medium">
                        <div className="flex items-center gap-1">
                          <User className="size-3 sm:size-3.5 text-slate-400" />
                          <span>
                            তৈরি করেছেন:{" "}
                            {qMeta.creatorId?.fullName || "Content Creator"}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="size-3 sm:size-3.5 text-slate-400" />
                          <span>
                            তারিখ: {formatBengaliDate(qMeta.createdAt)}
                          </span>
                        </div>
                        {qMeta.approvedBy?.fullName && (
                          <div className="flex items-center gap-1 text-emerald-600 bg-emerald-500/5 px-1.5 sm:px-2 py-0.5 rounded border border-emerald-500/10">
                            <Check className="size-2.5 sm:size-3 text-emerald-600" />
                            <span>
                              অনুমোদনকারী: {qMeta.approvedBy.fullName}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 sm:gap-2 w-full sm:w-auto justify-end">
                        {canManageQuestion(qMeta) && (
                          <>
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => handleEdit(item)}
                              className="border-black/[0.08] text-slate-600 hover:text-[#4F46E5] hover:bg-[#4F46E5]/10 hover:border-[#4F46E5]/20 rounded-xl h-7 sm:h-8 px-2.5 sm:px-3 text-[11px] sm:text-xs flex items-center gap-1 font-bold cursor-pointer"
                            >
                              <Edit3 className="size-3 sm:size-3.5" />
                              সম্পাদন
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() =>
                                setDeleteConfirmId({
                                  id: qMeta._id,
                                  deleteAllGroup: true,
                                  isGroup: true,
                                  count: item.questions.length,
                                })
                              }
                              className="border-black/[0.08] text-slate-600 hover:text-red-600 hover:bg-red-50 hover:border-red-100 rounded-xl h-7 sm:h-8 px-2.5 sm:px-3 text-[11px] sm:text-xs flex items-center gap-1 font-bold cursor-pointer"
                            >
                              <Trash2 className="size-3 sm:size-3.5" />
                              মুছে ফেলুন
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              }

              const q = item.question;
              const classLabel =
                CLASSES_MAP.find((c) => c.value === q.className)?.label ||
                q.className;
              const catLabel =
                getCategoryDisplayName(
                  q.category,
                  q.subjectId?.subjectName || q.subjectName,
                ) || q.category;
              const diffConfig = DIFFICULTY_MAP[q.difficulty] || {
                label: q.difficulty,
                color: "text-slate-600 border-slate-200 bg-slate-50",
              };
              const isAnswerVisible = showAnswers || !!expandedAnswerIds[q._id];

              return (
                <motion.div
                  key={q._id}
                  variants={cardVariants}
                  className="bg-glass border border-black/[0.06] hover:border-black/[0.12] rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 p-3.5 sm:p-5 flex flex-col gap-3 sm:gap-4 relative overflow-hidden backdrop-blur-md group"
                >
                  {/* Badge Header Row */}
                  <div
                    className="flex items-center justify-between gap-1 sm:gap-2 flex-nowrap w-full"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {/* Left Badges Group */}
                    <div className="flex items-center gap-1 sm:gap-1.5 text-[9px] sm:text-[11px] font-sans font-bold text-slate-500 shrink-0">
                      {new Date() - new Date(q.createdAt) <
                        24 * 60 * 60 * 1000 && (
                        <span className="bg-rose-100 text-rose-700 border border-rose-200 px-1 sm:px-2 py-0.5 rounded text-[9px] sm:text-[10px] flex items-center gap-1 sm:gap-1.5 shrink-0 whitespace-nowrap">
                          <span className="size-1 sm:size-1.5 rounded-full bg-rose-500 animate-ping" />
                          নতুন
                        </span>
                      )}
                      {/* Question UID Badge */}
                      {q.questionUid && (
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(q.questionUid);
                            toast.success(
                              `প্রশ্ন আইডি #${q.questionUid} কপি করা হয়েছে`,
                            );
                          }}
                          className="bg-slate-100 hover:bg-slate-200/90 active:scale-95 text-slate-700 border border-slate-200/90 px-1.5 sm:px-2 py-0.5 rounded text-[9px] sm:text-[10px] font-mono font-bold tracking-wider flex items-center gap-0.5 cursor-pointer transition select-none"
                          title="প্রশ্ন আইডি কপি করতে ক্লিক করুন"
                        >
                          <span className="text-slate-400">#</span>
                          <span>{q.questionUid}</span>
                        </button>
                      )}
                      <QuestionMetadataTooltip
                        question={q}
                        classLabel={classLabel}
                      />
                    </div>

                    {/* Right Badges Group */}
                    <div className="flex items-center gap-1 sm:gap-1.5 text-[9px] sm:text-[11px] font-sans font-bold text-slate-500 shrink-0 whitespace-nowrap">
                      <span className="bg-[#4F46E5]/5 text-[#4F46E5] border border-[#4F46E5]/10 px-1.5 sm:px-2 py-0.5 rounded text-[9px] sm:text-[10px]">
                        {catLabel}
                      </span>
                      <span
                        className={`px-1.5 sm:px-2 py-0.5 rounded border text-[9px] sm:text-[10px] ${
                          q.difficulty === "Easy"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                            : q.difficulty === "Medium"
                              ? "bg-amber-50 text-amber-700 border-amber-100"
                              : "bg-rose-50 text-rose-700 border-rose-100"
                        }`}
                      >
                        {diffConfig.label}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleIndividualAnswer(q._id);
                        }}
                        className={`size-5.5 sm:size-7 rounded sm:rounded-lg border transition cursor-pointer flex items-center justify-center shrink-0 ${
                          isAnswerVisible
                            ? "bg-[#900EB0]/8 text-[#4F46E5] border-[#900EB0]/30"
                            : "bg-slate-50 text-slate-400 hover:text-slate-600 border-slate-200 hover:bg-slate-100"
                        }`}
                        title={isAnswerVisible ? "উত্তর লুকান" : "উত্তর দেখান"}
                      >
                        {isAnswerVisible ? (
                          <EyeOff className="size-3 sm:size-3.5" />
                        ) : (
                          <Eye className="size-3 sm:size-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Main Content Body */}
                  <div className="text-slate-800 font-serif leading-relaxed flex-1 pt-1 pointer-events-none">
                    {/* MCQ */}
                    {q.category === "MCQ" && q.mcqData && (
                      <div className="space-y-4">
                        {(q.passageStem ||
                          (q.mcqData.mcqType === "Contextual" &&
                            q.mcqData.stem)) && (
                          <div className="p-4 bg-black/[0.02] border-l-4 border-l-[#4F46E5]/70 border-y border-r border-black/[0.05] rounded-r-xl rounded-l-none text-sm font-serif leading-relaxed text-slate-700 backdrop-blur-sm">
                            <strong>উদ্দীপক:</strong>
                            <RichTextRender
                              content={q.passageStem || q.mcqData.stem}
                              className="mt-1 font-serif"
                            />
                          </div>
                        )}

                        <div className="text-[15px] flex justify-between items-start gap-4">
                          <div className="flex gap-2">
                            <span className="font-bold shrink-0">
                              {(index + 1).toLocaleString("bn-BD")}.
                            </span>
                            <div className="flex-1">
                              <RichTextRender
                                content={q.mcqData.questionText}
                                className="font-serif"
                              />
                              {q.mcqData.mcqType === "MultipleCompletion" &&
                                q.mcqData.statements && (
                                  <div className="space-y-1 pl-4 mt-2 font-normal text-[15px] font-serif text-slate-700">
                                    {q.mcqData.statements.map((st, idx) => (
                                      <div
                                        key={idx}
                                        className="flex gap-1 items-start"
                                      >
                                        <span className="shrink-0 text-slate-505 font-bold">
                                          {idx === 0
                                            ? "i. "
                                            : idx === 1
                                              ? "ii. "
                                              : "iii. "}
                                        </span>
                                        <RichTextRender
                                          content={st}
                                          className="inline-block font-serif"
                                        />
                                      </div>
                                    ))}
                                    <div className="mt-2 font-semibold font-serif">
                                      নিচের কোনটি সঠিক?
                                    </div>
                                  </div>
                                )}
                            </div>
                          </div>
                          <span className="text-slate-505 text-xs font-bold">
                            {(q.mcqData?.marks || 1).toLocaleString("bn-BD")}
                          </span>
                        </div>

                        {/* Options Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 pl-2 sm:pl-6 text-sm sm:text-[15px] font-serif">
                          {q.mcqData.options &&
                            q.mcqData.options.slice(0, 4).map((opt, idx) => {
                              const isCorrect =
                                isAnswerVisible &&
                                q.mcqData.correctAnswer === idx;
                              return (
                                <div
                                  key={idx}
                                  className={`flex items-center justify-between gap-2.5 px-3.5 sm:px-4 py-2.5 sm:py-3 min-h-[46px] sm:min-h-[50px] h-auto rounded-xl border transition-all duration-300 ${
                                    isCorrect
                                      ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-700 shadow-sm"
                                      : "bg-white/[0.3] hover:bg-white/[0.6] border-black/[0.03] hover:border-black/[0.08] text-slate-600"
                                  }`}
                                >
                                  <div className="flex items-center gap-2.5 min-w-0 flex-1 overflow-visible">
                                    <span
                                      className={`size-6 rounded-full flex items-center justify-center text-xs font-semibold transition-all shrink-0 ${
                                        isCorrect
                                          ? "bg-emerald-500 text-white"
                                          : "bg-black/[0.04] text-slate-500"
                                      }`}
                                    >
                                      {idx === 0
                                        ? "ক"
                                        : idx === 1
                                          ? "খ"
                                          : idx === 2
                                            ? "গ"
                                            : "ঘ"}
                                    </span>
                                    <div className="min-w-0 flex-1 overflow-visible mcq-option-render">
                                      <RichTextRender
                                        content={opt}
                                        inline
                                        className={`inline-block leading-relaxed overflow-visible ${isCorrect ? " text-emerald-800 font-semibold" : "font-normal text-slate-700"}`}
                                      />
                                    </div>
                                  </div>
                                  {isCorrect && (
                                    <Check className="size-4 text-emerald-600 shrink-0 ml-2" />
                                  )}
                                </div>
                              );
                            })}
                        </div>

                        {isAnswerVisible && q.mcqData.explanation && (
                          <div className="mt-3 p-3 bg-[#4F46E5]/5 border border-[#4F46E5]/10 rounded-xl flex items-start gap-1.5 text-[15px] text-slate-700 leading-relaxed">
                            <span className="font-semibold text-[15px] shrink-0">
                              বিশ্লেষণ:
                            </span>
                            <div className="flex-1 min-w-0">
                              <RichTextRender
                                content={q.mcqData.explanation}
                                inline
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Creative */}
                    {q.category === "Creative" && q.creativeData && (
                      <div className="space-y-4">
                        <div className="flex gap-2">
                          <span className="font-bold shrink-0">
                            {(index + 1).toLocaleString("bn-BD")}.
                          </span>
                          <div className="flex-1 space-y-4">
                            {q.creativeData.stem && (
                              <div className=" bg-slate-50/60 rounded-xl leading-relaxed text-slate-700">
                                <div className="mb-1.5">
                                  <strong className="text-sm font-semibold text-slate-800">
                                    উদ্দীপক:
                                  </strong>
                                </div>
                                <RichTextRender content={q.creativeData.stem} />
                              </div>
                            )}

                            <div className=" space-y-2.5 text-[15px] text-slate-700">
                              <div className="flex flex-col gap-2">
                                <div className="flex justify-between items-center ">
                                  <span className="w-6">ক.</span>
                                  <RichTextRender
                                    content={
                                      q.creativeData.subQuestions?.cognitiveA
                                        ?.text
                                    }
                                    className="flex-1 inline-block text-sm"
                                  />
                                  <span className="text-slate-555 text-[15px] font-bold">
                                    {(
                                      q.creativeData.subQuestions?.cognitiveA
                                        ?.marks || 1
                                    ).toLocaleString("bn-BD")}
                                  </span>
                                </div>
                                {isAnswerVisible &&
                                  q.creativeData.subQuestions?.cognitiveA
                                    ?.answer && (
                                    <div className="ml-6 mt-1 flex items-start gap-1.5 text-sm text-green-800 leading-relaxed">
                                      <span className="font-bold text-green-700 shrink-0">
                                        উত্তর:
                                      </span>
                                      <div className="flex-1 min-w-0">
                                        <RichTextRender
                                          content={
                                            q.creativeData.subQuestions
                                              .cognitiveA.answer
                                          }
                                          inline={true}
                                        />
                                      </div>
                                    </div>
                                  )}
                              </div>
                              <div className="flex flex-col gap-2">
                                <div className="flex justify-between items-center ">
                                  <span className="w-6">খ.</span>
                                  <RichTextRender
                                    content={
                                      q.creativeData.subQuestions?.cognitiveB
                                        ?.text
                                    }
                                    className="flex-1 inline-block text-sm"
                                  />
                                  <span className="text-slate-555 text-[15px] font-bold">
                                    {(
                                      q.creativeData.subQuestions?.cognitiveB
                                        ?.marks || 2
                                    ).toLocaleString("bn-BD")}
                                  </span>
                                </div>
                                {isAnswerVisible &&
                                  q.creativeData.subQuestions?.cognitiveB
                                    ?.answer && (
                                    <div className="ml-6 mt-1 flex items-start gap-1.5 text-sm text-green-800 leading-relaxed">
                                      <span className="font-bold text-green-700 shrink-0">
                                        উত্তর:
                                      </span>
                                      <div className="flex-1 min-w-0">
                                        <RichTextRender
                                          content={
                                            q.creativeData.subQuestions
                                              .cognitiveB.answer
                                          }
                                          inline={true}
                                        />
                                      </div>
                                    </div>
                                  )}
                              </div>
                              <div className="flex flex-col gap-2">
                                <div className="flex justify-between items-center ">
                                  <span className="w-6">গ.</span>
                                  <RichTextRender
                                    content={
                                      q.creativeData.subQuestions?.cognitiveC
                                        ?.text
                                    }
                                    className="flex-1 inline-block text-sm"
                                  />
                                  <span className="text-slate-555 text-[15px] font-bold">
                                    {(
                                      q.creativeData.subQuestions?.cognitiveC
                                        ?.marks || 3
                                    ).toLocaleString("bn-BD")}
                                  </span>
                                </div>
                                {isAnswerVisible &&
                                  q.creativeData.subQuestions?.cognitiveC
                                    ?.answer && (
                                    <div className="ml-6 mt-1 flex items-start gap-1.5 text-sm text-green-800 leading-relaxed">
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
                              {q.creativeData.partCount !== 3 &&
                                q.creativeData.subQuestions?.cognitiveD
                                  ?.text && (
                                  <div className="flex flex-col gap-2">
                                    <div className="flex justify-between items-center ">
                                      <span className="w-6">ঘ.</span>
                                      <RichTextRender
                                        content={
                                          q.creativeData.subQuestions
                                            ?.cognitiveD?.text
                                        }
                                        className="flex-1 inline-block text-sm"
                                      />
                                      <span className="text-slate-555 text-[15px] font-bold">
                                        {(
                                          q.creativeData.subQuestions
                                            ?.cognitiveD?.marks || 4
                                        ).toLocaleString("bn-BD")}
                                      </span>
                                    </div>
                                    {isAnswerVisible &&
                                      q.creativeData.subQuestions?.cognitiveD
                                        ?.answer && (
                                        <div className="ml-6 mt-1 flex items-start gap-1.5 text-sm text-green-800 leading-relaxed">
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
                                )}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* General Questions */}
                    {!["MCQ", "Creative"].includes(q.category) &&
                      q.generalData &&
                      (() => {
                        const parsed = getStructuredGeneralData(q.generalData);
                        const hasSubQuestions =
                          Array.isArray(parsed.subQuestions) &&
                          parsed.subQuestions.length > 0;

                        return (
                          <div className="flex gap-2 text-[15px]">
                            <span className="font-bold shrink-0">
                              {(index + 1).toLocaleString("bn-BD")}.
                            </span>

                            <div className="flex-1 space-y-3">
                              {hasSubQuestions ? (
                                <div className="space-y-3">
                                  {/* 1. Instruction at top with marks */}
                                  {parsed.instruction && (
                                    <div className="flex justify-between items-start gap-4">
                                      <div className="font-medium text-[15px] text-slate-800 leading-relaxed font-serif">
                                        <RichTextRender
                                          content={parsed.instruction}
                                        />
                                      </div>
                                      <span className="text-slate-505 text-[15px] font-bold shrink-0 font-serif">
                                        {(
                                          q.generalData.marks || 10
                                        ).toLocaleString("bn-BD")}
                                      </span>
                                    </div>
                                  )}

                                  {/* 2. Stimulus / Stem directly underneath instruction */}
                                  {parsed.stem && (
                                    <div className="leading-relaxed text-slate-700">
                                      <RichTextRender content={parsed.stem} />
                                    </div>
                                  )}

                                  {/* 3. Sub-questions formatted identical to Creative */}
                                  <div className="space-y-2.5 text-[15px] text-slate-700">
                                    {parsed.subQuestions.map((subQ, sIdx) => (
                                      <div
                                        key={sIdx}
                                        className="flex flex-col gap-2"
                                      >
                                        <div className="flex justify-between items-center">
                                          <span className="w-6 font-medium">
                                            {subQ.identifier}
                                          </span>
                                          <RichTextRender
                                            content={subQ.text}
                                            className="flex-1 inline-block text-sm"
                                          />
                                          <span className="text-slate-555 text-[15px] font-bold">
                                            {(subQ.marks || 2).toLocaleString(
                                              "bn-BD",
                                            )}
                                          </span>
                                        </div>
                                        {isAnswerVisible && subQ.answer && (
                                          <div className="ml-6 mt-1 flex items-start gap-1.5 text-sm text-green-800 leading-relaxed">
                                            <span className="font-bold text-green-700 shrink-0">
                                              উত্তর:
                                            </span>
                                            <div className="flex-1 min-w-0">
                                              <RichTextRender
                                                content={subQ.answer}
                                                inline={true}
                                              />
                                            </div>
                                          </div>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              ) : (
                                /* Standard General Question */
                                <div className="space-y-3">
                                  {/* 1. Instruction / Question text on top */}
                                  <div className="text-[15px] flex justify-between items-start gap-4">
                                    <div className="flex-1 font-medium text-slate-800">
                                      <RichTextRender
                                        content={q.generalData.questionText}
                                        className="font-serif"
                                      />
                                    </div>
                                    <span className="text-slate-505 text-xs font-bold shrink-0">
                                      {(
                                        q.generalData.marks || 0
                                      ).toLocaleString("bn-BD")}
                                    </span>
                                  </div>

                                  {/* 2. Stimulus / Stem directly underneath question text */}
                                  {parsed.stem && (
                                    <div className="leading-relaxed text-slate-700">
                                      <RichTextRender content={parsed.stem} />
                                    </div>
                                  )}

                                  {/* 3. Answer as plain text without background */}
                                  {isAnswerVisible &&
                                    q.generalData.suggestedAnswer &&
                                    (() => {
                                      const isBlockFormatted =
                                        [
                                          "LetterWriting",
                                          "Amplification",
                                          "Essay",
                                          "ReportWriting",
                                          "Paragraph",
                                          "BroadQuestion",
                                          "DescriptiveQuestion",
                                          "Translation",
                                          "Poem",
                                          "PoemTheme",
                                          "ProseTheme",
                                        ].includes(q.category) ||
                                        (
                                          q.generalData.suggestedAnswer.match(
                                            /<p[\s>]/gi,
                                          ) || []
                                        ).length > 1;

                                      return (
                                        <div
                                          className={
                                            q.category === "Amplification"
                                              ? "amplification-solution text-sm text-slate-700 leading-relaxed pt-1 space-y-2 [&_p]:mb-2.5 last:[&_p]:mb-0"
                                              : "text-[14px] font-serif text-slate-700 leading-relaxed pt-1 space-y-1"
                                          }
                                        >
                                          {isBlockFormatted
                                            ? ["Summary", "Substance"].includes(
                                                q.category,
                                              ) && (
                                                <span className="font-bold text-slate-800 block text-xs uppercase tracking-wider">
                                                  {q.category === "Summary"
                                                    ? "সারাংশ:"
                                                    : "সারমর্ম:"}
                                                </span>
                                              )
                                            : !/^\s*(?:<[^>]+>)*\s*(?:উত্তর|সারাংশ|সারমর্ম|মূলভাব|বঙ্গানুবাদ)\s*(?::|ঃ)/i.test(
                                                q.generalData.suggestedAnswer,
                                              ) && (
                                                <span className="font-bold text-slate-800 mr-1.5">
                                                  {q.category === "Summary"
                                                    ? "সারাংশ: "
                                                    : q.category === "Substance"
                                                      ? "সারমর্ম: "
                                                      : "উত্তর: "}
                                                </span>
                                              )}
                                          <RichTextRender
                                            content={
                                              q.generalData.suggestedAnswer
                                            }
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
                          </div>
                        );
                      })()}
                  </div>

                  {/* Footer Metadata & Action Buttons */}
                  <div
                    className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-t border-black/[0.05] pt-2.5 sm:pt-3 gap-2.5 sm:gap-3 text-[10px] sm:text-[11px] font-sans text-slate-500"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex flex-wrap items-center gap-x-2.5 sm:gap-x-4 gap-y-1 font-medium">
                      <div className="flex items-center gap-1">
                        <User className="size-3 sm:size-3.5 text-slate-400" />
                        <span>
                          তৈরি করেছেন:{" "}
                          {q.creatorId?.fullName || "Content Creator"}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="size-3 sm:size-3.5 text-slate-400" />
                        <span>তারিখ: {formatBengaliDate(q.createdAt)}</span>
                      </div>
                      {q.approvedBy?.fullName && (
                        <div className="flex items-center gap-1 text-emerald-600 bg-emerald-500/5 px-1.5 sm:px-2 py-0.5 rounded border border-emerald-500/10">
                          <Check className="size-2.5 sm:size-3 text-emerald-600" />
                          <span>অনুমোদনকারী: {q.approvedBy.fullName}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 sm:gap-2 w-full sm:w-auto justify-end flex-wrap sm:flex-nowrap mt-1 sm:mt-0">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setSelectedPreviewQuestion(q)}
                        className="border-black/[0.08] text-slate-600 hover:text-[#4F46E5] hover:bg-[#4F46E5]/10 hover:border-[#4F46E5]/20 rounded-xl h-7 sm:h-8 px-2.5 sm:px-3 text-[11px] sm:text-xs flex items-center gap-1 font-bold cursor-pointer"
                      >
                        <Eye className="size-3 sm:size-3.5" />
                        বিস্তারিত
                      </Button>

                      {canManageQuestion(q) && (
                        <>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => handleEdit(q)}
                            className="border-black/[0.08] text-slate-600 hover:text-[#4F46E5] hover:bg-[#4F46E5]/10 hover:border-[#4F46E5]/20 rounded-xl h-7 sm:h-8 px-2.5 sm:px-3 text-[11px] sm:text-xs flex items-center gap-1 font-bold cursor-pointer"
                          >
                            <Edit3 className="size-3 sm:size-3.5" />
                            সম্পাদন
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setDeleteConfirmId(q._id)}
                            className="border-black/[0.08] text-slate-600 hover:text-red-600 hover:bg-red-50 hover:border-red-100 rounded-xl h-7 sm:h-8 px-2.5 sm:px-3 text-[11px] sm:text-xs flex items-center gap-1 font-bold cursor-pointer"
                          >
                            <Trash2 className="size-3 sm:size-3.5" />
                            মুছে ফেলুন
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
          {hasMore && (
            <div
              ref={observerRef}
              className="py-6 flex items-center justify-center gap-2 text-slate-500 text-xs font-semibold"
            >
              <Loader2 className="size-4 animate-spin text-indigo-500" />
              <span>আরও প্রশ্ন লোড হচ্ছে...</span>
            </div>
          )}
        </div>
      )}

      <Dialog
        open={!!selectedPreviewQuestion}
        onOpenChange={(open) => !open && setSelectedPreviewQuestion(null)}
      >
        <DialogContent
          showCloseButton={false}
          className="w-[calc(100%-1.5rem)] sm:w-full max-w-3xl border border-slate-200/50 bg-glass-elevated backdrop-blur-xl rounded-2xl sm:rounded-3xl shadow-2xl max-h-[85vh] flex flex-col p-0 gap-0 overflow-hidden font-sans"
        >
          {selectedPreviewQuestion && (
            <div className="flex flex-col h-full min-h-0">
              {/* Modal Header */}
              <div className="px-4 sm:px-6 py-3.5 sm:py-5 border-b border-black/[0.05] flex items-center justify-between bg-slate-50/50 shrink-0">
                <div>
                  <DialogTitle className="text-slate-800 font-extrabold text-base sm:text-lg tracking-tight font-sans">
                    প্রশ্নপত্র বিস্তারিত বিবরণ
                  </DialogTitle>
                  <DialogDescription className="text-slate-400 text-xs mt-0.5">
                    প্রশ্নের মান এবং সকল মেটাডাটা সুচারুভাবে দেখে নিন
                  </DialogDescription>
                </div>
                <DialogClose asChild>
                  <button className="rounded-lg p-1.5 text-slate-400 hover:bg-black/[0.04] hover:text-slate-700 transition-colors focus:outline-none cursor-pointer flex items-center justify-center">
                    <X className="size-4" />
                    <span className="sr-only">Close</span>
                  </button>
                </DialogClose>
              </div>

              {/* Scrollable Modal Body */}
              <div className="flex-1 overflow-y-auto p-3.5 sm:p-6 space-y-4 sm:space-y-6 min-h-0">
                {/* Meta details Grid */}
                <div className="bg-slate-50/60 border border-black/[0.03] rounded-2xl p-4 space-y-3">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                    মেটাডাটা বিবরণসমূহ
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {CLASSES_MAP.find(
                      (c) => c.value === selectedPreviewQuestion.className,
                    ) && (
                      <div className="bg-[#900EB0]/8 text-[#900EB0] border border-[#900EB0]/20/50 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm">
                        <span className="size-1.5 rounded-full bg-[#900EB0]/80" />
                        <span>
                          শ্রেণী:{" "}
                          {
                            CLASSES_MAP.find(
                              (c) =>
                                c.value === selectedPreviewQuestion.className,
                            ).label
                          }
                        </span>
                      </div>
                    )}
                    {selectedPreviewQuestion.subjectId?.subjectName && (
                      <div className="bg-violet-50 text-violet-700 border border-violet-100/50 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm">
                        <span className="size-1.5 rounded-full bg-violet-500" />
                        <span>
                          বিষয়: {selectedPreviewQuestion.subjectId.subjectName}
                        </span>
                      </div>
                    )}
                    {selectedPreviewQuestion.chapterNumber && (
                      <div className="bg-amber-50 text-amber-700 border border-amber-100/50 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm">
                        <span className="size-1.5 rounded-full bg-amber-500" />
                        <span>
                          অধ্যায়:{" "}
                          {selectedPreviewQuestion.chapterNumber.toLocaleString(
                            "bn-BD",
                          )}
                        </span>
                      </div>
                    )}
                    {CATEGORIES_MAP.find(
                      (c) => c.value === selectedPreviewQuestion.category,
                    ) && (
                      <div className="bg-emerald-50 text-emerald-700 border border-emerald-100/50 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm">
                        <span className="size-1.5 rounded-full bg-emerald-500" />
                        <span>
                          ধরণ:{" "}
                          {
                            CATEGORIES_MAP.find(
                              (c) =>
                                c.value === selectedPreviewQuestion.category,
                            ).label
                          }
                        </span>
                      </div>
                    )}
                    {selectedPreviewQuestion.subjectId?.version && (
                      <div className="bg-cyan-50 text-cyan-700 border border-cyan-100/50 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm">
                        <span className="size-1.5 rounded-full bg-cyan-500" />
                        <span>
                          ভার্সন:{" "}
                          {selectedPreviewQuestion.subjectId.version ===
                          "Bangla"
                            ? "বাংলা"
                            : "ইংরেজি"}
                        </span>
                      </div>
                    )}
                    <div
                      className={`border px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm ${
                        selectedPreviewQuestion.difficulty === "Easy"
                          ? "bg-teal-50 text-teal-700 border-teal-100/50"
                          : selectedPreviewQuestion.difficulty === "Medium"
                            ? "bg-amber-50 text-amber-700 border-amber-100/50"
                            : "bg-rose-50 text-rose-700 border-rose-100/50"
                      }`}
                    >
                      <span
                        className={`size-1.5 rounded-full ${
                          selectedPreviewQuestion.difficulty === "Easy"
                            ? "bg-teal-500"
                            : selectedPreviewQuestion.difficulty === "Medium"
                              ? "bg-amber-500"
                              : "bg-rose-500"
                        }`}
                      />
                      <span>
                        কঠিনতা:{" "}
                        {selectedPreviewQuestion.difficulty === "Easy"
                          ? "সহজ"
                          : selectedPreviewQuestion.difficulty === "Medium"
                            ? "মধ্যম"
                            : "কঠিন"}
                      </span>
                    </div>

                    {(() => {
                      const formattedYear = getFormattedTagValue(
                        selectedPreviewQuestion.year,
                      );
                      return formattedYear ? (
                        <div className="bg-amber-50 text-amber-700 border border-amber-100/50 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm">
                          <span className="size-1.5 rounded-full bg-amber-500" />
                          <span>সাল: {formattedYear}</span>
                        </div>
                      ) : null;
                    })()}
                    {(() => {
                      const formattedBoard = getFormattedTagValue(
                        selectedPreviewQuestion.board,
                      );
                      return formattedBoard ? (
                        <div className="bg-blue-50 text-blue-700 border border-blue-100/50 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm">
                          <span className="size-1.5 rounded-full bg-blue-500" />
                          <span>বোর্ড: {formattedBoard}</span>
                        </div>
                      ) : null;
                    })()}
                    {(() => {
                      const formattedSchool = getFormattedTagValue(
                        selectedPreviewQuestion.school,
                      );
                      return formattedSchool ? (
                        <div className="bg-purple-50 text-purple-700 border border-purple-100/50 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm">
                          <span className="size-1.5 rounded-full bg-purple-500" />
                          <span>শিক্ষা প্রতিষ্ঠান: {formattedSchool}</span>
                        </div>
                      ) : null;
                    })()}
                    {selectedPreviewQuestion.level &&
                      String(selectedPreviewQuestion.level).trim() && (
                        <div className="bg-rose-50 text-rose-700 border border-rose-100/50 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm">
                          <span className="size-1.5 rounded-full bg-rose-500" />
                          <span>
                            লেভেল:{" "}
                            {LEVEL_LABELS[selectedPreviewQuestion.level] ||
                              selectedPreviewQuestion.level}
                          </span>
                        </div>
                      )}
                    {selectedPreviewQuestion.specialSearch &&
                      (Array.isArray(selectedPreviewQuestion.specialSearch)
                        ? selectedPreviewQuestion.specialSearch.length > 0
                        : String(
                            selectedPreviewQuestion.specialSearch,
                          ).trim()) && (
                        <div className="bg-slate-50 text-slate-700 border border-slate-100/50 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm">
                          <span className="size-1.5 rounded-full bg-slate-500" />
                          <span>
                            কীওয়ার্ড:{" "}
                            {Array.isArray(
                              selectedPreviewQuestion.specialSearch,
                            )
                              ? selectedPreviewQuestion.specialSearch.join(", ")
                              : selectedPreviewQuestion.specialSearch}
                          </span>
                        </div>
                      )}
                  </div>
                </div>

                {/* Content Preview Container */}
                <div className="bg-white border border-black/[0.04] p-6 rounded-2xl shadow-inner space-y-4">
                  <div className="flex items-center justify-between border-b border-black/[0.03] pb-1.5">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider font-sans">
                      প্রশ্নের কন্টেন্ট প্রিভিউ
                    </span>
                    <div className="flex items-center gap-1.5">
                      <div
                        className={`border px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1.5 shadow-sm ${
                          selectedPreviewQuestion.status === "Approved"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : selectedPreviewQuestion.status === "Pending"
                              ? "bg-orange-50 text-orange-700 border-orange-200"
                              : "bg-rose-50 text-rose-700 border-rose-200"
                        }`}
                      >
                        {selectedPreviewQuestion.status === "Pending" ? (
                          <Loader2 className="size-3 animate-spin text-orange-600 shrink-0" />
                        ) : (
                          <span
                            className={`size-1.5 rounded-full ${
                              selectedPreviewQuestion.status === "Approved"
                                ? "bg-emerald-500"
                                : "bg-rose-500"
                            }`}
                          />
                        )}
                        <span>
                          {selectedPreviewQuestion.status === "Approved"
                            ? "অনুমোদিত"
                            : selectedPreviewQuestion.status === "Pending"
                              ? "অপেক্ষমান"
                              : "বাতিলকৃত"}
                        </span>
                      </div>
                      {selectedPreviewQuestion.category === "Creative" && (
                        <div className="ml-2 border-l pl-3 border-black/[0.05]">
                          <button
                            type="button"
                            onClick={() =>
                              setShowModalAnswers(!showModalAnswers)
                            }
                            className={`border px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1.5 shadow-sm transition-colors ${
                              showModalAnswers
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                                : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                            }`}
                          >
                            {showModalAnswers ? "উত্তর লুকান" : "উত্তর দেখান"}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* MCQ Mode */}
                  {selectedPreviewQuestion.category === "MCQ" &&
                    selectedPreviewQuestion.mcqData && (
                      <div className="space-y-4">
                        {(selectedPreviewQuestion.passageStem ||
                          (selectedPreviewQuestion.mcqData.mcqType ===
                            "Contextual" &&
                            selectedPreviewQuestion.mcqData.stem)) && (
                          <div className="p-4 bg-black/[0.02] border border-black/[0.05] rounded-xl text-sm font-serif leading-relaxed backdrop-blur-sm">
                            <strong>উদ্দীপক:</strong>
                            <RichTextRender
                              content={
                                selectedPreviewQuestion.passageStem ||
                                selectedPreviewQuestion.mcqData.stem
                              }
                              className="mt-1 font-serif"
                            />
                          </div>
                        )}

                        <div className="space-y-3">
                          <div className="text-[15px] flex justify-between items-start gap-4 w-full">
                            <div className="flex gap-2">
                              <span className="font-bold shrink-0">১.</span>
                              <RichTextRender
                                content={
                                  selectedPreviewQuestion.mcqData.questionText
                                }
                                className="font-serif inline-block text-slate-800"
                              />
                            </div>
                            <span className="text-slate-505 text-xs font-bold whitespace-nowrap pt-1">
                              মান:{" "}
                              {(
                                selectedPreviewQuestion.mcqData?.marks || 1
                              ).toLocaleString("bn-BD")}
                            </span>
                          </div>
                          {selectedPreviewQuestion.mcqData.mcqType ===
                            "MultipleCompletion" &&
                            selectedPreviewQuestion.mcqData.statements && (
                              <div className="space-y-1.5 pl-6 mt-2 font-normal text-[15px] font-serif text-slate-700">
                                {selectedPreviewQuestion.mcqData.statements.map(
                                  (st, idx) => (
                                    <div
                                      key={idx}
                                      className="flex gap-2 items-start"
                                    >
                                      <span className="shrink-0 text-slate-500 font-bold">
                                        {idx === 0
                                          ? "i. "
                                          : idx === 1
                                            ? "ii. "
                                            : "iii. "}
                                      </span>
                                      <RichTextRender
                                        content={st}
                                        className="inline-block font-serif"
                                      />
                                    </div>
                                  ),
                                )}
                                <div className="mt-2 font-semibold font-serif">
                                  নিচের কোনটি সঠিক?
                                </div>
                              </div>
                            )}

                          {/* Options Grid */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pl-4 text-[15px] font-serif mt-4">
                            {selectedPreviewQuestion.mcqData.options &&
                              selectedPreviewQuestion.mcqData.options.map(
                                (opt, idx) => {
                                  const isCorrect =
                                    selectedPreviewQuestion.mcqData
                                      .correctAnswer === idx;
                                  return (
                                    <div
                                      key={idx}
                                      className={`flex items-center justify-between gap-3 px-4 py-2.5 sm:py-3 min-h-[46px] sm:min-h-[50px] h-auto rounded-xl border transition-all duration-200 ${
                                        isCorrect
                                          ? "bg-emerald-500/5 border-emerald-500/20 text-emerald-700 font-semibold"
                                          : "border-black/[0.04] bg-slate-50/50 hover:bg-slate-50 text-slate-650"
                                      }`}
                                    >
                                      <div className="flex items-center gap-2.5 min-w-0 flex-1 overflow-visible">
                                        <span
                                          className={`shrink-0 font-bold ${isCorrect ? "text-emerald-500" : "text-slate-400"}`}
                                        >
                                          {idx === 0
                                            ? "ক)"
                                            : idx === 1
                                              ? "খ)"
                                              : idx === 2
                                                ? "গ)"
                                                : "ঘ)"}
                                        </span>
                                        <div className="min-w-0 flex-1 overflow-visible mcq-option-render">
                                          <RichTextRender
                                            content={opt}
                                            inline
                                            className={`inline-block font-serif leading-relaxed overflow-visible ${isCorrect ? "font-semibold text-emerald-800" : "font-normal text-slate-700"}`}
                                          />
                                        </div>
                                      </div>
                                      {isCorrect && (
                                        <Check className="size-4 text-emerald-600 ml-auto shrink-0" />
                                      )}
                                    </div>
                                  );
                                },
                              )}
                          </div>

                          {showModalAnswers &&
                            selectedPreviewQuestion.mcqData.explanation && (
                              <div className="mt-6 p-4 bg-[#4F46E5]/5 border border-[#4F46E5]/10 rounded-xl flex items-start gap-1.5 text-[15px] text-slate-700 leading-relaxed backdrop-blur-sm">
                                <span className="font-semibold shrink-0">
                                  বিশ্লেষণ:
                                </span>
                                <div className="flex-1 min-w-0">
                                  <RichTextRender
                                    content={
                                      selectedPreviewQuestion.mcqData
                                        .explanation
                                    }
                                    inline
                                  />
                                </div>
                              </div>
                            )}
                        </div>
                      </div>
                    )}

                  {/* Creative Mode */}
                  {selectedPreviewQuestion.category === "Creative" &&
                    selectedPreviewQuestion.creativeData && (
                      <div className="space-y-5">
                        {selectedPreviewQuestion.creativeData.stem && (
                          <div className="p-3 bg-slate-50/60 rounded-xl leading-relaxed text-slate-700">
                            <div className="mb-1.5">
                              <strong className="text-sm font-semibold text-slate-800">
                                উদ্দীপক:
                              </strong>
                            </div>
                            <RichTextRender
                              content={
                                selectedPreviewQuestion.creativeData.stem
                              }
                            />
                          </div>
                        )}

                        <div className="pl-4 space-y-3.5 text-[15px] text-slate-700">
                          <div className="flex flex-col gap-2">
                            <div className="flex justify-between items-center">
                              <span className="w-6 text-slate-400">ক.</span>
                              <RichTextRender
                                content={
                                  selectedPreviewQuestion.creativeData
                                    .subQuestions?.cognitiveA?.text
                                }
                                className="flex-1 inline-block text-sm text-slate-800"
                              />
                              <span className="text-slate-555 text-[15px] font-bold">
                                {(
                                  selectedPreviewQuestion.creativeData
                                    .subQuestions?.cognitiveA?.marks || 1
                                ).toLocaleString("bn-BD")}
                              </span>
                            </div>
                            {showModalAnswers &&
                              selectedPreviewQuestion.creativeData.subQuestions
                                ?.cognitiveA?.answer && (
                                <div className="ml-6 mt-1 flex items-start gap-1.5 text-sm text-green-800 leading-relaxed">
                                  <span className="font-bold text-green-700 shrink-0">
                                    উত্তর:
                                  </span>
                                  <div className="flex-1 min-w-0">
                                    <RichTextRender
                                      content={
                                        selectedPreviewQuestion.creativeData
                                          .subQuestions.cognitiveA.answer
                                      }
                                      inline={true}
                                    />
                                  </div>
                                </div>
                              )}
                          </div>
                          <div className="flex flex-col gap-2">
                            <div className="flex justify-between items-center">
                              <span className="w-6 text-slate-400">খ.</span>
                              <RichTextRender
                                content={
                                  selectedPreviewQuestion.creativeData
                                    .subQuestions?.cognitiveB?.text
                                }
                                className="flex-1 inline-block text-sm text-slate-800"
                              />
                              <span className="text-slate-555 text-[15px] font-bold">
                                {(
                                  selectedPreviewQuestion.creativeData
                                    .subQuestions?.cognitiveB?.marks || 2
                                ).toLocaleString("bn-BD")}
                              </span>
                            </div>
                            {showModalAnswers &&
                              selectedPreviewQuestion.creativeData.subQuestions
                                ?.cognitiveB?.answer && (
                                <div className="ml-6 mt-1 flex items-start gap-1.5 text-sm text-green-800 leading-relaxed">
                                  <span className="font-bold text-green-700 shrink-0">
                                    উত্তর:
                                  </span>
                                  <div className="flex-1 min-w-0">
                                    <RichTextRender
                                      content={
                                        selectedPreviewQuestion.creativeData
                                          .subQuestions.cognitiveB.answer
                                      }
                                      inline={true}
                                    />
                                  </div>
                                </div>
                              )}
                          </div>
                          <div className="flex flex-col gap-2">
                            <div className="flex justify-between items-center">
                              <span className="w-6 text-slate-400">গ.</span>
                              <RichTextRender
                                content={
                                  selectedPreviewQuestion.creativeData
                                    .subQuestions?.cognitiveC?.text
                                }
                                className="flex-1 inline-block text-sm text-slate-800"
                              />
                              <span className="text-slate-555 text-[15px] font-bold">
                                {(
                                  selectedPreviewQuestion.creativeData
                                    .subQuestions?.cognitiveC?.marks || 3
                                ).toLocaleString("bn-BD")}
                              </span>
                            </div>
                            {showModalAnswers &&
                              selectedPreviewQuestion.creativeData.subQuestions
                                ?.cognitiveC?.answer && (
                                <div className="ml-6 mt-1 flex items-start gap-1.5 text-sm text-green-800 leading-relaxed">
                                  <span className="font-bold text-green-700 shrink-0">
                                    উত্তর:
                                  </span>
                                  <div className="flex-1 min-w-0">
                                    <RichTextRender
                                      content={
                                        selectedPreviewQuestion.creativeData
                                          .subQuestions.cognitiveC.answer
                                      }
                                      inline={true}
                                    />
                                  </div>
                                </div>
                              )}
                          </div>
                          {selectedPreviewQuestion.creativeData.partCount !==
                            3 &&
                            selectedPreviewQuestion.creativeData.subQuestions
                              ?.cognitiveD?.text && (
                              <div className="flex flex-col gap-2">
                                <div className="flex justify-between items-center">
                                  <span className="w-6 text-slate-400">ঘ.</span>
                                  <RichTextRender
                                    content={
                                      selectedPreviewQuestion.creativeData
                                        .subQuestions?.cognitiveD?.text
                                    }
                                    className="flex-1 inline-block text-sm text-slate-800"
                                  />
                                  <span className="text-slate-555 text-[15px] font-bold">
                                    {(
                                      selectedPreviewQuestion.creativeData
                                        .subQuestions?.cognitiveD?.marks || 4
                                    ).toLocaleString("bn-BD")}
                                  </span>
                                </div>
                                {showModalAnswers &&
                                  selectedPreviewQuestion.creativeData
                                    .subQuestions?.cognitiveD?.answer && (
                                    <div className="ml-6 mt-1 flex items-start gap-1.5 text-sm text-green-800 leading-relaxed">
                                      <span className="font-bold text-green-700 shrink-0">
                                        উত্তর:
                                      </span>
                                      <div className="flex-1 min-w-0">
                                        <RichTextRender
                                          content={
                                            selectedPreviewQuestion.creativeData
                                              .subQuestions.cognitiveD.answer
                                          }
                                          inline={true}
                                        />
                                      </div>
                                    </div>
                                  )}
                              </div>
                            )}
                        </div>
                      </div>
                    )}

                  {/* General Mode */}
                  {!["MCQ", "Creative"].includes(
                    selectedPreviewQuestion.category,
                  ) &&
                    selectedPreviewQuestion.generalData && (
                      <div className="space-y-4">
                        <div className="text-[15px] flex justify-between items-start gap-4 w-full">
                          <div className="flex gap-2 font-medium text-slate-800">
                            <span className="font-bold shrink-0">১.</span>
                            <RichTextRender
                              content={
                                selectedPreviewQuestion.generalData.questionText
                              }
                              className="font-serif inline-block"
                            />
                          </div>
                          <span className="text-slate-505 text-xs font-bold whitespace-nowrap pt-1">
                            মান:{" "}
                            {(
                              selectedPreviewQuestion.generalData.marks || 0
                            ).toLocaleString("bn-BD")}
                          </span>
                        </div>

                        {selectedPreviewQuestion.generalData.stem && (
                          <div className="leading-relaxed text-slate-700 font-serif">
                            <RichTextRender
                              content={selectedPreviewQuestion.generalData.stem}
                            />
                          </div>
                        )}

                        {selectedPreviewQuestion.generalData
                          .suggestedAnswer && (
                          <div
                            className={
                              selectedPreviewQuestion.category ===
                              "Amplification"
                                ? "amplification-solution text-sm text-slate-700 leading-relaxed pt-1 space-y-2 [&_p]:mb-2.5 last:[&_p]:mb-0"
                                : "text-[15px] font-serif text-slate-700 leading-relaxed pt-1"
                            }
                          >
                            {selectedPreviewQuestion.category !==
                              "Amplification" &&
                              !/^\s*(?:<[^>]+>)*\s*(?:উত্তর|সারাংশ|সারমর্ম|মূলভাব|বঙ্গানুবাদ)\s*(?::|ঃ)/i.test(
                                selectedPreviewQuestion.generalData
                                  .suggestedAnswer,
                              ) && (
                                <span className="font-bold text-slate-800 mr-1.5">
                                  {selectedPreviewQuestion.category ===
                                  "Summary"
                                    ? "সারাংশ: "
                                    : selectedPreviewQuestion.category ===
                                        "Substance"
                                      ? "সারমর্ম: "
                                      : "উত্তর: "}
                                </span>
                              )}
                            <RichTextRender
                              content={
                                selectedPreviewQuestion.generalData
                                  .suggestedAnswer
                              }
                              className={
                                selectedPreviewQuestion.category ===
                                "Amplification"
                                  ? "block"
                                  : "inline-block font-serif"
                              }
                              inline={
                                selectedPreviewQuestion.category !==
                                "Amplification"
                              }
                            />
                          </div>
                        )}
                      </div>
                    )}
                </div>

                {/* Creator & Status Information Panel */}
                <div className="border border-black/[0.06] bg-slate-50/50 p-4 rounded-2xl backdrop-blur-sm space-y-3">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block border-b border-black/[0.03] pb-1.5 font-sans">
                    তথ্য ও স্ট্যাটাস বিবরণী
                  </span>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8">
                    {/* Creator Information Panel */}
                    <div className="flex items-center gap-3">
                      <div className="size-10 rounded-xl bg-[#900EB0]/80/10 text-indigo-650 flex items-center justify-center border border-indigo-500/20 shadow-sm shrink-0">
                        <User className="size-5" />
                      </div>
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-slate-800">
                            {selectedPreviewQuestion.creatorId?.fullName ||
                              "Content Creator"}
                          </span>
                          <span className="text-[9px] font-extrabold text-[#900EB0] bg-[#900EB0]/80/10 px-1.5 py-0.5 rounded-md border border-indigo-500/20 uppercase font-sans">
                            {selectedPreviewQuestion.creatorId?.role ||
                              "Creator"}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-[10px] text-slate-500 font-sans">
                          <Calendar className="size-3 text-slate-400" />
                          <span>
                            তৈরির তারিখ:{" "}
                            {formatBengaliDate(
                              selectedPreviewQuestion.createdAt,
                            )}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Approver Panel */}
                    {selectedPreviewQuestion.status === "Approved" &&
                      selectedPreviewQuestion.approvedBy?.fullName && (
                        <div className="flex items-center gap-3 sm:border-l sm:border-slate-200 sm:pl-8">
                          <div className="size-10 rounded-xl bg-emerald-500/10 text-emerald-650 flex items-center justify-center border border-emerald-500/20 shadow-sm shrink-0">
                            <Check className="size-5" />
                          </div>
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs  text-slate-700 font-medium">
                                অনুমোদনকারী:{" "}
                                {selectedPreviewQuestion.approvedBy.fullName}
                              </span>
                              <span className="text-[9px] font-extrabold text-emerald-600 bg-emerald-500/10 px-1.5 py-0.5 rounded-md border border-emerald-500/20 uppercase font-sans">
                                {selectedPreviewQuestion.approvedBy.role ||
                                  "Approver"}
                              </span>
                            </div>
                            <div className="text-[10px] text-slate-400">
                              প্রশ্নের স্ট্যাটাস: অনুমোদিত
                            </div>
                          </div>
                        </div>
                      )}

                    {/* Rejecter Panel */}
                    {selectedPreviewQuestion.status === "Rejected" &&
                      selectedPreviewQuestion.rejectedBy?.fullName && (
                        <div className="flex items-center gap-3 sm:border-l sm:border-slate-200 sm:pl-8">
                          <div className="size-10 rounded-xl bg-rose-500/10 text-rose-650 flex items-center justify-center border border-rose-500/20 shadow-sm shrink-0">
                            <XCircle className="size-5" />
                          </div>
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs text-slate-700 font-medium">
                                বাতিলকারী:{" "}
                                {selectedPreviewQuestion.rejectedBy.fullName}
                              </span>
                              <span className="text-[9px] font-extrabold text-rose-600 bg-rose-500/10 px-1.5 py-0.5 rounded-md border border-rose-500/20 uppercase font-sans">
                                {selectedPreviewQuestion.rejectedBy.role ||
                                  "Rejecter"}
                              </span>
                            </div>
                            <div className="text-[10px] text-slate-400">
                              প্রশ্নের স্ট্যাটাস: বাতিলকৃত
                            </div>
                          </div>
                        </div>
                      )}
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="bg-slate-50/80 border-t border-black/[0.05] px-3.5 sm:px-6 py-3 sm:py-4 shrink-0">
                <div className="grid grid-cols-2 sm:flex sm:flex-row sm:items-center sm:justify-end gap-2 sm:gap-2.5 w-full sm:w-auto">
                  {canManageQuestion(selectedPreviewQuestion) && (
                    <Button
                      variant="outline"
                      onClick={() => {
                        handleEdit(selectedPreviewQuestion);
                        setSelectedPreviewQuestion(null);
                      }}
                      className="border-black/[0.08] text-slate-600 hover:text-[#4F46E5] hover:bg-[#4F46E5]/10 hover:border-[#4F46E5]/20 rounded-xl font-bold text-xs h-9 sm:h-10 px-3 sm:px-4 cursor-pointer flex items-center justify-center gap-1.5 shadow-sm transition hover:scale-102 w-full sm:w-auto"
                    >
                      <Edit3 className="size-3.5" />
                      সম্পাদন করুন
                    </Button>
                  )}
                  <Button
                    onClick={() => setSelectedPreviewQuestion(null)}
                    className={`bg-[#4F46E5] hover:bg-[#4F46E5]/95 text-white rounded-xl font-bold text-xs h-9 sm:h-10 px-4 cursor-pointer shadow-md transition hover:scale-102 w-full sm:w-auto flex items-center justify-center animate-in fade-in duration-200 ${
                      !canManageQuestion(selectedPreviewQuestion)
                        ? "col-span-2"
                        : ""
                    }`}
                  >
                    বন্ধ করুন
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={!!deleteConfirmId}
        onOpenChange={(open) => !open && setDeleteConfirmId(null)}
      >
        <DialogContent className="max-w-md border border-slate-200/50 bg-glass-elevated backdrop-blur-xl rounded-2xl shadow-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600 font-bold">
              <AlertCircle className="size-5 animate-pulse" />
              {typeof deleteConfirmId === "object" && deleteConfirmId?.isGroup
                ? "সম্পূর্ণ উদ্দীপক প্রশ্নগুচ্ছটি কি মুছে ফেলতে চান?"
                : "প্রশ্নটি কি মুছে ফেলতে চান?"}
            </DialogTitle>
            <DialogDescription className="pt-2 text-slate-600 leading-relaxed font-semibold">
              {typeof deleteConfirmId === "object" && deleteConfirmId?.isGroup
                ? `এই উদ্দীপকভিত্তিক প্রশ্নগুচ্ছের সকল (${(deleteConfirmId.count || 0).toLocaleString("bn-BD")}টি) প্রশ্ন স্থায়ীভাবে মুছে যাবে এবং পরবর্তীতে উদ্ধার করা সম্ভব হবে না। আপনি কি নিশ্চিতভাবে এটি মুছে ফেলতে চান?`
                : "প্রশ্নটি মুছে ফেললে তা স্থায়ীভাবে হারিয়ে যাবে এবং পরবর্তীতে আর উদ্ধার করা সম্ভব হবে না। আপনি কি নিশ্চিতভাবে এটি মুছে ফেলতে চান?"}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-2 justify-end mt-4">
            <Button
              variant="outline"
              onClick={() => setDeleteConfirmId(null)}
              className="border-black/[0.08] text-slate-600 hover:bg-black/[0.02] rounded-xl font-semibold cursor-pointer"
            >
              বাতিল করুন
            </Button>
            <Button
              onClick={handleDeleteConfirm}
              className="bg-red-600 hover:bg-red-700 text-white rounded-xl font-semibold cursor-pointer flex items-center gap-1.5 shadow-sm shadow-red-500/10"
              disabled={qm.deleteQuestionMutation.isPending}
            >
              {qm.deleteQuestionMutation.isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  মুছে ফেলা হচ্ছে...
                </>
              ) : (
                <>
                  <Trash2 className="size-4" />
                  হ্যাঁ, মুছে ফেলুন
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
