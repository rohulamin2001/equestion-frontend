import { memo } from "react";
import { PREDEFINED_CATEGORIES } from "../hook/useSubjectSetup";

/**
 * Memoized 57-category checkbox grid preventing unnecessary re-renders
 * while typing into subject name, code, total marks, or year inputs.
 */
function CategoryPickerGridComponent({
  selectedCategories = [],
  isEnglish = false,
  disabled = false,
  onToggle,
  compact = false,
}) {
  const paddingClass = compact ? "px-3 py-2" : "px-3 py-2.5";

  return (
    <div className="grid grid-cols-2 gap-2">
      {PREDEFINED_CATEGORIES.map((cat) => {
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
  );
}

const CategoryPickerGrid = memo(CategoryPickerGridComponent);
export default CategoryPickerGrid;
