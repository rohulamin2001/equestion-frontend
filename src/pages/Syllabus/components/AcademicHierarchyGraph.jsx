import { BookOpen, ChevronRight, GraduationCap, School, Sparkles } from "lucide-react";
import { useMemo } from "react";

const TYPE_LABELS = {
  School: "স্কুল (School)",
  College: "কলেজ (College)",
  Madrasah: "মাদ্রাসা (Madrasah)",
};

const LEVEL_LABELS = {
  Primary: "প্রাথমিক (Primary)",
  Secondary: "মাধ্যমিক (Secondary)",
  "Higher Secondary": "উচ্চমাধ্যমিক",
  Ebtedayee: "ইবতেদায়ী (Ebtedayee)",
  Dakhil: "দাখিল (Dakhil)",
  Alim: "আলিম (Alim)",
};

const TYPE_ICONS = {
  School: School,
  College: GraduationCap,
  Madrasah: BookOpen,
};

const TYPE_COLORS = {
  School: {
    bg: "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 shadow-xs",
    activeBg: "bg-indigo-600 border-indigo-600 text-white shadow-sm",
    dot: "bg-indigo-600",
  },
  College: {
    bg: "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 shadow-xs",
    activeBg: "bg-primary border-primary text-white shadow-sm",
    dot: "bg-primary",
  },
  Madrasah: {
    bg: "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 shadow-xs",
    activeBg: "bg-emerald-600 border-emerald-600 text-white shadow-sm",
    dot: "bg-emerald-600",
  },
};

export default function AcademicHierarchyGraph({
  selectedType,
  handleTypeChange,
  selectedLevel,
  handleLevelChange,
  selectedClass,
  setSelectedClass,
  setExpandedSubjectId,
  allowedClasses = [],
  activeTypes = [],
}) {
  const activeLevels = useMemo(
    () =>
      Array.from(
        new Set(
          allowedClasses
            .filter((c) => c.type === selectedType)
            .map((c) => c.level),
        ),
      ),
    [allowedClasses, selectedType],
  );

  const classesForLevel = useMemo(
    () =>
      allowedClasses.filter(
        (c) => c.type === selectedType && c.level === selectedLevel,
      ),
    [allowedClasses, selectedType, selectedLevel],
  );

  const activeColor = TYPE_COLORS[selectedType] || TYPE_COLORS.School;

  return (
    <div className="w-full bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-sm font-sans">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 items-start">
        {/* Column 1: Institution Type */}
        <div className="space-y-3 sm:space-y-4">
          <h4 className="text-xs font-semibold text-slate-500 pl-1 flex items-center gap-1.5 font-sans">
            <span className={`size-2 rounded-full ${activeColor.dot}`} />
            প্রতিষ্ঠানের ধরণ (Type)
          </h4>
          <div className="flex flex-col gap-2.5 sm:gap-3">
            {activeTypes.map((type) => {
              const IconComp = TYPE_ICONS[type] || School;
              const isActive = selectedType === type;
              const colStyle = TYPE_COLORS[type] || TYPE_COLORS.School;

              return (
                <button
                  type="button"
                  key={type}
                  onClick={() => handleTypeChange(type)}
                  className={`p-3.5 sm:p-4 rounded-2xl border text-left flex items-center justify-between cursor-pointer ${
                    isActive ? colStyle.activeBg : colStyle.bg
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-2.5 rounded-xl ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      <IconComp className="size-5" />
                    </div>
                    <div>
                      <span
                        className={`font-semibold text-[14px] font-sans block ${
                          isActive ? "text-white" : "text-slate-800"
                        }`}
                      >
                        {TYPE_LABELS[type] || type}
                      </span>
                      <span
                        className={`text-[11px] ${
                          isActive ? "text-white/85" : "text-slate-500"
                        }`}
                      >
                        সিলেক্ট করতে ট্যাপ করুন
                      </span>
                    </div>
                  </div>
                  {isActive && (
                    <ChevronRight className="size-4 text-white hidden md:block" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Column 2: Academic Level */}
        <div className="space-y-3 sm:space-y-4">
          <h4 className="text-xs font-semibold text-slate-500 pl-1 flex items-center gap-1.5 font-sans">
            <span className={`size-2 rounded-full ${activeColor.dot}`} />
            শিক্ষার স্তর (Level)
          </h4>
          <div className="flex flex-col gap-2.5 sm:gap-3">
            {activeLevels.map((level) => {
              const isActive = selectedLevel === level;
              return (
                <button
                  type="button"
                  key={level}
                  onClick={() => handleLevelChange(level)}
                  className={`p-3.5 sm:p-4 rounded-2xl border text-left flex items-center justify-between cursor-pointer ${
                    isActive
                      ? activeColor.activeBg
                      : "bg-white border-slate-200 text-slate-700 hover:border-purple-300 hover:bg-slate-50 shadow-xs"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`size-2.5 rounded-full ${
                        isActive ? "bg-white" : "bg-slate-300"
                      }`}
                    />
                    <span
                      className={`font-semibold text-[14px] font-sans ${
                        isActive ? "text-white" : "text-slate-800"
                      }`}
                    >
                      {LEVEL_LABELS[level] || level}
                    </span>
                  </div>
                  {isActive && (
                    <ChevronRight className="size-4 text-white hidden md:block" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Column 3: Class Selection */}
        <div className="space-y-3 sm:space-y-4">
          <h4 className="text-xs font-semibold text-slate-500 pl-1 flex items-center gap-1.5 font-sans">
            <span className={`size-2 rounded-full ${activeColor.dot}`} />
            শ্রেণী নির্বাচন (Class)
          </h4>
          <div className="p-4 sm:p-5 rounded-2xl border border-slate-200/70 bg-slate-50/60 min-h-[110px] flex items-center justify-center">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 w-full">
              {classesForLevel.map((cls) => {
                const isActive = selectedClass === cls.value;
                return (
                  <button
                    type="button"
                    key={cls.value}
                    onClick={() => {
                      setSelectedClass(cls.value);
                      setExpandedSubjectId(null);
                    }}
                    className={`p-3 py-3 rounded-xl border text-center text-xs font-semibold cursor-pointer ${
                      isActive
                        ? activeColor.activeBg
                        : "bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex flex-col items-center gap-1">
                      {isActive && (
                        <Sparkles className="size-3 text-white/90" />
                      )}
                      <span className="font-semibold">{cls.label}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
