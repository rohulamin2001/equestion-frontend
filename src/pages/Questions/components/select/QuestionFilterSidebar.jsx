import { getCategoryDisplayName } from "@/constants/categories";
import { CLASSES_MAP } from "@/constants/classes";
import {
  getOptionLetter,
  getSlotAllCategories,
} from "@/utils/categorySequenceUtils";
import {
  ArrowDown,
  ArrowDownWideNarrow,
  ArrowUp,
  ArrowUpNarrowWide,
  Award,
  BookOpen,
  Building2,
  Calendar,
  Check,
  ChevronDown,
  Copy,
  Filter,
  Hash,
  Image as ImageIcon,
  Layers,
  ListOrdered,
  Loader2,
  RotateCcw,
  School,
  Search,
  Sparkles,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  DIFFICULTY_BADGES,
  MCQ_TYPE_LABELS,
  buildMergedLevelOptions,
  extractQuestionMetadata,
  getQuestionMarks,
  toBnNumber,
} from "../../utils/questionUtils";

function stripHtmlSummary(html = "") {
  if (!html || typeof html !== "string") return "";
  return html
    .replace(/<img[^>]*>/gi, " [চিত্র] ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getQuestionHeadline(q) {
  if (!q) return "";
  if (q.category === "MCQ") {
    return stripHtmlSummary(q.mcqData?.questionText || q.mcqData?.stem || "");
  }
  if (q.category === "Creative") {
    return stripHtmlSummary(q.creativeData?.stem || "");
  }
  return stripHtmlSummary(
    q.generalData?.questionText || q.generalData?.stem || "",
  );
}

/**
 * Shared accordion wrapper preventing duplicate section header markup across filters.
 */
function FilterAccordionSection({
  title,
  icon: Icon,
  badgeCount = 0,
  defaultOpen = true,
  children,
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border border-slate-200/80 rounded-2xl bg-white/75 overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 hover:bg-purple-50/40 transition cursor-pointer select-none"
      >
        <div className="flex items-center gap-2 text-sm font-medium text-slate-800">
          {Icon && <Icon className="size-4 text-[#900EB0] shrink-0" />}
          <span>{title}</span>
          {badgeCount > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-[#900EB0] text-white text-xs font-medium">
              {toBnNumber(badgeCount)}
            </span>
          )}
        </div>
        <ChevronDown
          className={`size-3.5 text-slate-400 transition-transform duration-200 ${
            open ? "rotate-180 text-[#900EB0]" : ""
          }`}
        />
      </button>

      {open && (
        <div className="px-3.5 pb-3.5 pt-1 border-t border-slate-100 space-y-2.5">
          {children}
        </div>
      )}
    </div>
  );
}

function toggleArrayItem(setter, value) {
  setter((prev) =>
    prev.includes(value)
      ? prev.filter((item) => item !== value)
      : [...prev, value],
  );
}

function CheckboxFilterOption({ label, checked, onToggle }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={onToggle}
      className={`w-full px-2.5 py-2 rounded-lg border text-left text-sm font-normal flex items-center gap-2.5 cursor-pointer transition ${
        checked
          ? "bg-[#900EB0]/8 border-[#900EB0]/30 text-[#720A7B]"
          : "bg-white border-slate-200/80 text-slate-700 hover:bg-purple-50/40 hover:border-purple-200"
      }`}
    >
      <span
        className={`size-4 rounded border flex items-center justify-center shrink-0 transition ${
          checked
            ? "bg-[#900EB0] border-[#900EB0] text-white"
            : "bg-white border-slate-300"
        }`}
      >
        {checked && <Check className="size-3 stroke-[3]" aria-hidden="true" />}
      </span>
      <span className="flex-1 leading-snug break-words">{label}</span>
    </button>
  );
}

/**
 * Sticky Right Sidebar featuring:
 *  - Tab 1: Complete server-side Metadata & Special Keyword Filters
 *  - Tab 2: Focused Question Full Metadata Inspector & Selected Questions Cart/Reorder
 */
