import { Button } from "@/components/ui/button";
import { getSubjectCategoryMode } from "@/constants/categories";
import {
  getSlotOrOptions,
  resolveSubjectSequence,
} from "@/utils/categorySequenceUtils";
import { Code, Edit, Trash2 } from "lucide-react";
import { memo } from "react";
import { CATEGORY_BY_VALUE, getGroupLabel } from "../hook/useSubjectSetup";

/**
 * Memoized subject display card using O(1) category map lookups and flat surfaces.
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

  return (
    <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm space-y-4 hover:shadow-md hover:border-purple-200/80 transition-shadow duration-150 relative group flex flex-col justify-between">
      <div className="space-y-2.5">
        {/* Top Row: Code Badge & Actions */}
        <div className="flex justify-between items-start gap-2">
          <div className="flex flex-wrap gap-1.5 items-center">
            {subject.subjectCode ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-purple-50 border border-purple-200/60 text-purple-700 text-[11px] font-semibold rounded-lg">
                <Code className="size-3.5" />
                কোড: {subject.subjectCode}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-50 border border-slate-200 text-slate-400 text-[10px] font-medium rounded-lg">
                কোড নেই
              </span>
            )}
            {showVersionBadge && (
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold rounded-md border ${
                  subject.version === "Madrasah"
                    ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                    : "bg-purple-50 border-purple-200 text-purple-700"
                }`}
              >
                {subject.version === "English"
                  ? "ইংরেজি"
                  : subject.version === "Madrasah"
                    ? "মাদ্রাসা"
                    : "বাংলা"}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 opacity-60 sm:opacity-30 sm:group-hover:opacity-100 transition-opacity">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onEdit(subject)}
              className="h-8 w-8 rounded-lg text-slate-600 hover:text-primary hover:bg-purple-50 border border-slate-100"
              title="সম্পাদনা করুন"
            >
              <Edit className="size-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onDelete(subject)}
              className="h-8 w-8 rounded-lg text-red-500 hover:text-red-600 hover:bg-red-50 border border-slate-100"
              title="মুছে ফেলুন"
            >
              <Trash2 className="size-3.5" />
            </Button>
          </div>
        </div>

        {/* Subject Details */}
        <div>
          <h4 className="font-semibold text-slate-800 text-[15px] leading-snug">
            {subject.subjectName}
          </h4>
          <p className="text-[11px] text-slate-500 mt-1 font-medium">
            শ্রেণী: {currentClassLabel}
            {subject.group &&
              subject.group !== "General" &&
              ` • গ্রুপ: ${getGroupLabel(subject.group)}`}
            {subject.totalMarks != null && ` • পূর্ণমান: ${subject.totalMarks}`}
          </p>
        </div>
      </div>

      {/* Active Years badges */}
      <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-1 items-center">
        <span className="text-[11px] font-semibold text-slate-400 mr-1 uppercase">
          শিক্ষাবর্ষ:
        </span>
        {subject.years &&
          subject.years.map((yr) => (
            <span
              key={yr}
              className="bg-purple-50 border border-purple-100 text-purple-700 font-semibold text-[11px] px-2 py-0.5 rounded-md"
            >
              {yr}
            </span>
          ))}
      </div>

      {/* Configured Categories badges (ordered by categorySequence with OR pairs) */}
      <div className="flex flex-wrap gap-1 items-center">
        <span className="text-[11px] font-semibold text-slate-400 mr-1 uppercase">
          ক্যাটাগরি:
        </span>
        {(() => {
          const seq = resolveSubjectSequence(subject);
          if (seq.length === 0) {
            return (
              <span className="text-[10px] text-slate-400 italic">
                কোনোটি নয় (ডিফল্ট)
              </span>
            );
          }
          const getCatLabel = (catKey) => {
            const matched = CATEGORY_BY_VALUE.get(catKey);
            return matched
              ? isEnglishRow
                ? matched.englishLabel || matched.label
                : matched.label
              : catKey;
          };
          return seq.map((slot, idx) => {
            const orList = getSlotOrOptions(slot);
            const fullText = [
              getCatLabel(slot.primary),
              ...orList.map((alt) => getCatLabel(alt)),
            ].join(" অথবা ");
            return (
              <span
                key={`${slot.primary}-${orList.join("-")}-${idx}`}
                className={`border font-normal text-[11px] px-2 py-0.5 rounded-md ${
                  orList.length > 0
                    ? "bg-amber-50 border-amber-200/80 text-amber-800"
                    : "bg-purple-50 border-purple-100 text-purple-700"
                }`}
              >
                {fullText}
              </span>
            );
          });
        })()}
      </div>
    </div>
  );
}

const SubjectCard = memo(SubjectCardComponent);
export default SubjectCard;
