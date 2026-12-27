import { NativeSelect } from "@/components/ui/native-select";
import {
  BANGLA_ONLY_CATEGORY_VALUES,
  ENGLISH_ONLY_CATEGORY_VALUES,
} from "@/constants/categories";
import {
  MAX_OR_OPTIONS_PER_SLOT,
  getOptionLetter,
  getSlotAllCategories,
  getSlotOrOptions,
  moveSequenceSlot,
} from "@/utils/categorySequenceUtils";
import {
  ArrowDown,
  ArrowUp,
  ListOrdered,
  Plus,
  X,
} from "lucide-react";
import { memo, useMemo, useState } from "react";
import { PREDEFINED_CATEGORIES } from "../hook/useSubjectSetup";

const BANGLA_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
const toBanglaDigits = (val) =>
  String(val).replace(/\d/g, (d) => BANGLA_DIGITS[Number(d)]);

function getCategoryLabel(key, isEnglish) {
  const found = PREDEFINED_CATEGORIES.find((c) => c.value === key);
  if (!found) return key;
  return isEnglish ? found.englishLabel || found.label : found.label;
}

/**
 * Interactive ordered list & multi-option OR-group builder placed under CategoryPickerGrid.
 * Action buttons on each row: [↑] [↓] [+] [×]
 * Clicking [+] reveals the "অথবা যোগ করুন" panel below that slot so admins can add
 * 2, 3, 4, or more OR alternatives (ক অথবা খ অথবা গ অথবা ঘ ...).
 */