export default function QuestionFilterSidebar({
  className = "",
  activeTab,
  onChangeTab,
  activeSet,
  searchKeyword,
  setSearchKeyword,
  sortOrder,
  setSortOrder,
  uniqueMode,
  setUniqueMode,
  excludedSetIds = [],
  setExcludedSetIds,
  uniqueEligibleSets = [],
  loadingUniqueSets = false,
  selectedChapters,
  setSelectedChapters,
  setChapterNumbers,
  selectedTopics,
  setSelectedTopics,
  selectedDifficulties,
  setSelectedDifficulties,
  selectedLevels,
  setSelectedLevels,
  selectedBoards,
  setSelectedBoards,
  selectedYears,
  setSelectedYears,
  selectedSchools,
  setSelectedSchools,
  selectedTags,
  setSelectedTags,
  selectedMcqTypes,
  setSelectedMcqTypes,
  selectedCategories,
  setSelectedCategories,
  hasImageOnly,
  setHasImageOnly,
  resetAllFilters,
  metadataOptions,
  availableChapters,
  availableTopics,
  allowedSubjectCategories,
  subjectCategorySequence = [],
  activeSlotTarget = null,
  onSelectSlotTarget = null,
  questionSlots = [],
  totalBankCount,
  selectedQuestions,
  inspectedQuestion,
  onReorderSelected,
  onRemoveSelected,
  onClearSelected,
  onInspectQuestion,
  onQuickTagFilter,
}) {
  const [schoolSearch, setSchoolSearch] = useState("");
  const [specialTagSearch, setSpecialTagSearch] = useState("");

  const mergedLevels = useMemo(
    () =>
      buildMergedLevelOptions(
        (metadataOptions?.levels || []).map((l) => l.name),
      ),
    [metadataOptions?.levels],
  );

  const activeLevelCount = useMemo(
    () =>
      mergedLevels.filter((g) =>
        g.values.some((v) => selectedLevels.includes(v)),
      ).length,
    [mergedLevels, selectedLevels],
  );

  const toggleMergedLevel = (groupValues) => {
    setSelectedLevels((prev) => {
      const isSelected = groupValues.some((v) => prev.includes(v));
      if (isSelected) {
        return prev.filter((v) => !groupValues.includes(v));
      }
      return Array.from(new Set([...prev, ...groupValues]));
    });
  };

  const activeFilterCount =
    (searchKeyword ? 1 : 0) +
    (uniqueMode ? 1 : 0) +
    selectedTopics.length +
    selectedDifficulties.length +
    activeLevelCount +
    selectedBoards.length +
    selectedYears.length +
    selectedSchools.length +
    selectedTags.length +
    selectedMcqTypes.length +
    selectedCategories.length +
    (hasImageOnly ? 1 : 0);

  const isCombinedSet = activeSet?.category === "Combined";
  const showMcqSubFilters =
    activeSet?.category === "MCQ" ||
    isCombinedSet ||
    selectedCategories.includes("MCQ");

  const filteredSchools = useMemo(() => {
    const q = schoolSearch.trim().toLowerCase();
    const list = metadataOptions?.schools || [];
    if (!q) return list;
    return list.filter((s) => s.name?.toLowerCase().includes(q));
  }, [metadataOptions?.schools, schoolSearch]);

  const mergedSpecialTags = useMemo(() => {
    const dynamicNames = (metadataOptions?.specialSearches || []).map(
      (s) => s.name,
    );
    const merged = ["Exercise", ...dynamicNames];
    return Array.from(new Set(merged));
  }, [metadataOptions?.specialSearches]);

  const filteredSpecialTags = useMemo(() => {
    const q = specialTagSearch.trim().toLowerCase();
    if (!q) return mergedSpecialTags;
    return mergedSpecialTags.filter((t) => t.toLowerCase().includes(q));
  }, [mergedSpecialTags, specialTagSearch]);

  const selectableUniqueSetIds = useMemo(
    () =>
      uniqueEligibleSets
        .filter((s) => (s.questions?.length || 0) > 0)
        .map((s) => s._id),
    [uniqueEligibleSets],
  );

  const inspectedMeta = useMemo(
    () =>
      inspectedQuestion
        ? extractQuestionMetadata(inspectedQuestion, availableChapters)
        : null,
    [inspectedQuestion, availableChapters],
  );

  const selectedMarksTotal = useMemo(
    () => selectedQuestions.reduce((sum, q) => sum + getQuestionMarks(q), 0),
    [selectedQuestions],
  );

  return (
    <aside
      className={`w-full lg:w-[350px] xl:w-[390px] 2xl:w-[410px] lg:shrink-0 lg:h-full font-bengali ${className}`}
    >
      <div className="bg-white/95 lg:bg-white/90 backdrop-blur-xl border border-purple-200/70 lg:border-y-0 lg:border-r-0 lg:border-l lg:border-black/[0.07] rounded-3xl lg:rounded-none shadow-sm lg:shadow-none overflow-hidden flex flex-col lg:h-full">
        {/* Dual Tab Switcher */}
        <div className="p-2 bg-purple-50/70 border-b border-purple-100 grid grid-cols-2 gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onChangeTab("filters")}
            className={`px-3 py-2 rounded-2xl text-sm font-medium flex items-center justify-center gap-1.5 transition cursor-pointer ${
              activeTab === "filters"
                ? "bg-white text-[#720A7B] shadow-sm border border-purple-200/80"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Filter className="size-4" />
            <span>ফিল্টার</span>
            {activeFilterCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-[#900EB0] text-white text-xs">
                {toBnNumber(activeFilterCount)}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onChangeTab("inspector")}
            className={`px-3 py-2 rounded-2xl text-sm font-medium flex items-center justify-center gap-1.5 transition cursor-pointer ${
              activeTab === "inspector"
                ? "bg-white text-[#720A7B] shadow-sm border border-purple-200/80"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <ListOrdered className="size-4" />
            <span>মেটাডাটা</span>
            <span className="px-2 py-0.5 rounded-full bg-purple-100 text-[#720A7B] text-xs">
              {toBnNumber(selectedQuestions.length)}
            </span>
          </button>
        </div>

        {/* Scrollable Panel Body */}
        <div className="p-4 space-y-3.5 overflow-y-auto flex-1">
          {activeTab === "filters" ? (
            <>
              {/* Search & Sort Row */}
              <div className="space-y-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                  <input
                    type="text"
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                    placeholder="প্রশ্ন, টপিক, কীওয়ার্ড বা #ID..."
                    className="w-full pl-9 pr-8 h-10 bg-white border border-slate-200 focus:border-[#900EB0] rounded-xl text-sm font-normal focus:outline-none focus:ring-3 focus:ring-purple-100 transition-all"
                  />
                  {searchKeyword && (
                    <button
                      type="button"
                      onClick={() => setSearchKeyword("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                    >
                      <X className="size-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 text-sm text-slate-500">
                  <span className="font-normal">
                    পাওয়া গেছে:{" "}
                    <span className="text-slate-800 font-normal">
                      {toBnNumber(totalBankCount)} টি
                    </span>
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setSortOrder((prev) =>
                          prev === "desc" ? "asc" : "desc",
                        )
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-white text-slate-600 font-normal cursor-pointer transition"
                    >
                      {sortOrder === "desc" ? (
                        <ArrowDownWideNarrow className="size-3.5 text-[#900EB0]" />
                      ) : (
                        <ArrowUpNarrowWide className="size-3.5 text-[#900EB0]" />
                      )}
                      <span>
                        {sortOrder === "desc" ? "নতুন আগে" : "পুরনো আগে"}
                      </span>
                    </button>

                    {(activeFilterCount > 0 ||
                      selectedChapters.length !== setChapterNumbers.length) && (
                      <button
                        type="button"
                        onClick={resetAllFilters}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-rose-200 bg-rose-50 text-rose-600 font-normal hover:bg-rose-100 cursor-pointer transition"
                      >
                        <RotateCcw className="size-3.5" />
                        <span>রিসেট</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Unique Mode Card */}
              <div className="border border-purple-200/60 bg-purple-50/40 p-3 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-800 flex items-center gap-1.5">
                    <Sparkles className="size-4 text-[#900EB0]" />
                    ইউনিক মোড
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={uniqueMode}
                    onClick={() => setUniqueMode((v) => !v)}
                    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                      uniqueMode ? "bg-[#900EB0]" : "bg-slate-300"
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition duration-200 ${
                        uniqueMode ? "translate-x-4" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
                <p className="text-sm text-slate-500 font-normal leading-snug">
                  নির্বাচিত প্রশ্নসেটগুলোর প্রশ্ন বাদ দিয়ে বাকি প্রশ্ন দেখাবে।
                </p>

                {uniqueMode && (
                  <div className="pt-2 border-t border-purple-200/50 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="text-slate-600 font-normal">
                        বাদ দেওয়ার সেট ({toBnNumber(excludedSetIds.length)} /{" "}
                        {toBnNumber(selectableUniqueSetIds.length)})
                      </span>
                      {selectableUniqueSetIds.length > 0 && (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              setExcludedSetIds?.(selectableUniqueSetIds)
                            }
                            className="text-sm font-normal text-[#720A7B] hover:underline cursor-pointer"
                          >
                            সবগুলো
                          </button>
                          <span className="text-slate-300">•</span>
                          <button
                            type="button"
                            onClick={() => setExcludedSetIds?.([])}
                            className="text-sm font-normal text-slate-500 hover:underline cursor-pointer"
                          >
                            সব বাদ
                          </button>
                        </div>
                      )}
                    </div>

                    {loadingUniqueSets ? (
                      <div className="py-3 flex items-center justify-center gap-1.5 text-sm text-slate-500 font-normal">
                        <Loader2
                          className="size-4 animate-spin text-[#900EB0]"
                          aria-hidden="true"
                        />
                        <span>প্রশ্ন সেট লোড হচ্ছে...</span>
                      </div>
                    ) : uniqueEligibleSets.length === 0 ? (
                      <p className="text-sm text-slate-400 font-normal py-2 text-center bg-white/60 rounded-xl border border-dashed border-slate-200">
                        এই শ্রেণি ও বিষয়ে পূর্বের কোনো প্রশ্ন সেট নেই।
                      </p>
                    ) : (
                      <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                        {uniqueEligibleSets.map((set) => {
                          const qCount = set.questions?.length || 0;
                          const checked = excludedSetIds.includes(set._id);
                          return (
                            <button
                              key={set._id}
                              type="button"
                              role="checkbox"
                              aria-checked={checked}
                              disabled={qCount === 0}
                              onClick={() =>
                                setExcludedSetIds &&
                                toggleArrayItem(setExcludedSetIds, set._id)
                              }
                              className={`w-full px-2.5 py-2 rounded-xl border text-left text-sm font-normal flex items-center gap-2 transition ${
                                qCount === 0
                                  ? "bg-slate-50/70 border-slate-200/60 text-slate-400 cursor-not-allowed opacity-70"
                                  : checked
                                    ? "bg-[#900EB0]/10 border-[#900EB0]/35 text-[#720A7B] cursor-pointer"
                                    : "bg-white border-slate-200/80 text-slate-700 hover:bg-purple-50/40 hover:border-purple-200 cursor-pointer"
                              }`}
                            >
                              <span
                                className={`size-4 rounded border flex items-center justify-center shrink-0 transition ${
                                  checked
                                    ? "bg-[#900EB0] border-[#900EB0] text-white"
                                    : "bg-white border-slate-300"
                                }`}
                              >
                                {checked && (
                                  <Check
                                    className="size-3 stroke-[3]"
                                    aria-hidden="true"
                                  />
                                )}
                              </span>
                              <span className="flex-1 truncate">
                                {set.examName}
                              </span>
                              <span
                                className={`text-sm px-1.5 py-0.5 rounded-md shrink-0 ${
                                  checked
                                    ? "bg-[#900EB0]/15 text-[#720A7B]"
                                    : "bg-slate-100 text-slate-500"
                                }`}
                              >
                                {qCount === 0
                                  ? "খালি"
                                  : `${toBnNumber(qCount)} টি`}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Chapters & Syllabus Topics */}
              <FilterAccordionSection
                title="অধ্যায় ও টপিক"
                icon={BookOpen}
                badgeCount={selectedChapters.length + selectedTopics.length}
                defaultOpen={true}
              >
                <div className="flex items-center justify-between gap-2 pb-1">
                  <button
                    type="button"
                    onClick={() => setSelectedChapters([])}
                    className={`text-sm font-normal px-2.5 py-1 rounded-lg border cursor-pointer transition ${
                      selectedChapters.length === 0
                        ? "bg-[#900EB0] text-white border-[#900EB0]"
                        : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    সব অধ্যায়
                  </button>
                  {setChapterNumbers.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedChapters(setChapterNumbers)}
                      className="text-sm font-normal text-[#720A7B] hover:underline cursor-pointer"
                    >
                      সেটের নির্ধারিত অধ্যায় (
                      {toBnNumber(setChapterNumbers.length)})
                    </button>
                  )}
                </div>

                {availableChapters.length === 0 ? (
                  <p className="text-sm text-slate-400 italic">
                    এই বিষয়ের কোনো অধ্যায় সিলেবাসে যুক্ত নেই।
                  </p>
                ) : (
                  <div className="max-h-72 overflow-y-auto space-y-1 pr-1">
                    {availableChapters.map((chap) => {
                      const num = Number(chap.chapterNumber);
                      const checked = selectedChapters.includes(num);
                      return (
                        <button
                          key={num}
                          type="button"
                          onClick={() =>
                            toggleArrayItem(setSelectedChapters, num)
                          }
                          className={`w-full text-left px-2.5 py-2 rounded-lg border text-sm font-normal flex items-center justify-between gap-2 cursor-pointer transition ${
                            checked
                              ? "bg-[#900EB0]/10 border-[#900EB0]/35 text-[#720A7B]"
                              : "bg-slate-50/70 border-slate-200/70 text-slate-700 hover:bg-slate-100"
                          }`}
                        >
                          <span className="truncate">
                            অধ্যায় {toBnNumber(num)}: {chap.chapterName}
                          </span>
                          {checked && (
                            <Check className="size-3.5 text-[#900EB0] shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}

                {availableTopics.length > 0 && (
                  <div className="pt-2 border-t border-slate-100 space-y-2">
                    <div className="text-sm font-medium text-slate-600 flex items-center justify-between gap-1">
                      <span className="flex items-center gap-1">
                        <Hash className="size-3.5 text-[#900EB0]" />
                        টপিকসমূহ
                      </span>
                      {selectedTopics.length > 0 && (
                        <span className="text-sm font-normal text-[#720A7B]">
                          {toBnNumber(selectedTopics.length)} টি নির্বাচিত
                        </span>
                      )}
                    </div>
                    <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                      {availableTopics.map((topic) => (
                        <CheckboxFilterOption
                          key={topic}
                          label={topic}
                          checked={selectedTopics.includes(topic)}
                          onToggle={() =>
                            toggleArrayItem(setSelectedTopics, topic)
                          }
                        />
                      ))}
                    </div>
                  </div>
                )}
              </FilterAccordionSection>

              {/* Category (for Combined sets) + Structural Type Flags */}
              {(isCombinedSet || showMcqSubFilters) && (
                <FilterAccordionSection
                  title="প্রশ্নের ধরণ ও কাঠামো"
                  icon={Layers}
                  badgeCount={
                    selectedCategories.length +
                    selectedMcqTypes.length +
                    (hasImageOnly ? 1 : 0)
                  }
                  defaultOpen={true}
                >
                  {isCombinedSet && allowedSubjectCategories.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-sm font-medium text-slate-600 block">
                        ক্যাটাগরি নির্বাচন (সিরিয়াল অনুযায়ী)
                      </span>
                      {subjectCategorySequence.length > 0 &&
                      onSelectSlotTarget ? (
                        <div className="space-y-1.5">
                          {subjectCategorySequence.map((slot, slotIdx) => {
                            const allCats = getSlotAllCategories(slot);
                            const hasOr = allCats.length > 1;
                            const hasDuplicateCats =
                              new Set(allCats).size < allCats.length;
                            const qIdSet = new Set(
                              selectedQuestions.map((sq) =>
                                String(sq?._id || sq),
                              ),
                            );

                            const countForOption = (optIdx, cat) => {
                              const explicit = questionSlots.filter((qs) => {
                                const qsOptIdx =
                                  qs.optionIndex !== undefined &&
                                  qs.optionIndex !== null
                                    ? Number(qs.optionIndex)
                                    : qs.slotRole === "or"
                                      ? 1
                                      : 0;
                                return (
                                  Number(qs.slotIndex) === slotIdx &&
                                  qsOptIdx === optIdx &&
                                  qIdSet.has(String(qs.questionId))
                                );
                              }).length;
                              if (explicit > 0 || hasDuplicateCats) {
                                return explicit;
                              }
                              return selectedQuestions.filter(
                                (sq) => (sq?.category || "") === cat,
                              ).length;
                            };

                            return (
                              <div
                                key={`${slot.primary}-${allCats.join("-")}-${slotIdx}`}
                                className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-2 space-y-1.5"
                              >
                                {allCats.map((optCat, optIdx) => {
                                  const isOptActive = activeSlotTarget
                                    ? activeSlotTarget.slotIndex === slotIdx &&
                                      Number(activeSlotTarget.optionIndex ?? 0) ===
                                        optIdx
                                    : !hasOr &&
                                      selectedCategories.includes(optCat);
                                  const optCount = countForOption(
                                    optIdx,
                                    optCat,
                                  );
                                  const optRole =
                                    optIdx === 0 ? "primary" : "or";

                                  return (
                                    <div
                                      key={`${optCat}-${optIdx}`}
                                      className={`flex items-center gap-1.5 ${
                                        optIdx > 0 ? "pl-5" : ""
                                      }`}
                                    >
                                      {optIdx === 0 ? (
                                        <span className="text-xs font-normal text-slate-500 tabular-nums shrink-0 w-5">
                                          {toBnNumber(slotIdx + 1)}।
                                        </span>
                                      ) : (
                                        <span className="text-[11px] font-normal text-amber-700 bg-amber-50 border border-amber-200/80 px-1.5 py-0.5 rounded shrink-0">
                                          অথবা
                                        </span>
                                      )}
                                      <button
                                        type="button"
                                        onClick={() =>
                                          onSelectSlotTarget({
                                            slotIndex: slotIdx,
                                            slotRole: optRole,
                                            optionIndex: optIdx,
                                            category: optCat,
                                          })
                                        }
                                        className={`flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border text-left text-xs sm:text-sm font-normal flex items-center justify-between gap-2 cursor-pointer transition ${
                                          isOptActive
                                            ? "bg-[#900EB0]/10 border-[#900EB0]/40 text-[#720A7B]"
                                            : "bg-white border-slate-200/80 text-slate-700 hover:bg-purple-50/40 hover:border-purple-200"
                                        }`}
                                      >
                                        <span className="truncate">
                                          {hasOr
                                            ? `(${getOptionLetter(optIdx)}) `
                                            : ""}
                                          {getCategoryDisplayName(
                                            optCat,
                                            activeSet?.subjectName,
                                          )}
                                        </span>
                                        {optCount > 0 && (
                                          <span className="px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] shrink-0 tabular-nums">
                                            {toBnNumber(optCount)}
                                          </span>
                                        )}
                                      </button>
                                    </div>
                                  );
                                })}
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="space-y-1.5">
                          {allowedSubjectCategories.map((cat) => (
                            <CheckboxFilterOption
                              key={cat}
                              label={getCategoryDisplayName(
                                cat,
                                activeSet?.subjectName,
                              )}
                              checked={selectedCategories.includes(cat)}
                              onToggle={() =>
                                toggleArrayItem(setSelectedCategories, cat)
                              }
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {showMcqSubFilters && (
                    <div className="space-y-1.5">
                      <span className="text-sm font-medium text-slate-600 block">
                        MCQ প্রকারভেদ
                      </span>
                      <div className="space-y-1.5">
                        {Object.entries(MCQ_TYPE_LABELS).map(([val, label]) => (
                          <CheckboxFilterOption
                            key={val}
                            label={label}
                            checked={selectedMcqTypes.includes(val)}
                            onToggle={() =>
                              toggleArrayItem(setSelectedMcqTypes, val)
                            }
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setHasImageOnly((v) => !v)}
                    className={`w-full px-3 py-2 rounded-xl border text-sm font-normal flex items-center justify-between cursor-pointer transition ${
                      hasImageOnly
                        ? "bg-[#900EB0]/10 border-[#900EB0]/40 text-[#720A7B]"
                        : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <ImageIcon className="size-4" />
                      শুধুমাত্র চিত্রযুক্ত প্রশ্ন
                    </span>
                    {hasImageOnly && (
                      <Check className="size-4 text-[#900EB0]" />
                    )}
                  </button>
                </FilterAccordionSection>
              )}

              {/* Special Search Dynamic Keywords */}
              <FilterAccordionSection
                title="প্রশ্নব্যাংক স্পেশাল সার্চ ও কীওয়ার্ড"
                icon={Tag}
                badgeCount={selectedTags.length}
                defaultOpen={true}
              >
                {mergedSpecialTags.length > 6 && (
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-slate-400" />
                    <input
                      type="text"
                      value={specialTagSearch}
                      onChange={(e) => setSpecialTagSearch(e.target.value)}
                      placeholder="স্পেশাল কীওয়ার্ড খুঁজুন..."
                      className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-[#900EB0]"
                    />
                  </div>
                )}

                <div className="flex flex-wrap gap-1.5 max-h-44 overflow-y-auto">
                  {filteredSpecialTags.map((tagName) => {
                    const checked = selectedTags.includes(tagName);
                    const displayLabel =
                      tagName === "Exercise" ? "অনুশীলনী (Exercise)" : tagName;
                    return (
                      <button
                        key={tagName}
                        type="button"
                        onClick={() =>
                          toggleArrayItem(setSelectedTags, tagName)
                        }
                        className={`px-2.5 py-1 rounded-lg text-sm font-normal border cursor-pointer transition ${
                          checked
                            ? "bg-[#900EB0] text-white border-[#900EB0] shadow-2xs"
                            : "bg-violet-50/70 text-violet-800 border-violet-200/80 hover:bg-violet-100"
                        }`}
                      >
                        {checked ? `✓ ${displayLabel}` : displayLabel}
                      </button>
                    );
                  })}
                </div>
              </FilterAccordionSection>

              {/* Difficulty & Level */}
              <FilterAccordionSection
                title="কাঠিন্য ও লেভেল"
                icon={Award}
                badgeCount={selectedDifficulties.length + activeLevelCount}
                defaultOpen={false}
              >
                <div className="space-y-2">
                  <span className="text-sm font-medium text-slate-600 block">
                    কাঠিন্যের স্তর
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {Object.entries(DIFFICULTY_BADGES).map(([key, cfg]) => {
                      const checked = selectedDifficulties.includes(key);
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() =>
                            toggleArrayItem(setSelectedDifficulties, key)
                          }
                          className={`py-1.5 px-2 rounded-xl text-sm font-normal border cursor-pointer transition ${
                            checked
                              ? cfg.className
                              : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          {cfg.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {mergedLevels.length > 0 && (
                  <div className="space-y-1.5 pt-2 border-t border-slate-100">
                    <span className="text-sm font-medium text-slate-600 block">
                      লেভেল (মেটাডাটা / কগনিটিভ)
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {mergedLevels.map((group) => {
                        const checked = group.values.some((v) =>
                          selectedLevels.includes(v),
                        );
                        return (
                          <button
                            key={group.label}
                            type="button"
                            onClick={() => toggleMergedLevel(group.values)}
                            className={`px-2.5 py-1 rounded-lg text-sm font-normal border cursor-pointer transition ${
                              checked
                                ? "bg-indigo-600 text-white border-indigo-600"
                                : "bg-indigo-50/60 text-indigo-800 border-indigo-200/70 hover:bg-indigo-100"
                            }`}
                          >
                            {group.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </FilterAccordionSection>

              {/* Board & Year */}
              <FilterAccordionSection
                title="বোর্ড ও পরীক্ষার সাল"
                icon={Calendar}
                badgeCount={selectedBoards.length + selectedYears.length}
                defaultOpen={false}
              >
                {(metadataOptions?.boards || []).length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-sm font-medium text-slate-600 block">
                      শিক্ষা বোর্ড
                    </span>
                    <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto">
                      {metadataOptions.boards.map((bd) => {
                        const checked = selectedBoards.includes(bd.name);
                        return (
                          <button
                            key={bd._id}
                            type="button"
                            onClick={() =>
                              toggleArrayItem(setSelectedBoards, bd.name)
                            }
                            className={`px-2.5 py-1 rounded-lg text-sm font-normal border cursor-pointer transition ${
                              checked
                                ? "bg-[#900EB0] text-white border-[#900EB0]"
                                : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                            }`}
                          >
                            {bd.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {(metadataOptions?.years || []).length > 0 && (
                  <div className="space-y-1.5 pt-2 border-t border-slate-100">
                    <span className="text-sm font-medium text-slate-600 block">
                      পরীক্ষার সাল
                    </span>
                    <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
                      {metadataOptions.years.map((yr) => {
                        const checked = selectedYears.includes(yr.name);
                        return (
                          <button
                            key={yr._id}
                            type="button"
                            onClick={() =>
                              toggleArrayItem(setSelectedYears, yr.name)
                            }
                            className={`px-2.5 py-1 rounded-lg text-sm font-normal border cursor-pointer transition ${
                              checked
                                ? "bg-[#900EB0] text-white border-[#900EB0]"
                                : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                            }`}
                          >
                            {yr.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </FilterAccordionSection>

              {/* Schools */}
              {(metadataOptions?.schools || []).length > 0 && (
                <FilterAccordionSection
                  title="শীর্ষস্থানীয় স্কুল"
                  icon={School}
                  badgeCount={selectedSchools.length}
                  defaultOpen={false}
                >
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-slate-400" />
                    <input
                      type="text"
                      value={schoolSearch}
                      onChange={(e) => setSchoolSearch(e.target.value)}
                      placeholder="স্কুলের নাম খুঁজুন..."
                      className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-[#900EB0]"
                    />
                  </div>
                  <div className="max-h-40 overflow-y-auto space-y-1 pr-1">
                    {filteredSchools.map((sch) => {
                      const checked = selectedSchools.includes(sch.name);
                      return (
                        <button
                          key={sch._id}
                          type="button"
                          onClick={() =>
                            toggleArrayItem(setSelectedSchools, sch.name)
                          }
                          className={`w-full text-left px-2.5 py-1.5 rounded-lg border text-sm font-normal flex items-center justify-between gap-2 cursor-pointer transition ${
                            checked
                              ? "bg-sky-50 border-sky-300 text-sky-900"
                              : "bg-white border-slate-200/70 text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          <span className="truncate">{sch.name}</span>
                          {checked && (
                            <Check className="size-4 text-sky-600 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </FilterAccordionSection>
              )}
            </>
          ) : (
            /* TAB 2: Inspected Question Full Metadata & Selected Cart Queue */
            <div className="space-y-4">
              {/* Inspected Question Full Authoring Metadata */}
              <div className="border border-purple-200/70 bg-white rounded-2xl p-4 space-y-3.5 shadow-sm">
                <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                  <span className="text-sm font-medium text-slate-800 flex items-center gap-1.5">
                    <Tag className="size-4 text-[#900EB0]" aria-hidden="true" />
                    প্রশ্নের পূর্ণ মেটাডাটা
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {inspectedMeta?.institutionTypeLabel && (
                      <span className="px-2 py-0.5 rounded-full text-sm font-normal bg-[#900EB0]/10 text-[#720A7B] border border-[#900EB0]/20">
                        {inspectedMeta.institutionTypeLabel}
                      </span>
                    )}
                    {inspectedMeta?.uid && (
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(inspectedMeta.uid);
                          toast.success(`#${inspectedMeta.uid} কপি করা হয়েছে`);
                        }}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-50 text-[#720A7B] border border-purple-200/70 text-sm font-mono font-normal cursor-pointer hover:bg-purple-100 transition"
                        title="প্রশ্ন আইডি কপি করুন"
                      >
                        <Copy className="size-3" aria-hidden="true" />#
                        {inspectedMeta.uid}
                      </button>
                    )}
                  </div>
                </div>

                {!inspectedQuestion || !inspectedMeta ? (
                  <p className="text-sm text-slate-400 font-normal text-center py-4 leading-relaxed">
                    বাম পাশের যেকোনো প্রশ্নের “মেটাডাটা” বাটনে ক্লিক করলে এখানে
                    তার সব তথ্য, বোর্ড, সাল ও স্কুল দেখাবে।
                  </p>
                ) : (
                  <div className="space-y-3 text-sm font-normal">
                    <p className="text-slate-700 font-normal line-clamp-2 leading-relaxed bg-slate-50/80 px-3 py-2 rounded-xl border border-slate-200/70">
                      {getQuestionHeadline(inspectedQuestion) ||
                        "নির্বাচিত প্রশ্ন"}
                    </p>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="px-3 py-2 rounded-xl bg-slate-50/80 border border-slate-200/60 space-y-0.5">
                        <span className="text-slate-400 block text-sm font-normal">
                          শ্রেণি ও অধ্যায়
                        </span>
                        <span className="text-slate-800 text-sm font-normal block">
                          {CLASSES_MAP.find(
                            (c) => c.value === inspectedQuestion.className,
                          )?.label || inspectedQuestion.className}{" "}
                          • অধ্যায় {toBnNumber(inspectedQuestion.chapterNumber)}
                        </span>
                      </div>
                      <div className="px-3 py-2 rounded-xl bg-slate-50/80 border border-slate-200/60 space-y-0.5">
                        <span className="text-slate-400 block text-sm font-normal">
                          নম্বর ও কাঠিন্য
                        </span>
                        <span className="text-slate-800 text-sm font-normal block">
                          {toBnNumber(inspectedMeta.marks)} নম্বর •{" "}
                          {inspectedMeta.difficultyMeta.label}
                        </span>
                      </div>
                    </div>

                    {(inspectedMeta.categoryLabel ||
                      inspectedMeta.subjectName ||
                      inspectedMeta.chapterName ||
                      inspectedMeta.levelLabel) && (
                      <div className="divide-y divide-slate-100 rounded-xl border border-slate-200/70 bg-slate-50/35 px-3">
                        {inspectedMeta.categoryLabel && (
                          <div className="grid grid-cols-[88px_1fr] items-center gap-2 py-2 text-sm">
                            <span className="text-slate-500 font-normal">
                              ক্যাটাগরি
                            </span>
                            <div>
                              <span className="inline-flex px-2 py-0.5 rounded-md bg-[#900EB0]/10 text-[#720A7B] border border-[#900EB0]/20 text-sm font-normal">
                                {inspectedMeta.categoryLabel}
                              </span>
                            </div>
                          </div>
                        )}

                        {inspectedMeta.subjectName && (
                          <div className="grid grid-cols-[88px_1fr] items-baseline gap-2 py-2 text-sm">
                            <span className="text-slate-500 font-normal">
                              বই / বিষয়
                            </span>
                            <span className="text-slate-800 font-normal leading-snug">
                              {inspectedMeta.subjectName}
                            </span>
                          </div>
                        )}

                        {inspectedMeta.chapterName && (
                          <div className="grid grid-cols-[88px_1fr] items-baseline gap-2 py-2 text-sm">
                            <span className="text-slate-500 font-normal">
                              অধ্যায়
                            </span>
                            <span className="text-slate-800 font-normal leading-snug">
                              {inspectedMeta.chapterName}
                            </span>
                          </div>
                        )}

                        {inspectedMeta.levelLabel && (
                          <div className="grid grid-cols-[88px_1fr] items-center gap-2 py-2 text-sm">
                            <span className="text-slate-500 font-normal">
                              লেভেল
                            </span>
                            <div>
                              <span className="inline-flex px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-800 border border-indigo-200/80 text-sm font-normal">
                                {inspectedMeta.levelLabel}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {inspectedMeta.boardYearPairs.length > 0 && (
                      <div className="space-y-1.5 pt-0.5">
                        <span className="text-sm font-normal text-slate-500 block">
                          বোর্ড ও সাল ইতিহাস
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {inspectedMeta.boardYearPairs.map((by, idx) => (
                            <span
                              key={idx}
                              className="px-2.5 py-1 rounded-lg bg-slate-100/90 text-slate-700 border border-slate-200/80 text-sm font-normal"
                            >
                              {by}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {inspectedMeta.schools.length > 0 && (
                      <div className="space-y-1.5 pt-0.5">
                        <span className="text-sm font-normal text-slate-500 block">
                          শীর্ষস্থানীয় স্কুল
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {inspectedMeta.schools.map((sch, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => onQuickTagFilter?.("school", sch)}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-50 text-sky-800 border border-sky-200/80 text-sm font-normal hover:bg-sky-100 transition cursor-pointer"
                            >
                              <Building2
                                className="size-3.5 shrink-0"
                                aria-hidden="true"
                              />
                              <span>{sch}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {inspectedMeta.topics.length > 0 && (
                      <div className="space-y-1.5 pt-0.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-normal text-slate-500">
                            টপিকসমূহ
                          </span>
                          <span className="text-sm font-normal text-slate-400">
                            ক্লিক করে ফিল্টার করুন
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {inspectedMeta.topics.map((tp, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => onQuickTagFilter?.("topic", tp)}
                              className="px-2.5 py-1 rounded-lg bg-purple-50 text-[#720A7B] border border-purple-200/80 text-sm font-normal hover:bg-purple-100 transition cursor-pointer"
                            >
                              {tp}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {inspectedMeta.specialSearches.length > 0 && (
                      <div className="space-y-1.5 pt-0.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-normal text-slate-500">
                            স্পেশাল সার্চ কীওয়ার্ড
                          </span>
                          <span className="text-sm font-normal text-slate-400">
                            ক্লিক করে ফিল্টার করুন
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {inspectedMeta.specialSearches.map((tag, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => onQuickTagFilter?.("special", tag)}
                              className="px-2.5 py-1 rounded-lg bg-violet-50 text-violet-800 border border-violet-200/80 text-sm font-normal hover:bg-violet-100 transition cursor-pointer"
                            >
                              {tag}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Selected Questions Queue & Re-order */}
              <div className="border border-slate-200/80 rounded-2xl bg-white p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
                  <div>
                    <h4 className="text-sm font-medium text-slate-800">
                      নির্বাচিত প্রশ্নের ক্রম (
                      {toBnNumber(selectedQuestions.length)} টি)
                    </h4>
                    <span className="text-sm text-slate-500">
                      মোট নম্বর: {toBnNumber(selectedMarksTotal)}
                    </span>
                  </div>
                  {selectedQuestions.length > 0 && (
                    <button
                      type="button"
                      onClick={onClearSelected}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-rose-50 text-rose-600 border border-rose-200 text-sm font-normal hover:bg-rose-100 cursor-pointer"
                    >
                      <Trash2 className="size-3.5" />
                      সব বাদ
                    </button>
                  )}
                </div>

                {selectedQuestions.length === 0 ? (
                  <p className="text-sm text-slate-400 text-center py-5">
                    এখনো কোনো প্রশ্ন নির্বাচন করা হয়নি।
                  </p>
                ) : (
                  <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
                    {selectedQuestions.map((sq, idx) => {
                      const sqId = sq._id || sq;
                      const headline = getQuestionHeadline(sq);
                      return (
                        <div
                          key={sqId}
                          onClick={() =>
                            typeof sq === "object" && onInspectQuestion(sq)
                          }
                          className="p-2 rounded-xl border border-slate-200/80 bg-slate-50/70 hover:bg-purple-50/40 flex items-center gap-2 text-sm cursor-pointer transition"
                        >
                          <span className="size-6 rounded-md bg-purple-100 text-[#720A7B] font-normal text-sm flex items-center justify-center shrink-0">
                            {toBnNumber(idx + 1)}
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className="truncate font-normal text-slate-700 text-sm">
                              {headline || `প্রশ্ন #${idx + 1}`}
                            </p>
                            <span className="text-sm text-slate-400">
                              {toBnNumber(getQuestionMarks(sq))} নম্বর
                            </span>
                          </div>
                          <div className="flex items-center gap-0.5 shrink-0">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={(e) => {
                                e.stopPropagation();
                                onReorderSelected(idx, idx - 1);
                              }}
                              className="p-1 rounded hover:bg-white text-slate-500 disabled:opacity-30 cursor-pointer"
                              title="উপরে তুলুন"
                            >
                              <ArrowUp className="size-3" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === selectedQuestions.length - 1}
                              onClick={(e) => {
                                e.stopPropagation();
                                onReorderSelected(idx, idx + 1);
                              }}
                              className="p-1 rounded hover:bg-white text-slate-500 disabled:opacity-30 cursor-pointer"
                              title="নিচে নামান"
                            >
                              <ArrowDown className="size-3" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onRemoveSelected(sqId);
                              }}
                              className="p-1 rounded hover:bg-rose-50 text-slate-400 hover:text-rose-600 cursor-pointer"
                              title="বাদ দিন"
                            >
                              <X className="size-3" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
