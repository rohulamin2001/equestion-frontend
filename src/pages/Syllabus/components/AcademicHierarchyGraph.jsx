import { BookOpen, ChevronRight, GraduationCap, School, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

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
    activeBg: "bg-primary border-primary text-white shadow-sm",
  },
  College: {
    bg: "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 shadow-xs",
    activeBg: "bg-primary border-primary text-white shadow-sm",
  },
  Madrasah: {
    bg: "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 shadow-xs",
    activeBg: "bg-emerald-600 border-emerald-600 text-white shadow-sm",
  },
};

const getBezierPath = (c) => {
  if (!c) return "";
  const dx = c.x2 - c.x1;
  const cx1 = c.x1 + dx * 0.5;
  const cy1 = c.y1;
  const cx2 = c.x1 + dx * 0.5;
  const cy2 = c.y2;
  return `M ${c.x1} ${c.y1} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${c.x2} ${c.y2}`;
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
  const [svgPaths, setSvgPaths] = useState({
    inactivePaths: [],
    typeToLevel: null,
    levelToClass: null,
  });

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

  // Measure SVG connector coordinates only on desktop (md+) inside an effect (no render-time reflow)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const desktopMq = window.matchMedia("(min-width: 768px)");

    const updateCoords = () => {
      if (!desktopMq.matches) return;
      const svgEl = document.getElementById("hierarchy-svg");
      if (!svgEl) return;

      const svgRect = svgEl.getBoundingClientRect();
      const inactivePaths = [];

      for (const type of activeTypes) {
        const typeEl = document.getElementById(`node-type-${type}`);
        if (!typeEl) continue;
        const typeRect = typeEl.getBoundingClientRect();
        const x1 = typeRect.right - svgRect.left;
        const y1 = typeRect.top + typeRect.height / 2 - svgRect.top;

        const relatedLevels = Array.from(
          new Set(
            allowedClasses.filter((c) => c.type === type).map((c) => c.level),
          ),
        );

        for (const lvl of relatedLevels) {
          if (selectedType === type && selectedLevel === lvl) continue;
          const lvlEl = document.getElementById(`node-level-${lvl}`);
          if (!lvlEl) continue;
          const lvlRect = lvlEl.getBoundingClientRect();
          inactivePaths.push({
            key: `${type}-${lvl}`,
            d: getBezierPath({
              x1,
              y1,
              x2: lvlRect.left - svgRect.left,
              y2: lvlRect.top + lvlRect.height / 2 - svgRect.top,
            }),
          });
        }
      }

      const typeEl = document.getElementById(`node-type-${selectedType}`);
      const levelEl = document.getElementById(`node-level-${selectedLevel}`);
      const classEl = document.getElementById(`node-class-${selectedClass}`);

      let typeToLevel = null;
      let levelToClass = null;

      if (typeEl && levelEl) {
        const typeRect = typeEl.getBoundingClientRect();
        const levelRect = levelEl.getBoundingClientRect();
        typeToLevel = {
          x1: typeRect.right - svgRect.left,
          y1: typeRect.top + typeRect.height / 2 - svgRect.top,
          x2: levelRect.left - svgRect.left,
          y2: levelRect.top + levelRect.height / 2 - svgRect.top,
        };
      }

      if (levelEl && classEl) {
        const levelRect = levelEl.getBoundingClientRect();
        const classRect = classEl.getBoundingClientRect();
        levelToClass = {
          x1: levelRect.right - svgRect.left,
          y1: levelRect.top + levelRect.height / 2 - svgRect.top,
          x2: classRect.left - svgRect.left,
          y2: classRect.top + classRect.height / 2 - svgRect.top,
        };
      }

      setSvgPaths({ inactivePaths, typeToLevel, levelToClass });
    };

    const rafId = window.requestAnimationFrame(updateCoords);
    window.addEventListener("resize", updateCoords);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", updateCoords);
    };
  }, [
    selectedType,
    selectedLevel,
    selectedClass,
    allowedClasses,
    activeTypes,
    activeLevels.length,
    classesForLevel.length,
  ]);

  const activeColor = TYPE_COLORS[selectedType] || TYPE_COLORS.School;

  return (
    <div className="relative w-full bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-6 overflow-hidden font-sans">
      {/* Background SVG for Connecting Lines (desktop md+ only) */}
      <svg
        id="hierarchy-svg"
        className="absolute inset-0 size-full pointer-events-none hidden md:block z-0"
      >
        <defs>
          <linearGradient id="glow-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#900EB0" />
            <stop offset="50%" stopColor="#B010CA" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>
        </defs>

        {svgPaths.inactivePaths.map((item) => (
          <path
            key={item.key}
            d={item.d}
            fill="none"
            stroke="rgba(0,0,0,0.07)"
            strokeWidth="2"
          />
        ))}

        {svgPaths.typeToLevel && (
          <>
            <path
              d={getBezierPath(svgPaths.typeToLevel)}
              fill="none"
              stroke="url(#glow-grad)"
              strokeWidth="5"
              opacity="0.25"
            />
            <path
              d={getBezierPath(svgPaths.typeToLevel)}
              fill="none"
              stroke="url(#glow-grad)"
              strokeWidth="2.5"
            />
          </>
        )}

        {svgPaths.levelToClass && (
          <>
            <path
              d={getBezierPath(svgPaths.levelToClass)}
              fill="none"
              stroke="url(#glow-grad)"
              strokeWidth="5"
              opacity="0.25"
            />
            <path
              d={getBezierPath(svgPaths.levelToClass)}
              fill="none"
              stroke="url(#glow-grad)"
              strokeWidth="2.5"
            />
          </>
        )}
      </svg>

      {/* Main Hierarchy Layout Grid */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 items-start">
        {/* Column 1: Institution Type */}
        <div className="space-y-3 sm:space-y-4">
          <h4 className="text-xs font-semibold text-slate-500 pl-1 flex items-center gap-1.5 font-sans">
            <span className="size-2 rounded-full bg-primary" />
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
                  id={`node-type-${type}`}
                  key={type}
                  onClick={() => handleTypeChange(type)}
                  className={`p-3.5 sm:p-4 rounded-2xl border text-left flex items-center justify-between transition-colors cursor-pointer ${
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
            <span className="size-2 rounded-full bg-purple-500" />
            শিক্ষার স্তর (Level)
          </h4>
          <div className="flex flex-col gap-2.5 sm:gap-3">
            {activeLevels.map((level) => {
              const isActive = selectedLevel === level;
              return (
                <button
                  type="button"
                  id={`node-level-${level}`}
                  key={level}
                  onClick={() => handleLevelChange(level)}
                  className={`p-3.5 sm:p-4 rounded-2xl border text-left flex items-center justify-between transition-colors cursor-pointer ${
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
            <span className="size-2 rounded-full bg-emerald-500" />
            শ্রেণী নির্বাচন (Class)
          </h4>
          <div className="p-4 sm:p-5 rounded-2xl border border-slate-200/70 bg-slate-50/60 min-h-[110px] flex items-center justify-center">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 w-full">
              {classesForLevel.map((cls) => {
                const isActive = selectedClass === cls.value;
                return (
                  <button
                    type="button"
                    id={`node-class-${cls.value}`}
                    key={cls.value}
                    onClick={() => {
                      setSelectedClass(cls.value);
                      setExpandedSubjectId(null);
                    }}
                    className={`p-3 py-3 rounded-xl text-center text-xs font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? "bg-emerald-600 border border-emerald-600 text-white shadow-xs"
                        : "bg-white border border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50"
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
