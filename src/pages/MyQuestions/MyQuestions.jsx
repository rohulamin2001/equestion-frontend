import RichTextRender from "@/components/RichTextRender";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  CATEGORIES_MAP,
  getCategoryDisplayName,
} from "@/constants/categories";
import { CLASSES_MAP } from "@/constants/classes";
import { groupPassageQuestions } from "@/lib/questionUtils";
import { getStructuredGeneralData } from "@/utils/generalQuestionUtils";
import {
  AlertCircle,
  ArrowDownWideNarrow,
  ArrowUpNarrowWide,
  BadgeCheck,
  BookOpenText,
  CalendarDays,
  Check,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  CircleX,
  Clock3,
  Database,
  Eye,
  EyeOff,
  FileQuestion,
  Filter,
  FolderSearch,
  GraduationCap,
  HelpCircle,
  Layers3,
  ListFilter,
  Loader2,
  LoaderCircle,
  MessageSquareWarning,
  Pen,
  Pencil,
  PlusCircle,
  RefreshCw,
  RotateCcw,
  Search,
  SendHorizontal,
  Sparkles,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import React, { useState } from "react";
import { toast } from "sonner";
import QuestionFolderExplorer from "./components/QuestionFolderExplorer.jsx";
import QuestionMetadataTooltip from "./components/QuestionMetadataTooltip.jsx";
import UpdateQuestionImageModal from "./components/UpdateQuestionImageModal.jsx";
import { useMyQuestions } from "./hook/useMyQuestions";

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
    color: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  Medium: {
    label: "মধ্যম",
    color: "bg-amber-50 text-amber-700 border-amber-200",
  },
  Hard: {
    label: "কঠিন",
    color: "bg-rose-50 text-rose-700 border-rose-200",
  },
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

export default function MyQuestions() {
  const {
    navigate,
    qm,
    deleteConfirmId,
    setDeleteConfirmId,
    showFilters,
    setShowFilters,
    questions,
    isLoading,
    isError,
    refetch,
    filterActiveTypes,
    filterActiveLevels,
    filterActiveClasses,
    handleFilterTypeChange,
    handleFilterLevelChange,
    filterSubjects,
    filterChapters,
    handleResetFilters,
    handleEdit,
    handleDeleteConfirm,
    formatBengaliDateTime,
    getActiveCategories,
    totalCount,
    mcqCount,
    creativeCount,
    otherCount,
    personalStats,
    // Pagination & Infinite Scroll exports
    pageSize,
    setPageSize,
    visibleQuestions,
    hasMore,
    fetchNextPage,
    isFetchingNextPage,
    requestReviewMutation,
    handleRequestReview,
    // Bulk Selection & Delete exports
    selectedQuestionIds,
    bulkDeleteConfirmOpen,
    setBulkDeleteConfirmOpen,
    bulkDeleteMutation,
    handleBulkDeleteConfirm,
    isQuestionDeletable,
    deletableQuestions,
    isAllSelected,
    isSomeSelected,
    toggleSelectAll,
    toggleSelectQuestion,
    clearSelection,
    isQuestionSelected,
    isGroupFullySelected,
    isGroupPartiallySelected,
    hierarchy,
  } = useMyQuestions();

  const questionsWithSerials = visibleQuestions.map((q, idx) => {
    const serial = qm.sortOrder === "desc" ? totalCount - idx : idx + 1;
    return {
      ...q,
      _overallSerial: serial,
    };
  });

  const groupedQuestionsList = groupPassageQuestions(questionsWithSerials);

  // Inline Image Update Modal state
  const [imageUpdateModalData, setImageUpdateModalData] = useState(null);
  const [isImageUpdateModalOpen, setIsImageUpdateModalOpen] = useState(false);

  const handleOpenImageUpdateModal = (data) => {
    setImageUpdateModalData(data);
    setIsImageUpdateModalOpen(true);
  };

  const handleCloseImageUpdateModal = () => {
    setIsImageUpdateModalOpen(false);
    setImageUpdateModalData(null);
  };

  const [selectedRejectionReason, setSelectedRejectionReason] =
    React.useState(null);
  const [reviewRequestId, setReviewRequestId] = React.useState(null);
  const [reviewComment, setReviewComment] = React.useState("");
  const [showAnswers, setShowAnswers] = React.useState(false);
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
    qm.filterVersion;

  return (
    <div className="space-y-6 pb-12 w-full font-bengali">
      {/* Page Header */}
      <div className="bg-glass p-3.5 sm:p-6 rounded-2xl border border-black/[0.05] backdrop-blur-md shadow-sm space-y-1">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#900EB0]/10 text-[#900EB0] shrink-0">
              <FileQuestion className="size-5" />
            </div>
            <h1 className="text-base sm:text-2xl font-bold text-slate-800 tracking-tight font-sans">
              আমার তৈরি প্রশ্ন
            </h1>
          </div>
          <Button
            onClick={() => navigate("/dashboard/add-question")}
            className="bg-[#900EB0] hover:bg-[#720A7B] text-white rounded-xl h-8 sm:h-10 px-3 sm:px-4 flex items-center gap-1.5 text-xs sm:text-sm font-semibold shadow-md shadow-[#900EB0]/20 cursor-pointer shrink-0 accent-glow-purple"
          >
            <PlusCircle className="size-3.5 sm:size-4" />
            নতুন প্রশ্ন যোগ করুন
          </Button>
        </div>
        <p className="text-slate-500 text-[11px] sm:text-sm leading-snug pl-12">
          আপনার পূর্বে প্রস্তুতকৃত এবং সেভ করা সকল প্রশ্নপত্রসমূহ
        </p>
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
            bg: "from-[#900EB0]/10 to-[#B010CA]/10",
            border: "hover:border-[#900EB0]/30",
            icon: Database,
          },
          {
            label: "বহুনির্বাচনি (MCQ)",
            count: mcqCount,
            color: "text-[#10B981]",
            bg: "from-[#10B981]/10 to-[#059669]/10",
            border: "hover:border-[#10B981]/30",
            icon: Layers3,
          },
          {
            label: "সৃজনশীল (CQ)",
            count: creativeCount,
            color: "text-[#F97316]",
            bg: "from-[#F97316]/10 to-[#EA580C]/10",
            border: "hover:border-[#F97316]/30",
            icon: Sparkles,
          },
          {
            label: "সংক্ষিপ্ত ও অন্যান্য",
            count: otherCount,
            color: "text-[#8B5CF6]",
            bg: "from-[#8B5CF6]/15 to-[#7C3AED]/15",
            border: "hover:border-[#8B5CF6]/30",
            icon: HelpCircle,
          },
        ].map((stat, i) => {
          const IconComponent = stat.icon;
          return (
            <motion.div
              key={i}
              variants={cardVariants}
              whileHover={{ y: -5 }}
              className={`group relative bg-white/[0.45] hover:bg-white/[0.65] p-3.5 sm:p-5 rounded-2xl border border-black/[0.04] ${stat.border} backdrop-blur-md shadow-soft hover:shadow-soft-hover transition-all duration-200 flex items-center justify-between overflow-hidden cursor-default gap-2`}
            >
              {/* Subtle glow background effect */}
              <div
                className={`absolute -right-6 -bottom-6 w-28 h-28 rounded-full bg-gradient-to-br ${stat.bg} blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`}
              />

              <div className="relative z-10 space-y-0.5">
                <span className="text-[11px] sm:text-xs font-semibold text-slate-500 block uppercase tracking-wider font-sans">
                  {stat.label}
                </span>
                <span className="text-xl sm:text-3xl font-bold text-slate-800 block font-sans tracking-tight text-stat">
                  {stat.count.toLocaleString("bn-BD")}
                </span>
              </div>

              <div
                className={`relative z-10 size-9 sm:size-12 rounded-xl bg-gradient-to-br ${stat.bg} ${stat.color} flex items-center justify-center group-hover:scale-110 transition-transform duration-300 ease-out shrink-0`}
              >
                <IconComponent className="size-4 sm:size-5 transition-transform duration-300 group-hover:scale-110" />
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Personal Status Statistics Banner */}
      <div className="space-y-2">
        <div className="text-[11px] sm:text-xs font-semibold text-slate-400 uppercase tracking-wider font-sans pl-1 flex items-center gap-1.5">
          <ListFilter className="size-3" />
          আমার তৈরি প্রশ্নের অবস্থা
        </div>
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-4"
        >
          {[
            {
              label: "অনুমোদিত প্রশ্ন",
              count: personalStats.approved,
              icon: BadgeCheck,
              statusType: "Approved",
              borderClass: "hover:border-emerald-500/30",
              activeBorderClass:
                "border-emerald-500/50 ring-2 ring-emerald-500/10 shadow-md",
              iconBgClass:
                "bg-emerald-50 text-emerald-600 border border-emerald-200",
              bg: "from-emerald-500/10 to-teal-500/10",
              color: "text-emerald-600",
            },
            {
              label: "অপেক্ষমাণ প্রশ্ন",
              count: personalStats.pending,
              icon: Clock3,
              statusType: "Pending",
              borderClass: "hover:border-amber-500/30",
              activeBorderClass:
                "border-amber-500/50 ring-2 ring-amber-500/10 shadow-md",
              iconBgClass: "bg-amber-50 text-amber-600 border border-amber-200",
              bg: "from-amber-500/10 to-orange-500/10",
              color: "text-amber-600",
            },
            {
              label: "বাতিলকৃত প্রশ্ন",
              count: personalStats.rejected,
              icon: CircleX,
              statusType: "Rejected",
              borderClass: "hover:border-rose-500/30",
              activeBorderClass:
                "border-rose-500/50 ring-2 ring-rose-500/10 shadow-md",
              iconBgClass: "bg-rose-50 text-rose-600 border border-rose-200",
              bg: "from-rose-500/10 to-red-500/10",
              color: "text-rose-600",
            },
          ].map((stat, i) => {
            const IconComponent = stat.icon;
            const isCurrent = qm.filterStatus === stat.statusType;
            return (
              <motion.div
                key={i}
                variants={cardVariants}
                whileHover={{ y: -4 }}
                onClick={() => {
                  if (isCurrent) {
                    qm.setFilterStatus("");
                  } else {
                    qm.setFilterStatus(stat.statusType);
                  }
                }}
                className={`group relative bg-white/[0.45] hover:bg-white/[0.65] p-3.5 sm:p-5 rounded-2xl border ${
                  isCurrent ? stat.activeBorderClass : "border-black/[0.04]"
                } ${stat.borderClass} backdrop-blur-md shadow-soft hover:shadow-soft-hover transition-all duration-200 flex items-center justify-between overflow-hidden cursor-pointer gap-2`}
              >
                {/* Subtle glow effect */}
                <div
                  className={`absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-gradient-to-br ${stat.bg} blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`}
                />

                <div className="relative z-10 space-y-0.5">
                  <span className="text-xs sm:text-sm font-semibold text-slate-600 block font-sans">
                    {stat.label}
                  </span>
                  <span className="text-xl sm:text-3xl font-bold text-slate-800 block font-sans tracking-tight text-stat">
                    {stat.count.toLocaleString("bn-BD")}
                  </span>
                  {isCurrent && (
                    <span className="text-[10px] font-semibold text-slate-400">
                      ফিল্টার সক্রিয় ✓
                    </span>
                  )}
                </div>

                <div
                  className={`relative z-10 size-9 sm:size-12 rounded-xl ${stat.iconBgClass} flex items-center justify-center group-hover:scale-110 transition-transform duration-300 ease-out shrink-0`}
                >
                  <IconComponent className="size-4 sm:size-5" />
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      {/* Question Folder Explorer (Hierarchical drill-down) */}
      <QuestionFolderExplorer hierarchy={hierarchy} />

      {/* Filters Panel */}
      <div className="bg-glass p-3.5 sm:p-5 rounded-2xl border border-black/[0.05] backdrop-blur-md shadow-sm space-y-3 sm:space-y-4">
        <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-4 items-center justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 sm:size-4 text-slate-400" />
            <Input
              placeholder="প্রশ্ন বা উদ্দীপকের অংশবিশেষ খুঁজুন..."
              value={qm.filterSearch}
              onChange={(e) => qm.setFilterSearch(e.target.value)}
              className="pl-8 sm:pl-10 h-9 sm:h-11 text-xs sm:text-sm bg-white/[0.45] border-black/[0.08] focus-visible:ring-[#900EB0]/15 focus-visible:border-[#900EB0] rounded-xl font-normal text-slate-700 backdrop-blur-sm"
            />
            {qm.filterSearch && (
              <button
                onClick={() => qm.setFilterSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="size-3.5 sm:size-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 w-full sm:w-auto shrink-0 justify-center sm:justify-end flex-nowrap overflow-x-auto no-scrollbar py-0.5">
            <Button
              variant="outline"
              onClick={qm.toggleSortOrder}
              className="border-black/[0.08] text-slate-700 hover:bg-[#900EB0]/5 hover:border-[#900EB0]/20 bg-white/[0.45] rounded-xl h-8 sm:h-11 px-2 sm:px-4 text-[11px] sm:text-sm flex items-center gap-1 sm:gap-1.5 font-normal cursor-pointer backdrop-blur-sm transition-all shadow-sm shrink-0 whitespace-nowrap"
              title={
                qm.sortOrder === "desc"
                  ? "নতুন থেকে পুরাতন (সর্বশেষ প্রশ্ন আগে)"
                  : "পুরাতন থেকে নতুন (প্রথম প্রশ্ন আগে)"
              }
            >
              {qm.sortOrder === "desc" ? (
                <>
                  <ArrowDownWideNarrow className="size-3 sm:size-4 text-[#900EB0] shrink-0" />
                  <span>নতুন থেকে পুরাতন</span>
                </>
              ) : (
                <>
                  <ArrowUpNarrowWide className="size-3 sm:size-4 text-[#900EB0] shrink-0" />
                  <span>পুরাতন থেকে নতুন</span>
                </>
              )}
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className={`border-black/[0.08] text-slate-600 bg-white/[0.45] rounded-xl h-8 sm:h-11 px-2 sm:px-4 text-[11px] sm:text-sm flex items-center gap-1 sm:gap-1.5 font-normal shrink-0 whitespace-nowrap transition-all ${
                showFilters
                  ? "bg-[#900EB0]/10 border-[#900EB0]/30 text-[#900EB0]"
                  : "hover:bg-[#900EB0]/5 hover:border-[#900EB0]/15"
              }`}
            >
              <Filter className="size-3 sm:size-4 shrink-0" />
              ফিল্টার
              <ChevronDown
                className={`size-3 sm:size-4 transition-transform duration-200 shrink-0 ${showFilters ? "rotate-180" : ""}`}
              />
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowAnswers(!showAnswers)}
              className={`border-black/[0.08] text-slate-600 bg-white/[0.45] rounded-xl h-8 sm:h-11 px-2 sm:px-4 text-[11px] sm:text-sm flex items-center gap-1 sm:gap-1.5 font-normal shrink-0 whitespace-nowrap transition-all ${
                showAnswers
                  ? "bg-emerald-50 border-emerald-300/50 text-emerald-700"
                  : "hover:bg-slate-50"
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
              className="overflow-hidden border-t border-black/[0.05]"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 pt-3 pb-1">
                {/* Institution Type */}
                <div className="space-y-1">
                  <label className="text-xs sm:text-[13px] font-normal text-slate-500 uppercase tracking-wider font-sans flex items-center gap-1">
                    <GraduationCap className="size-3" />
                    ধরণ
                  </label>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="w-full h-10 px-3 border border-black/[0.08] bg-white/[0.45] hover:bg-white/[0.65] hover:border-[#900EB0]/40 focus:outline-none transition-all rounded-xl text-xs font-normal text-slate-700 flex justify-between items-center shadow-sm backdrop-blur-sm cursor-pointer select-none">
                        <span>
                          {TYPE_LABELS[qm.filterType] ||
                            qm.filterType ||
                            "সকল ধরণ"}
                        </span>
                        <ChevronDown className="size-3.5 text-slate-400" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="bg-white/95 backdrop-blur-xl border border-black/[0.08] rounded-xl shadow-xl p-1.5 space-y-0.5 z-[100] w-[var(--radix-dropdown-menu-trigger-width)] max-h-56 overflow-y-auto">
                      <DropdownMenuItem
                        onSelect={() => handleFilterTypeChange("")}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-normal transition flex items-center justify-between cursor-pointer focus:bg-[#900EB0]/8 focus:text-[#900EB0] hover:bg-slate-50 group ${
                          !qm.filterType
                            ? "bg-[#900EB0]/8 text-[#900EB0]"
                            : "text-slate-700"
                        }`}
                      >
                        <span>সকল ধরণ</span>
                        {!qm.filterType && (
                          <span className="size-1.5 rounded-full bg-[#900EB0]" />
                        )}
                      </DropdownMenuItem>
                      {filterActiveTypes.map((type) => {
                        const isSelected = qm.filterType === type;
                        return (
                          <DropdownMenuItem
                            key={type}
                            onSelect={() => handleFilterTypeChange(type)}
                            className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-normal transition flex items-center justify-between cursor-pointer focus:bg-[#900EB0]/8 focus:text-[#900EB0] hover:bg-slate-50 group ${
                              isSelected
                                ? "bg-[#900EB0]/8 text-[#900EB0]"
                                : "text-slate-700"
                            }`}
                          >
                            <span>{TYPE_LABELS[type] || type}</span>
                            {isSelected && (
                              <span className="size-1.5 rounded-full bg-[#900EB0]" />
                            )}
                          </DropdownMenuItem>
                        );
                      })}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                {/* Academic Level */}
                <div className="space-y-1">
                  <label className="text-xs sm:text-[13px] font-normal text-slate-500 uppercase tracking-wider font-sans">
                    স্তর
                  </label>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="w-full h-10 px-3 border border-black/[0.08] bg-white/[0.45] hover:bg-white/[0.65] hover:border-[#900EB0]/40 focus:outline-none transition-all rounded-xl text-xs font-normal text-slate-700 flex justify-between items-center shadow-sm backdrop-blur-sm cursor-pointer select-none">
                        <span>
                          {LEVEL_LABELS[qm.filterLevel] ||
                            qm.filterLevel ||
                            "সকল স্তর"}
                        </span>
                        <ChevronDown className="size-3.5 text-slate-400" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="bg-white/95 backdrop-blur-xl border border-black/[0.08] rounded-xl shadow-xl p-1.5 space-y-0.5 z-[100] w-[var(--radix-dropdown-menu-trigger-width)] max-h-56 overflow-y-auto">
                      <DropdownMenuItem
                        onSelect={() => handleFilterLevelChange("")}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-normal transition flex items-center justify-between cursor-pointer focus:bg-[#900EB0]/8 focus:text-[#900EB0] hover:bg-slate-50 group ${
                          !qm.filterLevel
                            ? "bg-[#900EB0]/8 text-[#900EB0]"
                            : "text-slate-700"
                        }`}
                      >
                        <span>সকল স্তর</span>
                        {!qm.filterLevel && (
                          <span className="size-1.5 rounded-full bg-[#900EB0]" />
                        )}
                      </DropdownMenuItem>
                      {filterActiveLevels.map((lvl) => {
                        const isSelected = qm.filterLevel === lvl;
                        return (
                          <DropdownMenuItem
                            key={lvl}
                            onSelect={() => handleFilterLevelChange(lvl)}
                            className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-normal transition flex items-center justify-between cursor-pointer focus:bg-[#900EB0]/8 focus:text-[#900EB0] hover:bg-slate-50 group ${
                              isSelected
                                ? "bg-[#900EB0]/8 text-[#900EB0]"
                                : "text-slate-700"
                            }`}
                          >
                            <span>{LEVEL_LABELS[lvl] || lvl}</span>
                            {isSelected && (
                              <span className="size-1.5 rounded-full bg-[#900EB0]" />
                            )}
                          </DropdownMenuItem>
                        );
                      })}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                {/* Class */}
                <div className="space-y-1">
                  <label className="text-xs sm:text-[13px] font-normal text-slate-500 uppercase tracking-wider font-sans">
                    শ্রেণী
                  </label>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="w-full h-10 px-3 border border-black/[0.08] bg-white/[0.45] hover:bg-white/[0.65] hover:border-[#900EB0]/40 focus:outline-none transition-all rounded-xl text-xs font-normal text-slate-700 flex justify-between items-center shadow-sm backdrop-blur-sm cursor-pointer select-none">
                        <span>
                          {CLASSES_MAP.find((c) => c.value === qm.filterClass)
                            ?.label ||
                            qm.filterClass ||
                            "সকল শ্রেণী"}
                        </span>
                        <ChevronDown className="size-3.5 text-slate-400" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="bg-white/95 backdrop-blur-xl border border-black/[0.08] rounded-xl shadow-xl p-1.5 space-y-0.5 z-[100] w-[var(--radix-dropdown-menu-trigger-width)] max-h-56 overflow-y-auto">
                      <DropdownMenuItem
                        onSelect={() => {
                          qm.setFilterClass("");
                          qm.setFilterSubjectId("");
                          qm.setFilterChapter("");
                        }}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-normal transition flex items-center justify-between cursor-pointer focus:bg-[#900EB0]/8 focus:text-[#900EB0] hover:bg-slate-50 group ${
                          !qm.filterClass
                            ? "bg-[#900EB0]/8 text-[#900EB0]"
                            : "text-slate-700"
                        }`}
                      >
                        <span>সকল শ্রেণী</span>
                        {!qm.filterClass && (
                          <span className="size-1.5 rounded-full bg-[#900EB0]" />
                        )}
                      </DropdownMenuItem>
                      {filterActiveClasses.map((c) => {
                        const isSelected = qm.filterClass === c.value;
                        return (
                          <DropdownMenuItem
                            key={c.value}
                            onSelect={() => {
                              qm.setFilterClass(c.value);
                              qm.setFilterSubjectId("");
                              qm.setFilterChapter("");
                            }}
                            className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-normal transition flex items-center justify-between cursor-pointer focus:bg-[#900EB0]/8 focus:text-[#900EB0] hover:bg-slate-50 group ${
                              isSelected
                                ? "bg-[#900EB0]/8 text-[#900EB0]"
                                : "text-slate-700"
                            }`}
                          >
                            <span>{c.label}</span>
                            {isSelected && (
                              <span className="size-1.5 rounded-full bg-[#900EB0]" />
                            )}
                          </DropdownMenuItem>
                        );
                      })}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                {/* Subject */}
                <div className="space-y-1">
                  <label className="text-xs sm:text-[13px] font-normal text-slate-500 uppercase tracking-wider font-sans">
                    বিষয়
                  </label>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        disabled={qm.filterClass && filterSubjects.length === 0}
                        className="w-full h-10 px-3 border border-black/[0.08] bg-white/[0.45] hover:bg-white/[0.65] hover:border-[#900EB0]/40 focus:outline-none transition-all rounded-xl text-xs font-normal text-slate-700 flex justify-between items-center shadow-sm backdrop-blur-sm cursor-pointer select-none disabled:bg-slate-100/50 disabled:text-slate-400 disabled:cursor-not-allowed"
                      >
                        <span>
                          {filterSubjects.find(
                            (s) => s._id === qm.filterSubjectId,
                          )?.subjectName || "সকল বিষয়"}
                        </span>
                        <ChevronDown className="size-3.5 text-slate-400" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="bg-white/95 backdrop-blur-xl border border-black/[0.08] rounded-xl shadow-xl p-1.5 space-y-0.5 z-[100] w-[var(--radix-dropdown-menu-trigger-width)] max-h-56 overflow-y-auto">
                      <DropdownMenuItem
                        onSelect={() => {
                          qm.setFilterSubjectId("");
                          qm.setFilterChapter("");
                        }}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-normal transition flex items-center justify-between cursor-pointer focus:bg-[#900EB0]/8 focus:text-[#900EB0] hover:bg-slate-50 group ${
                          !qm.filterSubjectId
                            ? "bg-[#900EB0]/8 text-[#900EB0]"
                            : "text-slate-700"
                        }`}
                      >
                        <span>সকল বিষয়</span>
                        {!qm.filterSubjectId && (
                          <span className="size-1.5 rounded-full bg-[#900EB0]" />
                        )}
                      </DropdownMenuItem>
                      {filterSubjects.map((s) => {
                        const isSelected = qm.filterSubjectId === s._id;
                        return (
                          <DropdownMenuItem
                            key={s._id}
                            onSelect={() => {
                              qm.setFilterSubjectId(s._id);
                              qm.setFilterChapter("");
                            }}
                            className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-normal transition flex items-center justify-between cursor-pointer focus:bg-[#900EB0]/8 focus:text-[#900EB0] hover:bg-slate-50 group ${
                              isSelected
                                ? "bg-[#900EB0]/8 text-[#900EB0]"
                                : "text-slate-700"
                            }`}
                          >
                            <span>{s.subjectName}</span>
                            {isSelected && (
                              <span className="size-1.5 rounded-full bg-[#900EB0]" />
                            )}
                          </DropdownMenuItem>
                        );
                      })}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                {/* Chapter */}
                <div className="space-y-1">
                  <label className="text-xs sm:text-[13px] font-normal text-slate-500 uppercase tracking-wider font-sans">
                    অধ্যায়
                  </label>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        disabled={!qm.filterSubjectId}
                        className="w-full h-10 px-3 border border-black/[0.08] bg-white/[0.45] hover:bg-white/[0.65] hover:border-[#900EB0]/40 focus:outline-none transition-all rounded-xl text-xs font-normal text-slate-700 flex justify-between items-center shadow-sm backdrop-blur-sm cursor-pointer select-none disabled:bg-slate-100/50 disabled:text-slate-400 disabled:cursor-not-allowed"
                      >
                        <span>
                          {(() => {
                            const ch = filterChapters.find(
                              (c) =>
                                String(c.chapterNumber) ===
                                String(qm.filterChapter),
                            );
                            return ch
                              ? `অধ্যায় ${ch.chapterNumber}: ${ch.chapterName}`
                              : "সকল অধ্যায়";
                          })()}
                        </span>
                        <ChevronDown className="size-3.5 text-slate-400" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="bg-white/95 backdrop-blur-xl border border-black/[0.08] rounded-xl shadow-xl p-1.5 space-y-0.5 z-[100] w-[var(--radix-dropdown-menu-trigger-width)] max-h-56 overflow-y-auto">
                      <DropdownMenuItem
                        onSelect={() => qm.setFilterChapter("")}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-normal transition flex items-center justify-between cursor-pointer focus:bg-[#900EB0]/8 focus:text-[#900EB0] hover:bg-slate-50 group ${
                          !qm.filterChapter
                            ? "bg-[#900EB0]/8 text-[#900EB0]"
                            : "text-slate-700"
                        }`}
                      >
                        <span>সকল অধ্যায়</span>
                        {!qm.filterChapter && (
                          <span className="size-1.5 rounded-full bg-[#900EB0]" />
                        )}
                      </DropdownMenuItem>
                      {filterChapters.map((ch) => {
                        const isSelected =
                          String(qm.filterChapter) === String(ch.chapterNumber);
                        return (
                          <DropdownMenuItem
                            key={ch.chapterNumber}
                            onSelect={() =>
                              qm.setFilterChapter(ch.chapterNumber)
                            }
                            className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-normal transition flex items-center justify-between cursor-pointer focus:bg-[#900EB0]/8 focus:text-[#900EB0] hover:bg-slate-50 group ${
                              isSelected
                                ? "bg-[#900EB0]/8 text-[#900EB0]"
                                : "text-slate-700"
                            }`}
                          >
                            <span className="truncate">
                              অধ্যায় {ch.chapterNumber}: {ch.chapterName}
                            </span>
                            {isSelected && (
                              <span className="size-1.5 rounded-full bg-[#900EB0]" />
                            )}
                          </DropdownMenuItem>
                        );
                      })}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                {/* Category */}
                <div className="space-y-1">
                  <label className="text-xs sm:text-[13px] font-normal text-slate-500 uppercase tracking-wider font-sans">
                    প্রশ্ন ধরণ
                  </label>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        disabled={qm.filterClass && filterSubjects.length === 0}
                        className="w-full h-10 px-3 border border-black/[0.08] bg-white/[0.45] hover:bg-white/[0.65] hover:border-[#900EB0]/40 focus:outline-none transition-all rounded-xl text-xs font-normal text-slate-700 flex justify-between items-center shadow-sm backdrop-blur-sm cursor-pointer select-none disabled:bg-slate-100/50 disabled:text-slate-400 disabled:cursor-not-allowed"
                      >
                        <span>
                          {(() => {
                            const activeCats = getActiveCategories();
                            return (
                              activeCats.find(
                                (cat) => cat.value === qm.filterCategory,
                              )?.label || "সকল ধরণ"
                            );
                          })()}
                        </span>
                        <ChevronDown className="size-3.5 text-slate-400" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="bg-white/95 backdrop-blur-xl border border-black/[0.08] rounded-xl shadow-xl p-1.5 space-y-0.5 z-[100] w-[var(--radix-dropdown-menu-trigger-width)] max-h-56 overflow-y-auto">
                      <DropdownMenuItem
                        onSelect={() => qm.setFilterCategory("")}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-normal transition flex items-center justify-between cursor-pointer focus:bg-[#900EB0]/8 focus:text-[#900EB0] hover:bg-slate-50 group ${
                          !qm.filterCategory
                            ? "bg-[#900EB0]/8 text-[#900EB0]"
                            : "text-slate-700"
                        }`}
                      >
                        <span>সকল ধরণ</span>
                        {!qm.filterCategory && (
                          <span className="size-1.5 rounded-full bg-[#900EB0]" />
                        )}
                      </DropdownMenuItem>
                      {(() => {
                        const activeCats = getActiveCategories();
                        return activeCats.map((cat) => {
                          const isSelected = qm.filterCategory === cat.value;
                          return (
                            <DropdownMenuItem
                              key={cat.value}
                              onSelect={() => qm.setFilterCategory(cat.value)}
                              className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-normal transition flex items-center justify-between cursor-pointer focus:bg-[#900EB0]/8 focus:text-[#900EB0] hover:bg-slate-50 group ${
                                isSelected
                                  ? "bg-[#900EB0]/8 text-[#900EB0]"
                                  : "text-slate-700"
                              }`}
                            >
                              <span>{cat.label}</span>
                              {isSelected && (
                                <span className="size-1.5 rounded-full bg-[#900EB0]" />
                              )}
                            </DropdownMenuItem>
                          );
                        });
                      })()}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                {/* Difficulty */}
                <div className="space-y-1">
                  <label className="text-xs sm:text-[13px] font-normal text-slate-500 uppercase tracking-wider font-sans">
                    কাঠিন্য
                  </label>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="w-full h-10 px-3 border border-black/[0.08] bg-white/[0.45] hover:bg-white/[0.65] hover:border-[#900EB0]/40 focus:outline-none transition-all rounded-xl text-xs font-normal text-slate-700 flex justify-between items-center shadow-sm backdrop-blur-sm cursor-pointer select-none">
                        <span>
                          {qm.filterDifficulty
                            ? DIFFICULTY_MAP[qm.filterDifficulty]?.label ||
                              qm.filterDifficulty
                            : "সকল কাঠিন্য"}
                        </span>
                        <ChevronDown className="size-3.5 text-slate-400" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="bg-white/95 backdrop-blur-xl border border-black/[0.08] rounded-xl shadow-xl p-1.5 space-y-0.5 z-[100] w-[var(--radix-dropdown-menu-trigger-width)] max-h-56 overflow-y-auto">
                      <DropdownMenuItem
                        onSelect={() => qm.setFilterDifficulty("")}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-normal transition flex items-center justify-between cursor-pointer focus:bg-[#900EB0]/8 focus:text-[#900EB0] hover:bg-slate-50 group ${
                          !qm.filterDifficulty
                            ? "bg-[#900EB0]/8 text-[#900EB0]"
                            : "text-slate-700"
                        }`}
                      >
                        <span>সকল কাঠিন্য</span>
                        {!qm.filterDifficulty && (
                          <span className="size-1.5 rounded-full bg-[#900EB0]" />
                        )}
                      </DropdownMenuItem>
                      {Object.keys(DIFFICULTY_MAP).map((k) => {
                        const isSelected = qm.filterDifficulty === k;
                        return (
                          <DropdownMenuItem
                            key={k}
                            onSelect={() => qm.setFilterDifficulty(k)}
                            className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-normal transition flex items-center justify-between cursor-pointer focus:bg-[#900EB0]/8 focus:text-[#900EB0] hover:bg-slate-50 group ${
                              isSelected
                                ? "bg-[#900EB0]/8 text-[#900EB0]"
                                : "text-slate-700"
                            }`}
                          >
                            <span>{DIFFICULTY_MAP[k].label}</span>
                            {isSelected && (
                              <span className="size-1.5 rounded-full bg-[#900EB0]" />
                            )}
                          </DropdownMenuItem>
                        );
                      })}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                {/* Version */}
                <div className="space-y-1">
                  <label className="text-xs sm:text-[13px] font-normal text-slate-500 uppercase tracking-wider font-sans">
                    ভার্সন
                  </label>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="w-full h-10 px-3 border border-black/[0.08] bg-white/[0.45] hover:bg-white/[0.65] hover:border-[#900EB0]/40 focus:outline-none transition-all rounded-xl text-xs font-normal text-slate-700 flex justify-between items-center shadow-sm backdrop-blur-sm cursor-pointer select-none">
                        <span>
                          {qm.filterVersion === "Bangla"
                            ? "বাংলা"
                            : qm.filterVersion === "English"
                              ? "ইংরেজি"
                              : "সকল ভার্সন"}
                        </span>
                        <ChevronDown className="size-3.5 text-slate-400" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="bg-white/95 backdrop-blur-xl border border-black/[0.08] rounded-xl shadow-xl p-1.5 space-y-0.5 z-[100] w-[var(--radix-dropdown-menu-trigger-width)] max-h-56 overflow-y-auto">
                      <DropdownMenuItem
                        onSelect={() => qm.setFilterVersion("")}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-normal transition flex items-center justify-between cursor-pointer focus:bg-[#900EB0]/8 focus:text-[#900EB0] hover:bg-slate-50 group ${
                          !qm.filterVersion
                            ? "bg-[#900EB0]/8 text-[#900EB0]"
                            : "text-slate-700"
                        }`}
                      >
                        <span>সকল ভার্সন</span>
                        {!qm.filterVersion && (
                          <span className="size-1.5 rounded-full bg-[#900EB0]" />
                        )}
                      </DropdownMenuItem>
                      {[
                        { value: "Bangla", label: "বাংলা" },
                        { value: "English", label: "ইংরেজি" },
                      ].map((v) => {
                        const isSelected = qm.filterVersion === v.value;
                        return (
                          <DropdownMenuItem
                            key={v.value}
                            onSelect={() => qm.setFilterVersion(v.value)}
                            className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-normal transition flex items-center justify-between cursor-pointer focus:bg-[#900EB0]/8 focus:text-[#900EB0] hover:bg-slate-50 group ${
                              isSelected
                                ? "bg-[#900EB0]/8 text-[#900EB0]"
                                : "text-slate-700"
                            }`}
                          >
                            <span>{v.label}</span>
                            {isSelected && (
                              <span className="size-1.5 rounded-full bg-[#900EB0]" />
                            )}
                          </DropdownMenuItem>
                        );
                      })}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Main List Area */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="bg-glass p-6 rounded-2xl border border-black/[0.06] shadow-sm animate-pulse space-y-4"
            >
              <div className="flex justify-between items-center">
                <div className="flex gap-2">
                  <div className="h-6 w-20 bg-black/[0.04] rounded-lg" />
                  <div className="h-6 w-24 bg-black/[0.04] rounded-lg" />
                  <div className="h-6 w-16 bg-black/[0.04] rounded-lg" />
                </div>
                <div className="h-5 w-24 bg-black/[0.04] rounded-full" />
              </div>
              <div className="space-y-2">
                <div className="h-5 w-3/4 bg-black/[0.04] rounded-md" />
                <div className="h-4 w-1/2 bg-black/[0.04] rounded-md" />
              </div>
              <div className="flex gap-2 pt-2 border-t border-black/[0.04]">
                <div className="h-9 w-20 bg-black/[0.04] rounded-lg" />
                <div className="h-9 w-20 bg-black/[0.04] rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="bg-red-50/50 border border-red-100 rounded-2xl p-6 text-center text-red-700 space-y-2">
          <AlertCircle className="size-8 mx-auto text-red-500 animate-bounce" />
          <h3 className="font-bold text-lg">কোয়েরি রিকোয়েস্ট ব্যর্থ হয়েছে</h3>
          <p className="text-sm">
            প্রশ্নাবলী লোড করতে সমস্যা হচ্ছে। অনুগ্রহ করে একটু পরে আবার চেষ্টা
            করুন।
          </p>
          <Button
            onClick={() => refetch()}
            className="bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs h-9 px-4 mt-2"
          >
            পুনরায় চেষ্টা করুন
          </Button>
        </div>
      ) : questions.length === 0 ? (
        <div className="bg-glass border border-black/[0.06] rounded-2xl shadow-soft p-16 flex flex-col items-center text-center space-y-4">
          <div className="p-4 bg-[#900EB0]/10 text-[#900EB0] rounded-full">
            <FolderSearch className="size-10" />
          </div>
          <h3 className="text-xl font-bold text-slate-800">
            কোনো সংরক্ষিত প্রশ্ন পাওয়া যায়নি
          </h3>
          <p className="text-sm text-slate-500 max-w-md leading-relaxed">
            আপনার নির্বাচিত ফিল্টার বা ক্যাটাগরির অধীনে কোনো প্রশ্ন খুঁজে পাওয়া
            যায়নি। নতুন প্রশ্ন তৈরি করতে নিচের বাটনে ক্লিক করুন।
          </p>
          <Button
            onClick={() => navigate("/dashboard/add-question")}
            className="bg-[#900EB0] hover:bg-[#720A7B] text-white rounded-xl h-10 px-5 flex items-center gap-1.5 font-semibold shadow-md shadow-[#900EB0]/20 cursor-pointer accent-glow-purple"
          >
            <PlusCircle className="size-4" />
            প্রথম প্রশ্ন তৈরি করুন
          </Button>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between bg-white/[0.45] backdrop-blur-md px-3 sm:px-4 py-2 sm:py-2.5 rounded-2xl border border-black/[0.04] text-xs font-semibold text-slate-500 mb-4 gap-2">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              {deletableQuestions.length > 0 && (
                <button
                  type="button"
                  onClick={toggleSelectAll}
                  className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl border transition-all text-xs font-bold cursor-pointer select-none shrink-0 ${
                    isAllSelected
                      ? "bg-[#900EB0] text-white border-[#900EB0] shadow-sm shadow-[#900EB0]/20"
                      : isSomeSelected
                        ? "bg-[#900EB0]/10 text-[#900EB0] border-[#900EB0]/30"
                        : "bg-white/70 text-slate-600 border-black/[0.08] hover:bg-[#900EB0]/5 hover:border-[#900EB0]/20"
                  }`}
                  title={
                    isAllSelected
                      ? "সব নির্বাচন বাতিল করুন"
                      : "বর্তমান তালিকার সকল ডিলিটযোগ্য প্রশ্ন নির্বাচন করুন"
                  }
                >
                  <span
                    className={`size-3.5 sm:size-4 rounded border flex items-center justify-center shrink-0 ${
                      isAllSelected
                        ? "border-white bg-white/20"
                        : isSomeSelected
                          ? "border-[#900EB0] bg-[#900EB0]/20"
                          : "border-slate-300 bg-white"
                    }`}
                  >
                    {isAllSelected ? (
                      <Check className="size-2.5 sm:size-3 stroke-[3]" />
                    ) : isSomeSelected ? (
                      <span className="w-1.5 sm:w-2 h-0.5 bg-[#900EB0] rounded-full" />
                    ) : null}
                  </span>
                  <span className="text-[11px] sm:text-xs">
                    {isAllSelected ? "সব বাতিল" : "সব নির্বাচন করুন"}
                  </span>
                  <span className="text-[10px] opacity-80 font-sans">
                    ({deletableQuestions.length.toLocaleString("bn-BD")})
                  </span>
                </button>
              )}
              <span className="whitespace-nowrap text-slate-500 font-semibold text-xs truncate">
                মোট: {questions.length.toLocaleString("bn-BD")} টি
              </span>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ml-auto">
              <span className="text-slate-500 text-xs whitespace-nowrap">
                প্রদর্শন:
              </span>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="h-7 sm:h-8 px-2 sm:px-2.5 border border-black/[0.08] bg-white/[0.45] hover:bg-white/[0.65] hover:border-[#900EB0]/40 focus:outline-none transition-all rounded-xl text-xs font-bold text-slate-700 flex items-center gap-1 cursor-pointer select-none">
                    <span>{pageSize.toLocaleString("bn-BD")} টি</span>
                    <ChevronDown className="size-3 text-slate-400" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="bg-white/95 backdrop-blur-xl border border-black/[0.08] rounded-xl shadow-xl p-1 z-[100] w-24"
                >
                  {[10, 20, 50, 100].map((size) => (
                    <DropdownMenuItem
                      key={size}
                      onSelect={() => setPageSize(size)}
                      className={`text-center px-2 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer focus:bg-[#900EB0]/8 focus:text-[#900EB0] hover:bg-slate-50 ${
                        pageSize === size
                          ? "bg-[#900EB0]/8 text-[#900EB0]"
                          : "text-slate-700"
                      }`}
                    >
                      {size.toLocaleString("bn-BD")} টি
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
          <motion.div
            key="my-questions-list-container"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-4"
          >
            {groupedQuestionsList.map((item, index) => {
              if (item.isGroup) {
                const qMeta = item.meta;
                const classLabel =
                  CLASSES_MAP.find((c) => c.value === qMeta.className)?.label ||
                  qMeta.className;
                const isGrpFull = isGroupFullySelected(item.questions);
                const isGrpPart = isGroupPartiallySelected(item.questions);
                const deletableSubQuestions =
                  item.questions.filter(isQuestionDeletable);
                const canSelectGroup = deletableSubQuestions.length > 0;

                return (
                  <motion.div
                    key={item.passageGroupId}
                    variants={cardVariants}
                    className={`p-4 sm:p-6 rounded-2xl border-2 backdrop-blur-md shadow-soft hover:shadow-soft-hover transition-all duration-200 flex flex-col space-y-4 relative overflow-hidden ${
                      isGrpFull || isGrpPart
                        ? "ring-2 ring-[#900EB0]/25 border-[#900EB0]/50 bg-[#900EB0]/[0.03]"
                        : "border-[#900EB0]/20 bg-white/[0.60] hover:bg-white/[0.75]"
                    }`}
                  >
                    {/* Header Row */}
                    <div className="flex flex-wrap justify-between items-center gap-2 border-b border-black/[0.06] pb-3">
                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-[10px] sm:text-[11px] font-sans font-normal text-slate-500">
                        {canSelectGroup && (
                          <button
                            type="button"
                            onClick={() =>
                              toggleSelectQuestion(null, true, item.questions)
                            }
                            className={`size-6 rounded-lg border flex items-center justify-center transition-all cursor-pointer shrink-0 select-none ${
                              isGrpFull
                                ? "bg-[#900EB0] border-[#900EB0] text-white shadow-sm shadow-[#900EB0]/20"
                                : isGrpPart
                                  ? "bg-[#900EB0]/15 border-[#900EB0]/40 text-[#900EB0]"
                                  : "bg-white border-slate-300 hover:border-[#900EB0]/50"
                            }`}
                            title={
                              isGrpFull
                                ? "সম্পূর্ণ গুচ্ছ নির্বাচন বাতিল করুন"
                                : "সম্পূর্ণ উদ্দীপক গুচ্ছ নির্বাচন করুন"
                            }
                          >
                            {isGrpFull ? (
                              <Check className="size-3.5 stroke-[3]" />
                            ) : isGrpPart ? (
                              <span className="w-2.5 h-0.5 bg-[#900EB0] rounded-full" />
                            ) : null}
                          </button>
                        )}
                        <span className="bg-purple-50 text-[#720A7B] border border-purple-200/80 px-2.5 py-1 rounded-lg flex items-center gap-1.5 font-sans text-xs font-normal">
                          <BookOpenText className="size-3.5" />
                          {(() => {
                            const firstSerial =
                              item.questions[0]?._overallSerial;
                            const lastSerial =
                              item.questions[item.questions.length - 1]
                                ?._overallSerial;
                            const rangeStr =
                              firstSerial &&
                              lastSerial &&
                              firstSerial !== lastSerial
                                ? `প্রশ্ন ${firstSerial.toLocaleString("bn-BD")} - ${lastSerial.toLocaleString("bn-BD")}`
                                : firstSerial
                                  ? `প্রশ্ন ${firstSerial.toLocaleString("bn-BD")}`
                                  : "উদ্দীপকভিত্তিক প্রশ্নগুচ্ছ";
                            return `${rangeStr}: উদ্দীপকভিত্তিক প্রশ্নগুচ্ছ (${item.questions.length}টি প্রশ্ন)`;
                          })()}
                        </span>
                        <span className="bg-[#900EB0]/8 text-[#900EB0] border border-[#900EB0]/15 px-2 py-0.5 rounded">
                          {classLabel}
                        </span>
                        <span className="bg-violet-50 text-violet-700 border border-violet-100 px-2 py-0.5 rounded">
                          {qMeta.subjectId?.subjectName || "বিষয়"}
                        </span>
                        <span className="bg-amber-50 text-amber-700 border border-amber-100 px-2 py-0.5 rounded">
                          অধ্যায় {qMeta.chapterNumber}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            item.questions.forEach((q) =>
                              toggleIndividualAnswer(q._id),
                            );
                          }}
                          className="p-1.5 rounded-lg border transition cursor-pointer flex items-center justify-center shrink-0 bg-[#900EB0]/8 text-[#900EB0] border-[#900EB0]/20 hover:bg-[#900EB0]/15 text-xs font-semibold px-2.5 gap-1 font-sans"
                        >
                          <Eye className="size-3.5" />
                          সবগুলোর উত্তর দেখান
                        </button>
                      </div>
                    </div>

                    {/* Passage Box */}
                    {item.passageStem && (
                      <div className="p-4 bg-[#900EB0]/5 border border-[#900EB0]/15 rounded-xl text-slate-800 font-serif text-[14px] leading-relaxed shadow-inner">
                        <RichTextRender
                          content={item.passageStem}
                          inline={false}
                        />
                      </div>
                    )}

                    {/* Sub Questions List */}
                    <div className="space-y-4 pt-2 border-t border-dashed border-[#900EB0]/15">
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
                          color: "bg-slate-50 border-slate-100 text-slate-600",
                        };
                        const isSubSelected = isQuestionSelected(q._id);
                        const isSubDeletable = isQuestionDeletable(q);

                        return (
                          <div
                            key={q._id}
                            className={`p-4 rounded-xl border space-y-3 relative group/sub shadow-2xs transition-all ${
                              isSubSelected
                                ? "bg-[#900EB0]/[0.06] border-[#900EB0]/40 ring-1 ring-[#900EB0]/20"
                                : "bg-white/70 border-slate-200/60"
                            }`}
                          >
                            {/* Sub Question Row Header */}
                            <div className="flex flex-wrap justify-between items-center gap-2">
                              <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                                {isSubDeletable && (
                                  <button
                                    type="button"
                                    onClick={() => toggleSelectQuestion(q._id)}
                                    className={`size-4.5 rounded border flex items-center justify-center transition-all cursor-pointer shrink-0 select-none ${
                                      isSubSelected
                                        ? "bg-[#900EB0] border-[#900EB0] text-white shadow-xs"
                                        : "bg-white border-slate-300 hover:border-[#900EB0]/50"
                                    }`}
                                    title={
                                      isSubSelected
                                        ? "সিলেকশন বাতিল করুন"
                                        : "প্রশ্নটি নির্বাচন করুন"
                                    }
                                  >
                                    {isSubSelected && (
                                      <Check className="size-3 stroke-[3]" />
                                    )}
                                  </button>
                                )}
                                <span className="text-[#900EB0] font-sans">
                                  প্রশ্ন{" "}
                                  {(qSubIndex + 1).toLocaleString("bn-BD")}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded border text-[10px] ${q.status === "Approved" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : q.status === "Pending" ? "bg-amber-50 text-amber-700 border-amber-200" : "bg-rose-50 text-rose-700 border-rose-200"}`}
                                >
                                  {q.status === "Approved"
                                    ? "অনুমোদিত"
                                    : q.status === "Pending"
                                      ? "অপেক্ষমান"
                                      : "বাতিলকৃত"}
                                </span>
                                <span className="bg-[#900EB0]/8 text-[#900EB0] border border-[#900EB0]/15 px-2 py-0.5 rounded text-[10px]">
                                  {subCatLabel}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded border text-[10px] ${subDiffConfig.color}`}
                                >
                                  {subDiffConfig.label}
                                </span>
                              </div>

                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => toggleIndividualAnswer(q._id)}
                                  className={`p-1.5 rounded-lg border transition cursor-pointer flex items-center justify-center shrink-0 ${isAnswerVisible ? "bg-[#900EB0]/8 text-[#900EB0] border-[#900EB0]/20" : "bg-slate-50 text-slate-400 hover:text-slate-600 border-slate-200"}`}
                                  title={
                                    isAnswerVisible
                                      ? "উত্তর লুকান"
                                      : "উত্তর দেখান"
                                  }
                                >
                                  {isAnswerVisible ? (
                                    <EyeOff className="size-3.5" />
                                  ) : (
                                    <Eye className="size-3.5" />
                                  )}
                                </button>
                                {q.status !== "Approved" &&
                                  qMeta.status !== "Approved" && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setDeleteConfirmId({
                                          id: q._id,
                                          deleteAllGroup: false,
                                          isGroup: false,
                                        })
                                      }
                                      className="p-1.5 rounded-lg border border-rose-200 bg-rose-50/50 hover:bg-rose-100 text-rose-600 transition cursor-pointer"
                                      title="এই নির্দিষ্ট প্রশ্নটি মুছে ফেলুন"
                                    >
                                      <Trash2 className="size-3.5" />
                                    </button>
                                  )}
                              </div>
                            </div>

                            {/* Question Content */}
                            <div className="text-[15px]">
                              <div className="flex gap-2">
                                <span className="font-bold shrink-0">
                                  {q._overallSerial
                                    ? `${q._overallSerial.toLocaleString("bn-BD")}.`
                                    : `${(qSubIndex + 1).toLocaleString("bn-BD")}.`}
                                </span>
                                <div className="flex-1">
                                  <div className="flex items-start justify-between gap-2">
                                    <RichTextRender
                                      content={q.mcqData?.questionText || ""}
                                      className="flex-1"
                                    />
                                    {/<img[^>]*>/i.test(
                                      q.mcqData?.questionText,
                                    ) && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleOpenImageUpdateModal({
                                            question: q,
                                            field: "mcqQuestionText",
                                            currentHtml:
                                              q.mcqData?.questionText,
                                            label: `প্রশ্ন #${q._overallSerial || qSubIndex + 1} এর প্রশ্নের ছবি পরিবর্তন`,
                                          })
                                        }
                                        className="px-2 py-0.5 bg-purple-50 hover:bg-purple-600 text-purple-700 hover:text-white border border-purple-200 hover:border-purple-600 rounded-md text-[11px] font-semibold transition flex items-center gap-1 shadow-2xs cursor-pointer shrink-0"
                                        title="প্রশ্নের মূল ছবি পরিবর্তন করুন"
                                      >
                                        <RefreshCw className="size-3" />
                                        <span>ছবি পরিবর্তন</span>
                                      </button>
                                    )}
                                  </div>
                                  {q.mcqData?.mcqType ===
                                    "MultipleCompletion" &&
                                    q.mcqData?.statements && (
                                      <div className="space-y-1 pl-6 mt-2 font-normal text-[15px] text-slate-700">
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
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pl-6 mt-3 text-[15px]">
                                {q.mcqData?.options?.map((opt, idx) => {
                                  const isCorrect =
                                    isAnswerVisible &&
                                    q.mcqData.correctAnswer === idx;
                                  const optHasImage = /<img[^>]*>/i.test(opt);
                                  const optLetter =
                                    ["ক", "খ", "গ", "ঘ"][idx] || idx + 1;
                                  return (
                                    <div
                                      key={idx}
                                      className={`min-h-[46px] sm:min-h-[50px] h-auto flex items-center justify-between gap-2 px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-xl border transition-all duration-300 ${isCorrect ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-700 shadow-sm" : "bg-white border-black/[0.04] text-slate-600"}`}
                                    >
                                      <div className="flex items-center gap-2.5 min-w-0 flex-1 overflow-visible">
                                        <span
                                          className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold transition-all shrink-0 ${isCorrect ? "bg-emerald-500 text-white" : "bg-black/[0.04] text-slate-500"}`}
                                        >
                                          {optLetter}
                                        </span>
                                        <div className="min-w-0 flex-1 overflow-visible mcq-option-render">
                                          <RichTextRender
                                            content={opt}
                                            inline
                                            className={`inline-block leading-relaxed overflow-visible ${isCorrect ? "text-emerald-800" : "font-normal"}`}
                                          />
                                        </div>
                                      </div>
                                      <div className="flex items-center gap-2 shrink-0">
                                        {optHasImage && (
                                          <button
                                            type="button"
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              handleOpenImageUpdateModal({
                                                question: q,
                                                field: "mcqOption",
                                                optIndex: idx,
                                                currentHtml: opt,
                                                label: `প্রশ্ন #${q._overallSerial || qSubIndex + 1} এর অপশন '${optLetter}'-এর ছবি পরিবর্তন`,
                                              });
                                            }}
                                            className="px-2.5 py-1 bg-purple-50 hover:bg-purple-600 text-purple-700 hover:text-white border border-purple-200 hover:border-purple-600 rounded-lg text-xs font-semibold transition flex items-center gap-1 shadow-2xs cursor-pointer"
                                            title="এই অপশনের ছবি পরিবর্তন করুন"
                                          >
                                            <RefreshCw className="size-3" />
                                            <span>পরিবর্তন</span>
                                          </button>
                                        )}
                                        {isCorrect && (
                                          <Check className="size-4 text-emerald-600 shrink-0" />
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>

                              {isAnswerVisible && q.mcqData?.explanation && (
                                <div className="mt-3 p-3 bg-[#900EB0]/5 border border-[#900EB0]/10 rounded-xl flex items-start gap-1.5 text-[15px] text-slate-700 leading-relaxed">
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
                          </div>
                        );
                      })}
                    </div>

                    {/* Footer Metadata & Action Buttons */}
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-t border-black/[0.05] pt-2.5 sm:pt-3 text-[10px] sm:text-[11px] font-sans text-slate-500">
                      <div className="flex flex-wrap items-center gap-2 sm:gap-4 font-medium">
                        <div className="flex items-center gap-1">
                          <CalendarDays className="size-3 sm:size-3.5 text-slate-400 shrink-0" />
                          <span>
                            সংরক্ষণকাল: {formatBengaliDateTime(qMeta.createdAt)}
                          </span>
                        </div>
                        {qMeta.status === "Rejected" &&
                          qMeta.rejectedBy?.fullName && (
                            <div className="flex items-center gap-1 text-rose-600 bg-rose-500/5 px-1.5 py-0.5 rounded border border-rose-500/10">
                              <XCircle className="size-3 text-rose-600 shrink-0" />
                              <span>
                                বাতিলকারী: {qMeta.rejectedBy.fullName}
                              </span>
                            </div>
                          )}
                      </div>

                      <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap sm:flex-nowrap justify-end w-full sm:w-auto">
                        {qMeta.status !== "Approved" && (
                          <>
                            {qMeta.status === "Rejected" && (
                              <Button
                                type="button"
                                variant="outline"
                                onClick={() => {
                                  setReviewRequestId(qMeta._id);
                                  setReviewComment("");
                                }}
                                className="border-[#900EB0]/20 text-[#900EB0] hover:bg-[#900EB0]/10 hover:border-[#900EB0]/30 rounded-xl h-7 sm:h-8 px-2 sm:px-3 text-[11px] sm:text-xs flex items-center gap-1 font-bold cursor-pointer bg-[#900EB0]/5 shrink-0"
                              >
                                <SendHorizontal className="size-3" />
                                রিভিউ রিকোয়েস্ট
                              </Button>
                            )}
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => handleEdit(item)}
                              className="border-black/[0.08] text-slate-600 hover:text-[#900EB0] hover:bg-[#900EB0]/8 hover:border-[#900EB0]/20 rounded-xl h-7 sm:h-8 px-2 sm:px-3 text-[11px] sm:text-xs flex items-center gap-1 font-bold cursor-pointer shrink-0"
                            >
                              <Pencil className="size-3" />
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
                              className="border-black/[0.08] text-slate-600 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200 rounded-xl h-7 sm:h-8 px-2 sm:px-3 text-[11px] sm:text-xs flex items-center gap-1 font-bold cursor-pointer shrink-0"
                            >
                              <Trash2 className="size-3" />
                              মুছে ফেলুন
                            </Button>
                          </>
                        )}
                        {qMeta.status === "Approved" &&
                          qMeta.approvedBy?.fullName && (
                            <div className="flex items-center gap-1 text-emerald-600 bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/10 font-bold">
                              <CheckCircle2 className="size-3.5 text-emerald-600" />
                              <span>
                                অনুমোদনকারী: {qMeta.approvedBy.fullName}
                              </span>
                            </div>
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
              const diffConfig = DIFFICULTY_MAP[q.difficulty] || {
                label: q.difficulty,
                color: "bg-slate-50 border-slate-100 text-slate-600",
              };
              const catLabel =
                getCategoryDisplayName(
                  q.category,
                  q.subjectId?.subjectName || q.subjectName,
                ) || q.category;
              const isAnswerVisible = showAnswers || !!expandedAnswerIds[q._id];
              const isSelected = isQuestionSelected(q._id);
              const isDeletable = isQuestionDeletable(q);

              return (
                <motion.div
                  key={q._id}
                  variants={cardVariants}
                  className={`p-3.5 sm:p-6 rounded-2xl border backdrop-blur-md hover:shadow-md transition-all duration-200 flex flex-col space-y-3 sm:space-y-4 relative ${
                    isSelected
                      ? "ring-2 ring-[#900EB0]/25 border-[#900EB0]/40 bg-[#900EB0]/[0.02]"
                      : "bg-white/[0.45] hover:bg-white/[0.60] border-black/[0.04]"
                  }`}
                >
                  {/* Badge Header Row */}
                  <div className="flex items-center justify-between gap-1 sm:gap-2 flex-nowrap w-full">
                    {/* Left Badges Group */}
                    <div className="flex items-center gap-1 sm:gap-1.5 text-[9px] sm:text-[11px] font-sans font-bold text-slate-500 shrink-0">
                      {isDeletable && (
                        <button
                          type="button"
                          onClick={() => toggleSelectQuestion(q._id)}
                          className={`size-4 sm:size-5 rounded sm:rounded-md border flex items-center justify-center transition-all cursor-pointer shrink-0 select-none ${
                            isSelected
                              ? "bg-[#900EB0] border-[#900EB0] text-white shadow-sm shadow-[#900EB0]/20"
                              : "bg-white/80 border-slate-300 hover:border-[#900EB0]/50"
                          }`}
                          title={
                            isSelected
                              ? "সিলেকশন বাতিল করুন"
                              : "প্রশ্নটি নির্বাচন করুন"
                          }
                        >
                          {isSelected && (
                            <Check className="size-2.5 sm:size-3.5 stroke-[3]" />
                          )}
                        </button>
                      )}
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
                      {/* Metadata Info (i) Button */}
                      <QuestionMetadataTooltip
                        question={q}
                        classLabel={classLabel}
                      />
                    </div>

                    {/* Right Badges Group */}
                    <div className="flex items-center gap-1 sm:gap-1.5 text-[9px] sm:text-[11px] font-sans font-bold text-slate-500 shrink-0 whitespace-nowrap">
                      {/* Status Badge */}
                      <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
                        <span
                          className={`px-1.5 sm:px-2 py-0.5 rounded border flex items-center gap-0.5 sm:gap-1 text-[9px] sm:text-[10px] shrink-0 ${
                            q.status === "Approved"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                              : q.status === "Pending"
                                ? "bg-amber-50 text-amber-700 border-amber-100"
                                : "bg-rose-50 text-rose-700 border-rose-100"
                          }`}
                        >
                          {q.status === "Pending" && (
                            <LoaderCircle className="size-2.5 sm:size-3 animate-spin text-amber-600" />
                          )}
                          {q.status === "Approved"
                            ? "অনুমোদিত"
                            : q.status === "Pending"
                              ? "অপেক্ষমান"
                              : "বাতিলকৃত"}
                        </span>
                        {q.status === "Rejected" &&
                          (q.rejectionReason ||
                            (q.rejectionHistory &&
                              q.rejectionHistory.length > 0)) && (
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedRejectionReason(
                                  q.rejectionReason ||
                                    q.rejectionHistory[
                                      q.rejectionHistory.length - 1
                                    ]?.reason,
                                )
                              }
                              className="p-0.5 sm:p-1 rounded-md sm:rounded-lg hover:bg-rose-100 text-rose-600 border border-rose-200 transition cursor-pointer flex items-center justify-center shrink-0"
                              title="বাতিলকরণের কারণ দেখুন"
                            >
                              <MessageSquareWarning className="size-3 sm:size-3.5" />
                            </button>
                          )}
                      </div>
                      <span className="bg-[#900EB0]/8 text-[#900EB0] border border-[#900EB0]/15 px-1.5 sm:px-2 py-0.5 rounded text-[9px] sm:text-[10px] shrink-0">
                        {catLabel}
                      </span>
                      <span
                        className={`px-1.5 sm:px-2 py-0.5 rounded border text-[9px] sm:text-[10px] shrink-0 ${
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
                            ? "bg-[#900EB0]/8 text-[#900EB0] border-[#900EB0]/20"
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
                  <div className="text-slate-800 leading-relaxed flex-1 pt-1">
                    {/* MCQ */}
                    {q.category === "MCQ" && q.mcqData && (
                      <div className="space-y-4">
                        {q.mcqData.mcqType === "Contextual" &&
                          q.mcqData.stem && (
                            <div className="p-4 bg-black/[0.02] border-l-4 border-l-[#900EB0]/60 border-y border-r border-black/[0.05] rounded-r-xl rounded-l-none text-sm leading-relaxed text-slate-700 backdrop-blur-sm">
                              <div className="flex items-center justify-between gap-2 mb-1">
                                <strong>উদ্দীপক:</strong>
                                {/<img[^>]*>/i.test(q.mcqData.stem) && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleOpenImageUpdateModal({
                                        question: q,
                                        field: "mcqStem",
                                        currentHtml: q.mcqData.stem,
                                        label: `প্রশ্ন #${q._overallSerial || index + 1} এর উদ্দীপকের ছবি পরিবর্তন`,
                                      })
                                    }
                                    className="px-2 py-0.5 bg-purple-50 hover:bg-purple-600 text-purple-700 hover:text-white border border-purple-200 hover:border-purple-600 rounded-md text-[11px] font-semibold transition flex items-center gap-1 shadow-2xs cursor-pointer"
                                    title="উদ্দীপকের ছবি পরিবর্তন করুন"
                                  >
                                    <RefreshCw className="size-3" />
                                    <span>ছবি পরিবর্তন</span>
                                  </button>
                                )}
                              </div>
                              <RichTextRender
                                content={q.mcqData.stem}
                                className="mt-1"
                              />
                            </div>
                          )}

                        <div className="text-[15px] flex justify-between items-start gap-4">
                          <div className="flex gap-2">
                            <span className="font-bold shrink-0">
                              {q._overallSerial
                                ? `${q._overallSerial.toLocaleString("bn-BD")}.`
                                : `${(index + 1).toLocaleString("bn-BD")}.`}
                            </span>
                            <div className="flex-1">
                              <div className="flex items-start justify-between gap-2">
                                <RichTextRender
                                  content={q.mcqData.questionText}
                                  className="flex-1"
                                />
                                {/<img[^>]*>/i.test(q.mcqData.questionText) && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleOpenImageUpdateModal({
                                        question: q,
                                        field: "mcqQuestionText",
                                        currentHtml: q.mcqData.questionText,
                                        label: `প্রশ্ন #${q._overallSerial || index + 1} এর প্রশ্নের ছবি পরিবর্তন`,
                                      })
                                    }
                                    className="px-2 py-0.5 bg-purple-50 hover:bg-purple-600 text-purple-700 hover:text-white border border-purple-200 hover:border-purple-600 rounded-md text-[11px] font-semibold transition flex items-center gap-1 shadow-2xs cursor-pointer shrink-0"
                                    title="প্রশ্নের মূল ছবি পরিবর্তন করুন"
                                  >
                                    <RefreshCw className="size-3" />
                                    <span>ছবি পরিবর্তন</span>
                                  </button>
                                )}
                              </div>
                              {q.mcqData.mcqType === "MultipleCompletion" &&
                                q.mcqData.statements && (
                                  <div className="space-y-1 pl-6 mt-2 font-normal text-[15px] text-slate-700">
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
                          <span className="text-slate-505 text-xs font-bold">
                            {(q.mcqData?.marks || 1).toLocaleString("bn-BD")}
                          </span>
                        </div>

                        {/* Options Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pl-6 text-[15px]">
                          {q.mcqData.options &&
                            q.mcqData.options.map((opt, idx) => {
                              const isCorrect =
                                isAnswerVisible &&
                                q.mcqData.correctAnswer === idx;
                              const optHasImage = /<img[^>]*>/i.test(opt);
                              const optLetter =
                                ["ক", "খ", "গ", "ঘ"][idx] || idx + 1;
                              return (
                                <div
                                  key={idx}
                                  className={`min-h-[46px] sm:min-h-[50px] h-auto flex items-center justify-between gap-2 px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-xl border transition-all duration-300 ${
                                    isCorrect
                                      ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-700 shadow-sm"
                                      : "bg-white/[0.3] hover:bg-white/[0.6] border-black/[0.03] hover:border-black/[0.08] text-slate-600"
                                  }`}
                                >
                                  <div className="flex items-center gap-2.5 min-w-0 flex-1 overflow-visible">
                                    <span
                                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold transition-all shrink-0 ${
                                        isCorrect
                                          ? "bg-emerald-500 text-white"
                                          : "bg-black/[0.04] text-slate-500"
                                      }`}
                                    >
                                      {optLetter}
                                    </span>
                                    <div className="min-w-0 flex-1 overflow-visible mcq-option-render">
                                      <RichTextRender
                                        content={opt}
                                        inline
                                        className={`inline-block leading-relaxed overflow-visible ${isCorrect ? " text-emerald-800" : "font-normal"}`}
                                      />
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-2 shrink-0">
                                    {optHasImage && (
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleOpenImageUpdateModal({
                                            question: q,
                                            field: "mcqOption",
                                            optIndex: idx,
                                            currentHtml: opt,
                                            label: `প্রশ্ন #${q._overallSerial || index + 1} এর অপশন '${optLetter}'-এর ছবি পরিবর্তন`,
                                          });
                                        }}
                                        className="px-2.5 py-1 bg-purple-50 hover:bg-purple-600 text-purple-700 hover:text-white border border-purple-200 hover:border-purple-600 rounded-lg text-xs font-semibold transition flex items-center gap-1 shadow-2xs cursor-pointer"
                                        title="এই অপশনের ছবি পরিবর্তন করুন"
                                      >
                                        <RefreshCw className="size-3" />
                                        <span>পরিবর্তন</span>
                                      </button>
                                    )}
                                    {isCorrect && (
                                      <Check className="size-4 text-emerald-600 shrink-0" />
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                        </div>

                        {isAnswerVisible && q.mcqData.explanation && (
                          <div className="mt-3 p-3 bg-[#900EB0]/5 border border-[#900EB0]/10 rounded-xl flex items-start gap-1.5 text-[15px] text-slate-700 leading-relaxed">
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
                            {q._overallSerial
                              ? `${q._overallSerial.toLocaleString("bn-BD")}.`
                              : `${(index + 1).toLocaleString("bn-BD")}.`}
                          </span>
                          <div className="flex-1 space-y-4">
                            {q.creativeData.stem && (
                              <div className="pt-1 bg-slate-50/60 rounded-xl leading-relaxed text-slate-700">
                                <div className="flex items-center justify-between gap-2 mb-1.5">
                                  <strong className="text-sm font-semibold text-slate-800">
                                    উদ্দীপক:
                                  </strong>
                                  {/<img[^>]*>/i.test(q.creativeData.stem) && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleOpenImageUpdateModal({
                                          question: q,
                                          field: "creativeStem",
                                          currentHtml: q.creativeData.stem,
                                          label: `প্রশ্ন #${q._overallSerial || index + 1} এর সৃজনশীল উদ্দীপকের ছবি পরিবর্তন`,
                                        })
                                      }
                                      className="px-2 py-0.5 bg-purple-50 hover:bg-purple-600 text-purple-700 hover:text-white border border-purple-200 hover:border-purple-600 rounded-md text-[11px] font-semibold transition flex items-center gap-1 shadow-2xs cursor-pointer"
                                      title="উদ্দীপকের ছবি পরিবর্তন করুন"
                                    >
                                      <RefreshCw className="size-3" />
                                      <span>ছবি পরিবর্তন</span>
                                    </button>
                                  )}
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
                                            q.creativeData.subQuestions.cognitiveA
                                              .answer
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
                                            q.creativeData.subQuestions.cognitiveB
                                              .answer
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
                                            q.creativeData.subQuestions.cognitiveC
                                              .answer
                                          }
                                          inline={true}
                                        />
                                      </div>
                                    </div>
                                  )}
                              </div>
                              <div className="flex flex-col gap-2">
                                <div className="flex justify-between items-center ">
                                  <span className="w-6">ঘ.</span>
                                  <RichTextRender
                                    content={
                                      q.creativeData.subQuestions?.cognitiveD
                                        ?.text
                                    }
                                    className="flex-1 inline-block text-sm"
                                  />
                                  <span className="text-slate-555 text-[15px] font-bold">
                                    {(
                                      q.creativeData.subQuestions?.cognitiveD
                                        ?.marks || 4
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
                                            q.creativeData.subQuestions.cognitiveD
                                              .answer
                                          }
                                          inline={true}
                                        />
                                      </div>
                                    </div>
                                  )}
                              </div>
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
                              {q._overallSerial
                                ? `${q._overallSerial.toLocaleString("bn-BD")}.`
                                : `${(index + 1).toLocaleString("bn-BD")}.`}
                            </span>

                            <div className="flex-1 space-y-3">
                              {hasSubQuestions ? (
                                <div className="space-y-3">
                                  {/* 1. Instruction at top with marks */}
                                  {parsed.instruction && (
                                    <div className="flex justify-between items-start gap-4">
                                      <div className="font-medium text-[15px] text-slate-800 leading-relaxed">
                                        <RichTextRender
                                          content={parsed.instruction}
                                        />
                                      </div>
                                      <span className="text-slate-505 text-[15px] font-bold shrink-0">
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
                                    q.generalData.suggestedAnswer && (() => {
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
                                              <span className="font-bold text-slate-800 mr-1.5">
                                                {q.category === "Summary"
                                                  ? "সারাংশ: "
                                                  : q.category === "Substance"
                                                    ? "সারমর্ম: "
                                                    : "উত্তর: "}
                                              </span>
                                            )
                                          )}
                                          <RichTextRender
                                            content={q.generalData.suggestedAnswer}
                                            className={
                                              isBlockFormatted
                                                ? "block"
                                                : "inline-block"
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
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-t border-black/[0.05] pt-2.5 sm:pt-3 text-[10px] sm:text-[11px] font-sans text-slate-500">
                    <div className="flex flex-wrap items-center gap-2 sm:gap-4 font-medium">
                      <div className="flex items-center gap-1">
                        <CalendarDays className="size-3 sm:size-3.5 text-slate-400 shrink-0" />
                        <span>
                          সংরক্ষণকাল: {formatBengaliDateTime(q.createdAt)}
                        </span>
                      </div>
                      {q.status === "Rejected" && q.rejectedBy?.fullName && (
                        <div className="flex items-center gap-1 text-rose-600 bg-rose-500/5 px-1.5 py-0.5 rounded border border-rose-500/10">
                          <XCircle className="size-3 text-rose-600 shrink-0" />
                          <span>বাতিলকারী: {q.rejectedBy.fullName}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap sm:flex-nowrap justify-end w-full sm:w-auto">
                      {q.status !== "Approved" && (
                        <>
                          {q.status === "Rejected" && (
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => {
                                setReviewRequestId(q._id);
                                setReviewComment("");
                              }}
                              className="border-[#900EB0]/20 text-[#900EB0] hover:bg-[#900EB0]/10 hover:border-[#900EB0]/30 rounded-xl h-7 sm:h-8 px-2 sm:px-3 text-[11px] sm:text-xs flex items-center gap-1 font-bold cursor-pointer bg-[#900EB0]/5 shrink-0"
                            >
                              <SendHorizontal className="size-3" />
                              রিভিউ রিকোয়েস্ট
                            </Button>
                          )}
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => handleEdit(q)}
                            className="border-black/[0.08] text-slate-600 hover:text-[#900EB0] hover:bg-[#900EB0]/8 hover:border-[#900EB0]/20 rounded-xl h-7 sm:h-8 px-2 sm:px-3 text-[11px] sm:text-xs flex items-center gap-1 font-bold cursor-pointer shrink-0"
                          >
                            <Pen className="size-3" />
                            সম্পাদন
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setDeleteConfirmId(q._id)}
                            className="border-black/[0.08] text-slate-600 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200 rounded-xl h-7 sm:h-8 px-2 sm:px-3 text-[11px] sm:text-xs flex items-center gap-1 font-bold cursor-pointer shrink-0"
                          >
                            <Trash2 className="size-3" />
                            মুছে ফেলুন
                          </Button>
                        </>
                      )}
                      {q.status === "Approved" && q.approvedBy?.fullName && (
                        <div className="flex items-center gap-1 text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 font-bold">
                          <Check className="size-3.5 text-emerald-600" />
                          <span>অনুমোদনকারী: {q.approvedBy.fullName}</span>
                        </div>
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
        </>
      )}

      {/* Floating Bulk Action Bar */}
      <AnimatePresence>
        {selectedQuestionIds.length > 0 && (
          <motion.div
            initial={{ y: 80, opacity: 0, scale: 0.95 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 80, opacity: 0, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 350, damping: 28 }}
            className="fixed bottom-3 sm:bottom-6 left-0 right-0 mx-auto z-50 bg-white/95 backdrop-blur-xl border border-[#900EB0]/25 shadow-[0_10px_35px_-5px_rgba(144,14,176,0.25)] rounded-2xl p-2.5 sm:px-5 sm:py-3 flex items-center justify-between gap-2 sm:gap-4 w-[calc(100%-1.5rem)] sm:w-fit sm:max-w-lg"
          >
            <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
              <div className="size-7 sm:size-8 rounded-xl bg-[#900EB0]/10 text-[#900EB0] flex items-center justify-center font-normal shrink-0">
                <CheckSquare className="size-3.5 sm:size-4" />
              </div>
              <div className="min-w-0">
                <span className="text-xs sm:text-sm font-normal text-slate-800 block truncate">
                  {selectedQuestionIds.length.toLocaleString("bn-BD")} টি প্রশ্ন
                  নির্বাচিত
                </span>
                <span className="text-[10px] sm:text-xs text-slate-400 font-normal hidden sm:block truncate">
                  বাল্ক অ্যাকশন সক্রিয় রয়েছে
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <Button
                type="button"
                variant="ghost"
                onClick={clearSelection}
                className="h-7 sm:h-8 px-2 sm:px-2.5 rounded-xl text-[11px] sm:text-xs font-normal text-slate-500 hover:text-slate-700 hover:bg-slate-100/80 transition-all cursor-pointer"
              >
                <X className="size-3 sm:size-3.5 mr-0.5 sm:mr-1" />
                বাতিল
              </Button>

              <Button
                type="button"
                onClick={() => setBulkDeleteConfirmOpen(true)}
                className="h-7 sm:h-8 px-2.5 sm:px-3.5 rounded-xl text-[11px] sm:text-xs font-normal bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-600/20 transition-all cursor-pointer flex items-center gap-1 sm:gap-1.5 shrink-0"
              >
                <Trash2 className="size-3 sm:size-3.5" />
                <span>মুছে ফেলুন</span>
                <span className="opacity-90 font-sans">
                  ({selectedQuestionIds.length.toLocaleString("bn-BD")})
                </span>
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bulk Delete Confirmation Dialog */}
      <Dialog
        open={bulkDeleteConfirmOpen}
        onOpenChange={(open) => !open && setBulkDeleteConfirmOpen(false)}
      >
        <DialogContent className="max-w-md w-[calc(100%-2rem)] sm:w-full border border-slate-200/50 bg-glass-elevated backdrop-blur-xl rounded-2xl shadow-xl font-sans p-4 sm:p-6">
          <DialogHeader className="space-y-1.5 text-left mb-2 sm:mb-4">
            <DialogTitle className="flex items-center gap-1.5 sm:gap-2 text-red-600 font-bold text-sm sm:text-base">
              <AlertCircle className="size-4 sm:size-5 shrink-0 animate-pulse" />
              <span>নির্বাচিত প্রশ্নসমূহ কি মুছে ফেলতে চান?</span>
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal pt-1">
              আপনি মোট{" "}
              <span className="text-red-600 font-bold">
                {selectedQuestionIds.length.toLocaleString("bn-BD")}
              </span>{" "}
              টি প্রশ্ন মুছে ফেলতে যাচ্ছেন। মুছে ফেলার পর এগুলো স্থায়ীভাবে
              হারিয়ে যাবে এবং পরবর্তীতে আর উদ্ধার করা সম্ভব হবে না। আপনি কি
              নিশ্চিতভাবে এগুলো মুছে ফেলতে চান?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 pt-3 border-t border-slate-100/60 flex flex-row items-center justify-between gap-2.5 sm:gap-3 w-full space-x-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => setBulkDeleteConfirmOpen(false)}
              className="flex-1 sm:flex-initial h-8 sm:h-9 px-3 sm:px-4 border-black/[0.08] text-slate-600 hover:bg-black/[0.02] rounded-xl text-xs sm:text-sm font-semibold cursor-pointer"
            >
              বাতিল করুন
            </Button>
            <Button
              type="button"
              onClick={handleBulkDeleteConfirm}
              className="flex-1 sm:flex-initial h-8 sm:h-9 px-3 sm:px-4 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs sm:text-sm font-semibold cursor-pointer flex items-center justify-center gap-1.5 shadow-sm shadow-red-500/10"
              disabled={bulkDeleteMutation.isPending}
            >
              {bulkDeleteMutation.isPending ? (
                <>
                  <Loader2 className="size-3.5 sm:size-4 animate-spin" />
                  মুছে ফেলা হচ্ছে...
                </>
              ) : (
                <>
                  <Trash2 className="size-3.5 sm:size-4" />
                  হ্যাঁ, মুছে ফেলুন
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={!!deleteConfirmId}
        onOpenChange={(open) => !open && setDeleteConfirmId(null)}
      >
        <DialogContent className="max-w-md w-[calc(100%-2rem)] sm:w-full border border-slate-200/50 bg-glass-elevated backdrop-blur-xl rounded-2xl shadow-xl font-sans p-4 sm:p-6">
          <DialogHeader className="space-y-1.5 text-left mb-2 sm:mb-4">
            <DialogTitle className="flex items-center gap-1.5 sm:gap-2 text-red-600 font-bold text-sm sm:text-base">
              <AlertCircle className="size-4 sm:size-5 shrink-0 animate-pulse" />
              <span>
                {typeof deleteConfirmId === "object" && deleteConfirmId?.isGroup
                  ? "সম্পূর্ণ উদ্দীপক প্রশ্নগুচ্ছটি কি মুছে ফেলতে চান?"
                  : "প্রশ্নটি কি মুছে ফেলতে চান?"}
              </span>
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal pt-1">
              {typeof deleteConfirmId === "object" && deleteConfirmId?.isGroup
                ? `এই উদ্দীপকভিত্তিক প্রশ্নগুচ্ছের সকল (${(deleteConfirmId.count || 0).toLocaleString("bn-BD")}টি) প্রশ্ন স্থায়ীভাবে মুছে যাবে এবং পরবর্তীতে উদ্ধার করা সম্ভব হবে না। আপনি কি নিশ্চিতভাবে এটি মুছে ফেলতে চান?`
                : "প্রশ্নটি মুছে ফেললে তা স্থায়ীভাবে হারিয়ে যাবে এবং পরবর্তীতে আর উদ্ধার করা সম্ভব হবে না। আপনি কি নিশ্চিতভাবে এটি মুছে ফেলতে চান?"}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 pt-3 border-t border-slate-100/60 flex flex-row items-center justify-between gap-2.5 sm:gap-3 w-full space-x-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteConfirmId(null)}
              className="flex-1 sm:flex-initial h-8 sm:h-9 px-3 sm:px-4 border-black/[0.08] text-slate-600 hover:bg-black/[0.02] rounded-xl text-xs sm:text-sm font-semibold cursor-pointer"
            >
              বাতিল করুন
            </Button>
            <Button
              type="button"
              onClick={handleDeleteConfirm}
              className="flex-1 sm:flex-initial h-8 sm:h-9 px-3 sm:px-4 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs sm:text-sm font-semibold cursor-pointer flex items-center justify-center gap-1.5 shadow-sm shadow-red-500/10"
              disabled={qm.deleteQuestionMutation.isPending}
            >
              {qm.deleteQuestionMutation.isPending ? (
                <>
                  <Loader2 className="size-3.5 sm:size-4 animate-spin" />
                  মুছে ফেলা হচ্ছে...
                </>
              ) : (
                <>
                  <Trash2 className="size-3.5 sm:size-4" />
                  হ্যাঁ, মুছে ফেলুন
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Review Request Dialog */}
      <Dialog
        open={!!reviewRequestId}
        onOpenChange={(open) => {
          if (!open) {
            setReviewRequestId(null);
            setReviewComment("");
          }
        }}
      >
        <DialogContent className="max-w-lg border border-slate-200/50 bg-glass-elevated backdrop-blur-xl rounded-2xl shadow-xl font-sans">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-[#900EB0] font-bold">
              <SendHorizontal className="size-5" />
              পুনরায় যাচাইয়ের আবেদন
            </DialogTitle>
            <DialogDescription className="pt-2 text-slate-600 leading-relaxed font-semibold text-xs">
              প্রশ্নটি বাতিল হওয়ার পর যে সংশোধন বা পরিবর্তন করেছেন তার
              সংক্ষিপ্ত বিবরণ লিখুন। এই মন্তব্যটি অনুমোদনকারী প্রশাসক দেখতে
              পাবেন।
            </DialogDescription>
          </DialogHeader>
          <div className="py-2">
            <textarea
              placeholder="যেমন: ভুল উত্তর ঠিক করা হয়েছে, বানান সংশোধন করা হয়েছে..."
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              rows={4}
              className="w-full resize-none bg-white/[0.60] border border-black/[0.10] focus:ring-2 focus:ring-[#900EB0]/15 focus:border-[#900EB0] outline-none rounded-xl font-semibold text-slate-700 text-sm leading-relaxed px-3 py-2.5"
            />
            <p className="text-[11px] text-slate-400 mt-1.5 font-semibold">
              {reviewComment.length} / ৫০০ অক্ষর
            </p>
          </div>
          <DialogFooter className="flex gap-2 justify-end">
            <Button
              variant="outline"
              onClick={() => {
                setReviewRequestId(null);
                setReviewComment("");
              }}
              className="border-black/[0.08] text-slate-600 hover:bg-black/[0.02] rounded-xl font-semibold cursor-pointer"
            >
              বাতিল করুন
            </Button>
            <Button
              disabled={
                !reviewComment.trim() || requestReviewMutation.isPending
              }
              onClick={async () => {
                if (!reviewRequestId || !reviewComment.trim()) return;
                try {
                  await handleRequestReview(
                    reviewRequestId,
                    reviewComment.trim(),
                  );
                  setReviewRequestId(null);
                  setReviewComment("");
                } catch (err) {
                  console.error(err);
                }
              }}
              className="bg-[#900EB0] hover:bg-[#720A7B] text-white rounded-xl font-bold cursor-pointer flex items-center gap-1.5 shadow-md shadow-[#900EB0]/20 disabled:opacity-60"
            >
              {requestReviewMutation.isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  পাঠানো হচ্ছে...
                </>
              ) : (
                <>
                  <SendHorizontal className="size-4" />
                  রিভিউ রিকোয়েস্ট পাঠান
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Inline Image Update Modal */}
      <UpdateQuestionImageModal
        isOpen={isImageUpdateModalOpen}
        onClose={handleCloseImageUpdateModal}
        targetData={imageUpdateModalData}
      />

      {/* Rejection Reason Modal */}
      <Dialog
        open={!!selectedRejectionReason}
        onOpenChange={(open) => !open && setSelectedRejectionReason(null)}
      >
        <DialogContent className="max-w-md border border-slate-200/50 bg-glass-elevated backdrop-blur-xl rounded-2xl shadow-xl font-sans">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-rose-600 font-bold">
              <AlertCircle className="size-5" />
              প্রশ্নটি বাতিলকরণের কারণ
            </DialogTitle>
            <DialogDescription className="pt-2 text-slate-700 leading-relaxed font-semibold text-xs whitespace-pre-wrap">
              {selectedRejectionReason}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4">
            <Button
              onClick={() => setSelectedRejectionReason(null)}
              className="bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-bold cursor-pointer text-xs h-9 px-4"
            >
              বন্ধ করুন
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
