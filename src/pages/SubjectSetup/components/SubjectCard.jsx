import { getSubjectCategoryMode } from "@/constants/categories";
import {
  getSlotOrOptions,
  resolveSubjectSequence,
} from "@/utils/categorySequenceUtils";
import { Pencil, Trash2 } from "lucide-react";
import { memo } from "react";
import { CATEGORY_BY_VALUE, getGroupLabel } from "../hook/useSubjectSetup";

const BENGALI_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

function toBengaliDigits(value) {
  return String(value ?? "").replace(/\d/g, (d) => BENGALI_DIGITS[Number(d)]);
}

/**
 * Memoized subject display card styled with Tailwind and theme palette tokens only.
 */
function SubjectCardComponent({
  subject,
  currentClassLabel,
  showVersionBadge,
  onEdit,
  onDelete,
}) {
  const { useEnglishLabels: isEnglishRow } = getSubjectCategoryMode(
    subject.subjectName,
    subject.version,
  );

  const sequence = resolveSubjectSequence(subject);
  const years = Array.isArray(subject.years) ? subject.years : [];
  const yearsDisplay =
    years.length > 0 ? years.map((yr) => toBengaliDigits(yr)).join(", ") : "—";

  const versionLabel =
    subject.version === "English"
      ? "ইংরেজি"
      : subject.version === "Madrasah"
        ? "মাদ্রাসা"
        : "বাংলা";

  const getCatLabel = (catKey) => {
    const matched = CATEGORY_BY_VALUE.get(catKey);
    return matched
      ? isEnglishRow
        ? matched.englishLabel || matched.label
        : matched.label
      : catKey;
  };

  return (
    <article className="flex h-full flex-col rounded-[26px] border border-border bg-primary-foreground p-2 text-foreground shadow-sm">
      {/* Gradient Cover Header */}
      <header className="relative overflow-hidden rounded-[20px] bg-gradient-to-br from-purple-900 via-purple-600 to-purple-400 px-5 pt-4 pb-5 text-primary-foreground">
        {/* Top Row: Code/Version Badges & Circular Action Buttons */}
        <div className="relative z-10 flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <span className="text-[12.5px] font-medium text-primary-foreground/90">
              {subject.subjectCode
                ? `কোড: ${toBengaliDigits(subject.subjectCode)}`
                : "কোড নেই"}
            </span>
            {showVersionBadge && (
              <span className="inline-flex items-center rounded-full border border-primary-foreground/25 bg-primary-foreground/15 px-2.5 py-0.5 text-[11.5px] font-medium text-primary-foreground">
                {versionLabel}
              </span>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => onEdit(subject)}
              aria-label="এডিট করুন"
              title="এডিট করুন"
              className="grid size-[36px] place-items-center rounded-full border border-primary-foreground/25 bg-primary-foreground/15 text-primary-foreground transition-colors hover:bg-primary-foreground hover:text-purple-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground cursor-pointer"
            >
              <Pencil className="size-[16px]" strokeWidth={1.9} />
            </button>
            <button
              type="button"
              onClick={() => onDelete(subject)}
              aria-label="ডিলিট করুন"
              title="ডিলিট করুন"
              className="grid size-[36px] place-items-center rounded-full border border-primary-foreground/25 bg-primary-foreground/15 text-primary-foreground transition-colors hover:bg-primary-foreground hover:text-destructive focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground cursor-pointer"
            >
              <Trash2 className="size-[16px]" strokeWidth={1.9} />
            </button>
          </div>
        </div>

        {/* Subject Title & Class Subtitle */}
        <h2
          lang={isEnglishRow ? "en" : "bn"}
          className="relative z-10 mt-5 text-[1.4rem] sm:text-[1.5rem] xl:text-[1.65rem] font-bold leading-tight tracking-tight break-words"
        >
          {subject.subjectName}
        </h2>
        <p className="relative z-10 mt-1 text-xs sm:text-[13.5px] text-primary-foreground/90">
          {currentClassLabel}
          {subject.group &&
            subject.group !== "General" &&
            ` • ${getGroupLabel(subject.group)}`}
        </p>
      </header>

      {/* Body: 3-Column Stats + Category Pills */}
      <div className="flex flex-1 flex-col px-3 pt-3.5 pb-3">
        <dl className="grid grid-cols-3 divide-x divide-border rounded-[16px] bg-background">
          <div className="min-w-0 px-2.5 py-2.5 sm:px-3.5">
            <dt className="text-[11.5px] sm:text-[12.5px] text-muted-foreground">
              পূর্ণমান
            </dt>
            <dd className="mt-0.5 text-[17px] sm:text-[19px] font-bold leading-snug text-foreground">
              {subject.totalMarks != null
                ? toBengaliDigits(subject.totalMarks)
                : "—"}
            </dd>
          </div>
          <div className="min-w-0 px-2.5 py-2.5 sm:px-3.5">
            <dt className="text-[11.5px] sm:text-[12.5px] text-muted-foreground">
              শিক্ষাবর্ষ
            </dt>
            <dd
              className={`mt-0.5 font-bold leading-snug text-foreground break-words ${
                years.length > 1
                  ? "text-[13.5px] sm:text-[14.5px]"
                  : "text-[17px] sm:text-[19px]"
              }`}
            >
              {yearsDisplay}
            </dd>
          </div>
          <div className="min-w-0 px-2.5 py-2.5 sm:px-3.5">
            <dt className="text-[11.5px] sm:text-[12.5px] text-muted-foreground">
              ক্যাটাগরি
            </dt>
            <dd className="mt-0.5 text-[17px] sm:text-[19px] font-bold leading-snug text-foreground">
              {toBengaliDigits(sequence.length)}টি
            </dd>
          </div>
        </dl>

        <h3 className="mx-0.5 mt-4 mb-2.5 text-[14.5px] font-semibold text-foreground">
          প্রশ্নের ধরন
        </h3>

        {sequence.length === 0 ? (
          <p className="text-xs text-muted-foreground italic px-0.5">
            কোনোটি নয় (ডিফল্ট)
          </p>
        ) : (
          <ul
            lang={isEnglishRow ? "en" : "bn"}
            className="flex flex-wrap gap-2 list-none"
          >
            {sequence.map((slot, idx) => {
              const orList = getSlotOrOptions(slot);
              const isOrSlot = orList.length > 0;
              const fullText = [
                getCatLabel(slot.primary),
                ...orList.map((alt) => getCatLabel(alt)),
              ].join(" অথবা ");

              return (
                <li
                  key={`${slot.primary}-${orList.join("-")}-${idx}`}
                  className={`inline-flex items-center gap-[7px] rounded-full border px-3 py-[5px] text-[12.5px] leading-snug ${
                    isOrSlot
                      ? "border-secondary/40 bg-accent text-purple-900"
                      : "border-border bg-primary-foreground text-foreground"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`size-[7px] shrink-0 rounded-full ${
                      isOrSlot
                        ? "bg-gradient-to-br from-purple-800 to-purple-500"
                        : "bg-gradient-to-br from-purple-600 to-purple-400"
                    }`}
                  />
                  <span>{fullText}</span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </article>
  );
}

const SubjectCard = memo(SubjectCardComponent);
export default SubjectCard;