function CategorySequenceEditorComponent({
  sequence = [],
  onChange,
  isEnglish = false,
  isEnglishCourse = false,
  hideBanglaOnly = false,
  disabled = false,
}) {
  const [openOrPanelIndex, setOpenOrPanelIndex] = useState(null);
  const [showSelectForIndex, setShowSelectForIndex] = useState(null);
  const [pendingOrValue, setPendingOrValue] = useState("");

  const orOptionsCatalog = useMemo(() => {
    const used = new Set();
    sequence.forEach((s) => {
      getSlotAllCategories(s).forEach((c) => used.add(c));
    });
    return PREDEFINED_CATEGORIES.filter((cat) => {
      if (used.has(cat.value)) return true;
      if (!isEnglishCourse && ENGLISH_ONLY_CATEGORY_VALUES.has(cat.value)) {
        return false;
      }
      if (hideBanglaOnly && BANGLA_ONLY_CATEGORY_VALUES.has(cat.value)) {
        return false;
      }
      return true;
    });
  }, [hideBanglaOnly, isEnglishCourse, sequence]);

  const handleTogglePlus = (index) => {
    if (openOrPanelIndex === index) {
      setOpenOrPanelIndex(null);
      setShowSelectForIndex(null);
      setPendingOrValue("");
    } else {
      setOpenOrPanelIndex(index);
      setShowSelectForIndex(null);
      setPendingOrValue("");
    }
  };

  const handleAddOrOption = (index, orVal) => {
    const trimmed = String(orVal || "").trim();
    if (!trimmed) return;
    const next = sequence.map((slot, idx) => {
      if (idx !== index) return slot;
      const existing = getSlotOrOptions(slot);
      if (existing.length >= MAX_OR_OPTIONS_PER_SLOT) return slot;
      const updated = [...existing, trimmed];
      return {
        primary: slot.primary,
        orWith: updated[0] || null,
        orOptions: updated,
      };
    });
    onChange(next);
    setPendingOrValue("");
  };

  const handleRemoveOrOption = (slotIndex, orIdx) => {
    const next = sequence.map((slot, idx) => {
      if (idx !== slotIndex) return slot;
      const updated = getSlotOrOptions(slot).filter((_, i) => i !== orIdx);
      return {
        primary: slot.primary,
        orWith: updated[0] || null,
        orOptions: updated,
      };
    });
    onChange(next);
  };

  const handleRemoveSlot = (index) => {
    const slot = sequence[index];
    if (!slot) return;
    const existingOr = getSlotOrOptions(slot);
    if (existingOr.length > 0) {
      const [promotedPrimary, ...restOr] = existingOr;
      const next = sequence.map((item, idx) =>
        idx === index
          ? {
              primary: promotedPrimary,
              orWith: restOr[0] || null,
              orOptions: restOr,
            }
          : item,
      );
      onChange(next);
    } else {
      onChange(sequence.filter((_, idx) => idx !== index));
      if (openOrPanelIndex === index) {
        setOpenOrPanelIndex(null);
        setShowSelectForIndex(null);
      }
    }
  };

  const handleMove = (index, delta) => {
    onChange(moveSequenceSlot(sequence, index, delta));
    setOpenOrPanelIndex(null);
    setShowSelectForIndex(null);
    setPendingOrValue("");
  };

  return (
    <div className="bg-slate-50/75 border border-slate-200/80 rounded-2xl p-3 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
          <ListOrdered className="size-3.5 text-primary shrink-0" />
          <span>সিরিয়াল ও ‘অথবা’ সেটআপ</span>
        </span>
        <span className="text-[11px] font-normal text-slate-500">
          ↑↓ ক্রম • + দিয়ে একাধিক ‘অথবা’ যুক্ত করুন
        </span>
      </div>

      {sequence.length === 0 ? (
        <p className="text-xs font-normal text-slate-400 bg-white border border-dashed border-slate-200 rounded-xl px-3 py-3 text-center">
          উপরে থেকে ক্যাটাগরি নির্বাচন করলে এখানে সিরিয়াল ও ‘অথবা’ সাজানো যাবে।
        </p>
      ) : (
        <div className="space-y-1.5">
          {sequence.map((slot, index) => {
            const isFirst = index === 0;
            const isLast = index === sequence.length - 1;
            const orList = getSlotOrOptions(slot);
            const primaryLabel = getCategoryLabel(slot.primary, isEnglish);
            const isPanelOpen = openOrPanelIndex === index;
            const isSelectOpen = showSelectForIndex === index;
            const nextLetter = getOptionLetter(orList.length + 1);
            const canAddMore = orList.length < MAX_OR_OPTIONS_PER_SLOT;

            return (
              <div
                key={`${slot.primary}-${index}`}
                className="bg-white border border-slate-200/80 rounded-xl px-2.5 sm:px-3 py-2 space-y-2"
              >
                {/* Row Header: serial + primary + OR chips + [↑] [↓] [+] [×] */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0 flex-wrap flex-1">
                    <span className="text-xs font-normal text-slate-500 tabular-nums shrink-0 w-5">
                      {toBanglaDigits(index + 1)}।
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-purple-50 text-primary border border-purple-200/70 text-xs font-normal min-w-0">
                      {orList.length > 0 && (
                        <span className="text-[11px] text-purple-600 shrink-0">
                          (ক)
                        </span>
                      )}
                      <span className="truncate">{primaryLabel}</span>
                    </span>

                    {orList.map((orCat, orIdx) => (
                      <span
                        key={`${orCat}-${orIdx}`}
                        className="inline-flex items-center gap-1 flex-wrap"
                      >
                        <span className="text-[11px] font-normal text-amber-700 px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200/70 shrink-0">
                          অথবা
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200/70 text-xs font-normal min-w-0">
                          <span className="text-[11px] text-indigo-600 shrink-0">
                            ({getOptionLetter(orIdx + 1)})
                          </span>
                          <span className="truncate">
                            {getCategoryLabel(orCat, isEnglish)}
                          </span>
                          <button
                            type="button"
                            disabled={disabled}
                            onClick={() => handleRemoveOrOption(index, orIdx)}
                            title="এই অথবা অপশনটি সরান"
                            aria-label="এই অথবা অপশনটি সরান"
                            className="ml-0.5 text-indigo-400 hover:text-rose-600 cursor-pointer disabled:opacity-40"
                          >
                            <X className="size-3" />
                          </button>
                        </span>
                      </span>
                    ))}
                  </div>

                  {/* Controls: ↑ ↓ + × */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={disabled || isFirst}
                      onClick={() => handleMove(index, -1)}
                      title="উপরে নিন"
                      aria-label="উপরে নিন"
                      className="size-6 rounded-lg border border-slate-200 bg-slate-50 hover:bg-purple-50 hover:border-purple-200 text-slate-600 hover:text-primary flex items-center justify-center cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                    >
                      <ArrowUp className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={disabled || isLast}
                      onClick={() => handleMove(index, 1)}
                      title="নিচে নিন"
                      aria-label="নিচে নিন"
                      className="size-6 rounded-lg border border-slate-200 bg-slate-50 hover:bg-purple-50 hover:border-purple-200 text-slate-600 hover:text-primary flex items-center justify-center cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                    >
                      <ArrowDown className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={disabled || !canAddMore}
                      onClick={() => handleTogglePlus(index)}
                      title="একাধিক অথবা যোগ করুন"
                      aria-label="একাধিক অথবা যোগ করুন"
                      className={`size-6 rounded-lg border flex items-center justify-center cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                        isPanelOpen
                          ? "border-purple-300 bg-purple-100 text-primary"
                          : "border-slate-200 bg-slate-50 hover:bg-amber-50 hover:border-amber-300 text-slate-600 hover:text-amber-800"
                      }`}
                    >
                      <Plus className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => handleRemoveSlot(index)}
                      title="স্লট সরান"
                      aria-label="স্লট সরান"
                      className="size-6 rounded-lg border border-slate-200 bg-slate-50 hover:bg-rose-50 hover:border-rose-200 text-slate-500 hover:text-rose-600 flex items-center justify-center cursor-pointer disabled:opacity-35"
                    >
                      <X className="size-3.5" />
                    </button>
                  </div>
                </div>

                {/* Expanded Panel triggered by [+] button */}
                {isPanelOpen && (
                  <div className="pl-6 pt-1.5 border-t border-slate-100 space-y-2">
                    {!isSelectOpen ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={disabled || !canAddMore}
                          onClick={() => setShowSelectForIndex(index)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-dashed border-amber-300 bg-amber-50/70 hover:bg-amber-100/70 text-xs font-normal text-amber-800 cursor-pointer disabled:opacity-40"
                        >
                          <Plus className="size-3.5" />
                          <span>অথবা যোগ করুন</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenOrPanelIndex(null);
                            setShowSelectForIndex(null);
                          }}
                          className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-xs font-normal text-slate-600 hover:bg-slate-50 cursor-pointer"
                        >
                          বন্ধ করুন
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-1.5">
                          <NativeSelect
                            size="sm"
                            aria-label={`অথবা (${nextLetter}) ক্যাটাগরি নির্বাচন করুন`}
                            value={pendingOrValue}
                            disabled={disabled || !canAddMore}
                            onChange={(e) => {
                              const val = e.target.value;
                              if (val) {
                                handleAddOrOption(index, val);
                              }
                            }}
                            className="text-xs"
                          >
                            <option value="">
                              অথবা ({nextLetter}) নির্বাচন করুন (একাধিক যোগ করা যাবে)...
                            </option>
                            <option value={slot.primary}>
                              {primaryLabel} (একই ক্যাটাগরি — যেমন: পত্র অথবা পত্র)
                            </option>
                            {orOptionsCatalog
                              .filter((cat) => cat.value !== slot.primary)
                              .map((cat) => (
                                <option key={cat.value} value={cat.value}>
                                  {isEnglish
                                    ? cat.englishLabel || cat.label
                                    : cat.label}
                                </option>
                              ))}
                          </NativeSelect>
                          <button
                            type="button"
                            onClick={() => {
                              setShowSelectForIndex(null);
                              setOpenOrPanelIndex(null);
                              setPendingOrValue("");
                            }}
                            className="px-2.5 h-8 rounded-lg border border-slate-200 bg-white text-[11px] font-normal text-slate-700 hover:bg-slate-50 cursor-pointer shrink-0"
                          >
                            সম্পন্ন
                          </button>
                        </div>
                        <p className="text-[11px] font-normal text-slate-500">
                          একাধিক ‘অথবা’ যুক্ত করতে একে একে ড্রপডাউন থেকে নির্বাচন করুন — শেষ হলে ‘সম্পন্ন’ চাপুন।
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const CategorySequenceEditor = memo(CategorySequenceEditorComponent);
export default CategorySequenceEditor;
