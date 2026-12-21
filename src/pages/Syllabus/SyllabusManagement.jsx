import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Button,
  ModalCancelButton,
  ModalSubmitButton,
} from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertCircle,
  Book,
  BookOpen,
  Calendar,
  ChevronDown,
  Edit,
  FolderPlus,
  Globe,
  GraduationCap,
  Hash,
  Layers,
  ListOrdered,
  Loader2,
  Plus,
  School,
  Tag,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import AcademicHierarchyGraph from "./components/AcademicHierarchyGraph";
import SyllabusChapterRow from "./components/SyllabusChapterRow";
import { useSyllabusManagement } from "./hook/useSyllabusManagement";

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

const getGroupLabel = (groupName) => {
  switch (groupName) {
    case "Science":
      return "বিজ্ঞান";
    case "Humanities":
      return "মানবিক";
    case "Commerce":
      return "ব্যবসায় শিক্ষা";
    default:
      return "";
  }
};

export default function SyllabusManagement() {
  const {
    selectedType,
    setSelectedType,
    selectedLevel,
    setSelectedLevel,
    selectedClass,
    setSelectedClass,
    allowedClasses,
    isModalOpen,
    setIsModalOpen,
    editingSyllabus,
    syllabusToDelete,
    setSyllabusToDelete,
    formType,
    setFormType,
    formLevel,
    setFormLevel,
    formClass,
    setFormClass,
    formSubject,
    setFormSubject,
    formSubjectId,
    setFormSubjectId,
    formSubjectCode,
    setFormSubjectCode,
    formSubjects,
    subjectsLoading,
    formGroup,
    setFormGroup,
    formYears,
    setFormYears,
    formVersion,
    setFormVersion,
    config,
    formChapters,
    formLoading,
    deletePending,
    syllabusList,
    loading,
    error,
    refetch,
    handleOpenAddModal,
    handleOpenEditModal,
    handleAddChapterField,
    handleRemoveChapterField,
    handleChapterFieldChange,
    handleSubmit,
    handleDelete,
  } = useSyllabusManagement();

  // Expanded subject tracking
  const [expandedSubjectId, setExpandedSubjectId] = useState(null);

  const toggleSubject = (id) => {
    setExpandedSubjectId((prev) => (prev === id ? null : id));
  };

  const handleTypeChange = (type) => {
    setSelectedType(type);
    const levels = Array.from(
      new Set(
        allowedClasses.filter((c) => c.type === type).map((c) => c.level),
      ),
    );
    if (levels.length > 0) {
      const firstLevel = levels[0];
      setSelectedLevel(firstLevel);
      const classes = allowedClasses.filter(
        (c) => c.type === type && c.level === firstLevel,
      );
      if (classes.length > 0) {
        setSelectedClass(classes[0].value, type, firstLevel);
      }
    }
  };

  const handleLevelChange = (level) => {
    setSelectedLevel(level);
    const classes = allowedClasses.filter(
      (c) => c.type === selectedType && c.level === level,
    );
    if (classes.length > 0) {
      setSelectedClass(classes[0].value, selectedType, level);
    }
  };

  const handleFormTypeChange = (type) => {
    setFormType(type);
    const levels = Array.from(
      new Set(
        allowedClasses.filter((c) => c.type === type).map((c) => c.level),
      ),
    );
    if (levels.length > 0) {
      const firstLevel = levels[0];
      setFormLevel(firstLevel);
      const classes = allowedClasses.filter(
        (c) => c.type === type && c.level === firstLevel,
      );
      if (classes.length > 0) {
        setFormClass(classes[0].value);
      }
    }
  };

  const handleFormLevelChange = (level) => {
    setFormLevel(level);
    const classes = allowedClasses.filter(
      (c) => c.type === formType && c.level === level,
    );
    if (classes.length > 0) {
      setFormClass(classes[0].value);
    }
  };

  const activeTypes = useMemo(
    () => Array.from(new Set(allowedClasses.map((c) => c.type))),
    [allowedClasses],
  );

  const formActiveLevels = useMemo(
    () =>
      Array.from(
        new Set(
          allowedClasses
            .filter((c) => c.type === formType)
            .map((c) => c.level),
        ),
      ),
    [allowedClasses, formType],
  );

  const formActiveClasses = useMemo(
    () =>
      allowedClasses.filter(
        (c) => c.type === formType && c.level === formLevel,
      ),
    [allowedClasses, formType, formLevel],
  );

  const handleSubjectSelectChange = (e) => {
    const selectedId = e.target.value;
    if (!selectedId) {
      setFormSubject("");
      setFormSubjectId("");
      setFormSubjectCode("");
      return;
    }
    const sub = formSubjects.find((item) => item._id === selectedId);
    if (!sub) return;
    setFormSubject(sub.subjectName);
    setFormSubjectId(sub._id);
    setFormSubjectCode(sub.subjectCode);
    setFormGroup(sub.group || "General");
    if (sub.years && sub.years.length > 0) {
      setFormYears(sub.years);
    }
  };

  const currentClassLabel =
    allowedClasses.find(
      (c) =>
        c.value === selectedClass &&
        c.type === selectedType &&
        c.level === selectedLevel,
    )?.label || selectedClass;

  return (
    <div className="space-y-6 font-sans">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-glass p-6 rounded-2xl border shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <BookOpen className="size-6 text-primary" />
            <span>সিলেবাস ও টপিক ব্যবস্থাপনা</span>
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            শ্রেণীভিত্তিক পরীক্ষার প্রশ্নের অধ্যায় ও সুনির্দিষ্ট টপিকসমূহ আগে
            থেকে প্রস্তুত করুন।
          </p>
        </div>
        <Button
          type="button"
          onClick={handleOpenAddModal}
          className="flex items-center gap-2 px-5 py-3.5 h-auto rounded-xl bg-gradient-to-r from-purple-600 to-purple-800 hover:from-purple-700 hover:to-purple-900 text-white transition-colors font-semibold shadow-sm cursor-pointer"
        >
          <FolderPlus className="size-[18px]" />
          <span>নতুন সিলেবাস যোগ করুন</span>
        </Button>
      </div>

      {/* Classes Filter Bar (Academic Hierarchy Graph) */}
      <AcademicHierarchyGraph
        selectedType={selectedType}
        handleTypeChange={handleTypeChange}
        selectedLevel={selectedLevel}
        handleLevelChange={handleLevelChange}
        selectedClass={selectedClass}
        setSelectedClass={setSelectedClass}
        setExpandedSubjectId={setExpandedSubjectId}
        allowedClasses={allowedClasses}
        activeTypes={activeTypes}
      />

      {/* Main Content Area */}
      <div className="space-y-4">
        {loading ? (
          <div className="bg-glass rounded-2xl border shadow-sm p-16 flex flex-col items-center justify-center space-y-3">
            <Loader2 className="size-8 text-primary animate-spin" />
            <p className="text-slate-500 text-sm">
              {currentClassLabel}-এর সিলেবাস লোড হচ্ছে...
            </p>
          </div>
        ) : error ? (
          <div className="bg-glass rounded-2xl border shadow-sm p-16 text-center max-w-md mx-auto">
            <AlertCircle className="size-10 text-red-500 mb-3 mx-auto" />
            <p className="text-slate-800 font-semibold mb-1">
              সিলেবাস লোড করা যায়নি
            </p>
            <p className="text-slate-500 text-sm mb-4">{error}</p>
            <Button onClick={refetch} variant="outline">
              আবার চেষ্টা করুন
            </Button>
          </div>
        ) : syllabusList.length === 0 ? (
          <div className="bg-glass rounded-2xl border shadow-sm p-16 text-center max-w-md mx-auto">
            <Book className="size-12 text-slate-400 mb-3 mx-auto" />
            <p className="text-slate-800 font-semibold mb-1">
              কোনো সিলেবাস পাওয়া যায়নি
            </p>
            <p className="text-slate-500 text-sm">
              {currentClassLabel}-এর জন্য কোনো সিলেবাস বা বিষয় এখন পর্যন্ত যুক্ত
              করা হয়নি।
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {syllabusList.map((subject) => {
              const isExpanded = expandedSubjectId === subject._id;
              return (
                <div
                  key={subject._id}
                  className="bg-glass border rounded-2xl shadow-sm overflow-hidden transition-all duration-300 hover:shadow-md hover:bg-white/[0.60]"
                >
                  {/* Subject Title Bar */}
                  <div
                    onClick={() => toggleSubject(subject._id)}
                    className="flex justify-between items-center px-6 py-5 cursor-pointer select-none hover:bg-white/[0.04] transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="p-2.5 bg-purple-50 text-purple-700 rounded-xl shrink-0 border border-purple-200/50">
                        <BookOpen className="size-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold text-slate-800 text-lg leading-tight">
                            {subject.subjectName}
                          </h3>
                          {(!config?.versions ||
                            config.versions.length > 1) && (
                            <span
                              className={`inline-flex items-center border text-xs px-2.5 py-0.5 rounded-full font-semibold ${
                                subject.version === "English"
                                  ? "bg-purple-50 border-purple-200 text-purple-700"
                                  : "bg-purple-50 border-purple-200 text-purple-700"
                              }`}
                            >
                              {subject.version === "English"
                                ? "ইংরেজি"
                                : "বাংলা"}
                            </span>
                          )}
                          {subject.group && subject.group !== "General" && (
                            <span className="inline-flex items-center bg-purple-50 border border-purple-200/60 text-purple-700 text-xs px-2.5 py-0.5 rounded-full font-semibold">
                              {getGroupLabel(subject.group)}
                            </span>
                          )}
                          {subject.years && subject.years.length > 0 && (
                            <span className="inline-flex items-center bg-purple-50 border border-purple-200/60 text-purple-700 text-xs px-2.5 py-0.5 rounded-full font-semibold">
                              সাল: {subject.years.join(", ")}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                          {subject.chapters?.length || 0} টি অধ্যায় সংযুক্ত
                        </p>
                      </div>
                    </div>

                    <div
                      className="flex items-center gap-4"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center gap-1.5">
                        <Button
                          variant="ghost"
                          size="icon"
                          title="সম্পাদনা করুন"
                          onClick={() => handleOpenEditModal(subject)}
                          className="h-9 w-9 text-slate-600 hover:text-primary hover:bg-purple-50 rounded-lg"
                        >
                          <Edit className="size-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          title="মুছে ফেলুন"
                          onClick={() => setSyllabusToDelete(subject)}
                          className="h-9 w-9 text-red-500 hover:text-red-600 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>

                      <button
                        onClick={() => toggleSubject(subject._id)}
                        className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 transition-colors cursor-pointer"
                      >
                        <ChevronDown
                          className={`size-5 transition-transform duration-300 ${isExpanded ? "rotate-180" : ""}`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Chapters List (Accordion Content) */}
                  {isExpanded && (
                    <div className="border-t border-slate-100 bg-slate-50/40">
                      <div className="p-6 space-y-4">
                        {subject.chapters && subject.chapters.length > 0 ? (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {[...subject.chapters]
                              .sort(
                                (a, b) => a.chapterNumber - b.chapterNumber,
                              )
                              .map((chap) => (
                                <div
                                  key={chap._id || chap.chapterNumber}
                                  className="bg-white p-5 rounded-xl border border-slate-200/70 shadow-xs space-y-3"
                                >
                                  <div className="flex items-start gap-3">
                                    <span className="inline-flex items-center justify-center size-7 rounded-lg bg-primary/10 text-primary font-semibold text-xs shrink-0 mt-0.5">
                                      {chap.chapterNumber}
                                    </span>
                                    <h4 className="font-semibold text-slate-800 text-[15px] pt-0.5">
                                      {chap.chapterName}
                                    </h4>
                                  </div>

                                  <div className="pl-10 space-y-1.5">
                                    <span className="text-[12px] text-slate-500 block font-normal">
                                      টপিকসমূহ:
                                    </span>
                                    {chap.topics && chap.topics.length > 0 ? (
                                      <div className="flex flex-wrap gap-1.5">
                                        {chap.topics.map((topic, ti) => (
                                          <span
                                            key={`${topic}-${ti}`}
                                            className="inline-block bg-purple-50/70 border border-purple-100 text-purple-700 text-[11px] px-2.5 py-1 rounded-md font-normal"
                                          >
                                            #{topic}
                                          </span>
                                        ))}
                                      </div>
                                    ) : (
                                      <p className="text-xs text-slate-400 italic">
                                        কোনো টপিক সেট করা হয়নি
                                      </p>
                                    )}
                                  </div>
                                </div>
                              ))}
                          </div>
                        ) : (
                          <p className="text-slate-400 text-sm text-center italic py-4">
                            কোনো অধ্যায় পাওয়া যায়নি।
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add / Edit Syllabus Modal */}
      <Dialog
        open={isModalOpen}
        onOpenChange={(open) => {
          if (!open && !formLoading) {
            setIsModalOpen(false);
          }
        }}
      >
        <DialogContent
          from="top"
          showCloseButton={!formLoading}
          onEscapeKeyDown={(e) => {
            if (formLoading) e.preventDefault();
          }}
          className="max-w-2xl p-0 border border-slate-200 overflow-hidden bg-white shadow-2xl rounded-2xl relative font-sans"
        >
          <form
            onSubmit={handleSubmit}
            className="flex flex-col h-full max-h-[85vh]"
          >
            <DialogHeader className="bg-transparent px-6 pt-6 pb-5 border-b border-black/[0.05] relative flex flex-col space-y-0 mb-0 text-left">
              <div className="flex items-start gap-4 pr-8">
                <div className="p-2.5 bg-purple-50 border border-purple-200/60 text-primary rounded-xl shrink-0 mt-0.5 shadow-sm">
                  <FolderPlus className="size-5" />
                </div>
                <div className="space-y-1">
                  <DialogTitle className="font-semibold text-slate-800 text-[17px] tracking-tight leading-snug">
                    {editingSyllabus
                      ? "সিলেবাস সংশোধন করুন"
                      : "নতুন সিলেবাস যোগ করুন"}
                  </DialogTitle>
                  <DialogDescription className="text-slate-500 text-[13px] font-normal leading-relaxed">
                    শ্রেণী ও বিষয়ের অধীনে অধ্যায় এবং প্রতিটি অধ্যায়ের
                    সুনির্দিষ্ট টপিকসমূহ সাজিয়ে নিন।
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <div className="px-6 py-5 space-y-5 overflow-y-auto overscroll-contain flex-1 min-h-0">
              {/* Native select cascading controls for smooth mobile UX */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                {/* Type Selection */}
                <div className="space-y-2">
                  <label
                    htmlFor="syllabus-form-type"
                    className="text-xs font-medium text-slate-600 flex items-center gap-1.5"
                  >
                    <School className="size-3.5 text-primary" />
                    <span>প্রতিষ্ঠান এর ধরণ (Type)</span>
                  </label>
                  <div className="relative">
                    <select
                      id="syllabus-form-type"
                      value={formType}
                      onChange={(e) => handleFormTypeChange(e.target.value)}
                      disabled={formLoading || !!editingSyllabus}
                      className="w-full h-11 pl-3.5 pr-9 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-purple-100 focus:border-primary font-normal text-slate-700 disabled:bg-slate-50 disabled:text-slate-400 disabled:border-slate-100 disabled:cursor-not-allowed appearance-none cursor-pointer"
                    >
                      {activeTypes.map((type) => (
                        <option key={type} value={type}>
                          {TYPE_LABELS[type] || type}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="size-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                {/* Level Selection */}
                <div className="space-y-2">
                  <label
                    htmlFor="syllabus-form-level"
                    className="text-xs font-medium text-slate-600 flex items-center gap-1.5"
                  >
                    <GraduationCap className="size-3.5 text-primary" />
                    <span>শিক্ষার স্তর (Level)</span>
                  </label>
                  <div className="relative">
                    <select
                      id="syllabus-form-level"
                      value={formLevel}
                      onChange={(e) => handleFormLevelChange(e.target.value)}
                      disabled={formLoading || !!editingSyllabus}
                      className="w-full h-11 pl-3.5 pr-9 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-purple-100 focus:border-primary font-normal text-slate-700 disabled:bg-slate-50 disabled:text-slate-400 disabled:border-slate-100 disabled:cursor-not-allowed appearance-none cursor-pointer"
                    >
                      {formActiveLevels.map((level) => (
                        <option key={level} value={level}>
                          {LEVEL_LABELS[level] || level}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="size-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                {/* Class Selection */}
                <div className="space-y-2">
                  <label
                    htmlFor="syllabus-form-class"
                    className="text-xs font-medium text-slate-600 flex items-center gap-1.5"
                  >
                    <Tag className="size-3.5 text-primary" />
                    <span>শ্রেণী নির্বাচন (Class)</span>
                  </label>
                  <div className="relative">
                    <select
                      id="syllabus-form-class"
                      value={formClass}
                      onChange={(e) => setFormClass(e.target.value)}
                      disabled={formLoading || !!editingSyllabus}
                      className="w-full h-11 pl-3.5 pr-9 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-purple-100 focus:border-primary font-normal text-slate-700 disabled:bg-slate-50 disabled:text-slate-400 disabled:border-slate-100 disabled:cursor-not-allowed appearance-none cursor-pointer"
                    >
                      {formActiveClasses.map((cls) => (
                        <option key={cls.value} value={cls.value}>
                          {cls.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="size-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                {/* Version Selection */}
                <div className="space-y-2">
                  <label className="text-xs font-medium text-slate-600 flex items-center gap-1.5">
                    <Globe className="size-3.5 text-primary" />
                    <span>
                      ভার্সন (Version) <span className="text-primary">*</span>
                    </span>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { value: "Bangla", label: "বাংলা" },
                      { value: "English", label: "ইংরেজি" },
                      { value: "Madrasah", label: "মাদ্রাসা" },
                    ]
                      .filter((ver) => {
                        if (
                          config?.versions &&
                          !config.versions.includes(ver.value)
                        ) {
                          return false;
                        }
                        if (formType === "Madrasah") {
                          return ver.value === "Madrasah";
                        }
                        return ver.value !== "Madrasah";
                      })
                      .map((ver) => {
                        const isSelected = formVersion === ver.value;
                        return (
                          <label
                            key={ver.value}
                            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-normal select-none h-11 ${
                              editingSyllabus
                                ? "pointer-events-none"
                                : "cursor-pointer"
                            } ${
                              isSelected
                                ? "bg-primary border-primary text-white shadow-xs"
                                : "bg-white border-slate-200 text-slate-600 hover:border-purple-300 hover:text-primary"
                            } ${
                              editingSyllabus && !isSelected ? "opacity-50" : ""
                            }`}
                          >
                            <input
                              type="radio"
                              name="formVersion"
                              checked={isSelected}
                              onChange={() => setFormVersion(ver.value)}
                              disabled={formLoading || !!editingSyllabus}
                              className="sr-only"
                            />
                            {ver.label}
                          </label>
                        );
                      })}
                  </div>
                </div>

                {/* Subject Selection (Native Select for zero mobile scroll lag) */}
                <div className="space-y-2 sm:col-span-2">
                  <label
                    htmlFor="syllabus-form-subject"
                    className="text-xs font-medium text-slate-600 flex items-center gap-1.5"
                  >
                    <BookOpen className="size-3.5 text-primary" />
                    <span>বিষয় নির্বাচন (Subject)</span>
                  </label>
                  <div className="relative">
                    <select
                      id="syllabus-form-subject"
                      value={formSubjectId || ""}
                      onChange={handleSubjectSelectChange}
                      disabled={
                        formLoading || !!editingSyllabus || subjectsLoading
                      }
                      className="w-full h-11 pl-3.5 pr-9 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-purple-100 focus:border-primary font-normal text-slate-700 disabled:bg-slate-50 disabled:text-slate-400 disabled:border-slate-100 disabled:cursor-not-allowed appearance-none cursor-pointer"
                    >
                      {subjectsLoading ? (
                        <option value="">লোড হচ্ছে...</option>
                      ) : editingSyllabus ? (
                        <option value={formSubjectId || ""}>
                          {formSubject}
                        </option>
                      ) : formSubjects.length === 0 ? (
                        <option value="">
                          কোনো বিষয় পাওয়া যায়নি। প্রথমে সাবজেক্ট সেটআপ করুন।
                        </option>
                      ) : (
                        <>
                          <option value="">বিষয় নির্বাচন করুন</option>
                          {formSubjects.map((sub) => (
                            <option key={sub._id} value={sub._id}>
                              {sub.subjectName}
                            </option>
                          ))}
                        </>
                      )}
                    </select>
                    {subjectsLoading ? (
                      <Loader2 className="size-4 text-primary animate-spin pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                    ) : (
                      <ChevronDown className="size-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                    )}
                  </div>
                </div>
              </div>

              {/* Selected Subject info preview */}
              {formSubject && (
                <div className="p-4 rounded-xl border border-purple-100 bg-purple-50/30 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-semibold">
                  <div>
                    <span className="text-slate-500 flex items-center gap-1 uppercase text-[10px] tracking-wider mb-1.5">
                      <Hash className="size-3 text-slate-400" />
                      <span>বিষয় কোড</span>
                    </span>
                    <span className="text-slate-800 font-semibold bg-white px-2.5 py-1 rounded-lg border border-slate-200 inline-block font-mono">
                      {formSubjectCode || "কোড নেই"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 flex items-center gap-1 uppercase text-[10px] tracking-wider mb-1.5">
                      <Layers className="size-3 text-primary" />
                      <span>বিভাগ / গ্রুপ</span>
                    </span>
                    <span className="text-purple-700 font-semibold bg-purple-50 border border-purple-200/60 px-2.5 py-1 rounded-lg inline-block">
                      {getGroupLabel(formGroup) || "সাধারণ"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 flex items-center gap-1 uppercase text-[10px] tracking-wider mb-1.5">
                      <Calendar className="size-3 text-primary" />
                      <span>সক্রিয় শিক্ষাবর্ষ</span>
                    </span>
                    <div className="flex flex-wrap gap-1 mt-0.5">
                      {formYears.map((yr) => (
                        <span
                          key={yr}
                          className="bg-purple-50 text-purple-700 font-semibold px-2 py-0.5 rounded border border-purple-100"
                        >
                          {yr}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Chapters Dynamic Fields */}
              <div className="space-y-4 pt-2">
                <div className="flex justify-between items-center border-b border-slate-200/60 pb-3">
                  <h4 className="font-semibold text-slate-800 text-base flex items-center gap-2">
                    <ListOrdered className="size-5 text-primary" />
                    <span>অধ্যায় ও টপিকসমূহ</span>
                  </h4>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAddChapterField}
                    disabled={formLoading}
                    className="flex items-center gap-2 text-primary hover:bg-purple-50 rounded-xl border border-purple-200 hover:border-purple-400 py-2 px-3.5 text-xs font-normal cursor-pointer"
                  >
                    <Plus className="size-4" />
                    <span>অধ্যায় যোগ করুন</span>
                  </Button>
                </div>

                {/* Single scroll container (no nested max-h overflow-y-auto trap) */}
                <div className="space-y-4">
                  {formChapters.map((chap, index) => (
                    <SyllabusChapterRow
                      key={chap._localKey || index}
                      chapter={chap}
                      index={index}
                      disabled={formLoading}
                      onFieldChange={handleChapterFieldChange}
                      onRemove={handleRemoveChapterField}
                    />
                  ))}
                </div>
              </div>
            </div>

            <DialogFooter className="bg-slate-50/70 px-6 py-3.5 border-t border-slate-100/85 flex flex-col-reverse sm:flex-row justify-end gap-2.5 mt-0">
              <DialogClose asChild>
                <ModalCancelButton disabled={formLoading}>
                  বাতিল করুন
                </ModalCancelButton>
              </DialogClose>
              <ModalSubmitButton type="submit" disabled={formLoading}>
                {formLoading ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    সংরক্ষণ হচ্ছে...
                  </>
                ) : (
                  "সংরক্ষণ করুন"
                )}
              </ModalSubmitButton>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Alert Dialog */}
      <AlertDialog
        open={!!syllabusToDelete}
        onOpenChange={(open) => {
          if (!open && !deletePending) {
            setSyllabusToDelete(null);
          }
        }}
      >
        <AlertDialogPopup>
          <AlertDialogHeader>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 mb-3">
              <Trash2 className="h-6 w-6 text-red-600" />
            </div>
            <AlertDialogTitle className="text-center font-semibold text-slate-900 text-base">
              আপনি কি নিশ্চিত?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-center text-slate-500 text-xs mt-1.5 leading-relaxed">
              আপনি কি নিশ্চিত যে আপনি{" "}
              <strong>
                {syllabusToDelete?.subjectName} ({currentClassLabel})
              </strong>{" "}
              বিষয়ের সম্পূর্ণ সিলেবাসটি স্থায়ীভাবে মুছে ফেলতে চান? এটি আর
              পুনরুদ্ধার করা যাবে না।
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              className="w-full sm:w-auto text-xs"
              disabled={deletePending}
              onClick={() => {
                if (!deletePending) {
                  setSyllabusToDelete(null);
                }
              }}
            >
              না, বাতিল করুন
            </AlertDialogCancel>
            <AlertDialogAction
              className="w-full sm:w-auto bg-red-600 hover:bg-red-700 text-white text-xs font-semibold flex items-center justify-center gap-2"
              disabled={deletePending}
              onClick={async (e) => {
                e.preventDefault();
                if (syllabusToDelete) {
                  try {
                    await handleDelete();
                  } catch {
                    // Handled in mutation
                  }
                }
              }}
            >
              {deletePending ? (
                <>
                  <Loader2 className="size-4 animate-spin text-white" />
                  মুছে ফেলা হচ্ছে...
                </>
              ) : (
                "হ্যাঁ, মুছে ফেলুন"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogPopup>
      </AlertDialog>
    </div>
  );
}
