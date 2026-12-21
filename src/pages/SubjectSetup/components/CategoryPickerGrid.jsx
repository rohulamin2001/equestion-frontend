import {
  BANGLA_ONLY_CATEGORY_VALUES,
  ENGLISH_ONLY_CATEGORY_VALUES,
} from "@/constants/categories";
import { ChevronDown, ChevronUp } from "lucide-react";
import { memo, useMemo, useState } from "react";
import { PREDEFINED_CATEGORIES } from "../hook/useSubjectSetup";

const BANGLA_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
const toBanglaDigits = (val) =>
  String(val).replace(/\d/g, (d) => BANGLA_DIGITS[Number(d)]);

/**
 * Memoized category checkbox grid showing only context-relevant categories
 * (Bangla/standard vs English) with a toggle button to reveal all 57 categories.
 * Already-selected categories always remain visible so they can be unchecked.
 */
function CategoryPickerGridComponent({
  selectedCategories = [],
  isEnglish = false,
  isEnglishCourse = false,
  hideBanglaOnly = false,
  disabled = false,
  onToggle,
  compact = false,
}) {
  const [showAll, setShowAll] = useState(false);
  const paddingClass = compact ? "px-3 py-2" : "px-3 py-2.5";

  const { visibleCategories, hiddenCount } = useMemo(() => {
    const filtered = PREDEFINED_CATEGORIES.filter((cat) => {
      if (showAll) return true;
      if (selectedCategories.includes(cat.value)) return true;
      if (!isEnglishCourse && ENGLISH_ONLY_CATEGORY_VALUES.has(cat.value)) {
        return false;
      }
      if (hideBanglaOnly && BANGLA_ONLY_CATEGORY_VALUES.has(cat.value)) {
        return false;
      }
      return true;
    });
    return {
      visibleCategories: filtered,
      hiddenCount: Math.max(0, PREDEFINED_CATEGORIES.length - filtered.length),
    };
  }, [hideBanglaOnly, isEnglishCourse, selectedCategories, showAll]);

  const canToggle = showAll || hiddenCount > 0;

  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-2 gap-2">
        {visibleCategories.map((cat) => {
          const isChecked = selectedCategories.includes(cat.value);
          const displayLabel = isEnglish
            ? cat.englishLabel || cat.label
            : cat.label;

          return (
            <label
              key={cat.value}
              className={`flex items-center gap-2.5 ${paddingClass} rounded-xl border text-xs font-semibold cursor-pointer select-none transition-colors duration-150 ${
                isChecked
                  ? "bg-purple-50 border-purple-300 text-purple-700"
                  : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
              }`}
            >
              <span
                className={`size-4 rounded-md border flex items-center justify-center flex-shrink-0 ${
                  isChecked
                    ? "bg-primary border-primary"
                    : "bg-white border-slate-300"
                }`}
              >
                {isChecked && (
                  <svg
                    className="size-2.5 text-white"
                    viewBox="0 0 10 10"
                    fill="none"
                  >
                    <path
                      d="M1.5 5L4 7.5L8.5 2.5"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </span>
              <input
                type="checkbox"
                checked={isChecked}
                onChange={() => onToggle(cat.value)}
                disabled={disabled}
                className="sr-only"
              />
              <span className="leading-tight">{displayLabel}</span>
            </label>
          );
        })}
      </div>

      {canToggle && (
        <button
          type="button"
          onClick={() => setShowAll((prev) => !prev)}
          className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 hover:bg-purple-50 hover:border-purple-300 text-xs font-medium text-slate-600 hover:text-primary transition-colors cursor-pointer"
        >
          {showAll ? (
            <>
              <ChevronUp className="size-3.5" />
              <span>শুধু প্রাসঙ্গিক ক্যাটাগরি দেখান</span>
            </>
          ) : (
            <>
              <ChevronDown className="size-3.5" />
              <span>
                সব ক্যাটাগরি দেখান (+{toBanglaDigits(hiddenCount)}টি / মোট{" "}
                {toBanglaDigits(PREDEFINED_CATEGORIES.length)}টি)
              </span>
            </>
          )}
        </button>
      )}
    </div>
  );
}

const CategoryPickerGrid = memo(CategoryPickerGridComponent);
export default CategoryPickerGrid;
