import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2 } from "lucide-react";
import { memo, useMemo } from "react";

/**
 * Memoized chapter editor row so typing in one chapter does not re-render
 * every sibling chapter card inside the Syllabus modal.
 */
function SyllabusChapterRow({
  chapter,
  index,
  disabled,
  onFieldChange,
  onRemove,
}) {
  const parsedTopics = useMemo(() => {
    if (!chapter.topicsString) return [];
    return chapter.topicsString
      .split(";")
      .map((t) => t.trim())
      .filter(Boolean);
  }, [chapter.topicsString]);

  return (
    <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-slate-50/60 space-y-4">
      {/* Chapter Header Bar */}
      <div className="flex justify-between items-center border-b border-slate-200/70 pb-2.5">
        <div className="flex items-center gap-2">
          <span className="inline-grid place-items-center shrink-0 aspect-square size-6 rounded-full bg-purple-100 text-purple-700 font-normal text-xs leading-none tabular-nums">
            <span className="leading-none translate-y-[0.5px]">
              {chapter.chapterNumber}
            </span>
          </span>
          <span className="text-xs font-normal text-slate-600 uppercase tracking-wider">
            অধ্যায় বিবরণ
          </span>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => onRemove(index)}
          disabled={disabled}
          className="h-8 w-8 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl border border-slate-200 flex items-center justify-center cursor-pointer"
          title="অধ্যায়টি মুছুন"
        >
          <Trash2 className="size-4" />
        </Button>
      </div>

      <div className="grid grid-cols-12 gap-3 sm:gap-4">
        <div className="col-span-3 sm:col-span-2.5">
          <label className="text-[11px] font-medium text-slate-600 block mb-1.5">
            অধ্যায় নং
          </label>
          <Input
            required
            type="number"
            value={chapter.chapterNumber}
            onChange={(e) =>
              onFieldChange(index, "chapterNumber", e.target.value)
            }
            disabled={disabled}
            className="text-center rounded-xl border border-slate-200 h-10 focus-visible:ring-purple-100 focus-visible:border-primary font-normal text-slate-700 bg-white"
          />
        </div>
        <div className="col-span-9 sm:col-span-9.5">
          <label className="text-[11px] font-medium text-slate-600 block mb-1.5">
            অধ্যায়ের নাম (Chapter Name)
          </label>
          <Input
            required
            placeholder="যেমন: বাস্তব সংখ্যা বা প্রথম অধ্যায়"
            value={chapter.chapterName}
            onChange={(e) =>
              onFieldChange(index, "chapterName", e.target.value)
            }
            disabled={disabled}
            className="rounded-xl border border-slate-200 h-10 px-4 focus-visible:ring-purple-100 focus-visible:border-primary font-normal text-slate-700 bg-white"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-[11px] font-medium text-slate-600 block mb-1">
          টপিকসমূহ (Topics - সেমিকোলন ; দিয়ে আলাদা করুন)
        </label>
        <textarea
          rows={2}
          placeholder="যেমন: সংখ্যার তুলনা; ক্রমবাচক সংখ্যা; ভগ্নাংশ"
          value={chapter.topicsString}
          onChange={(e) => onFieldChange(index, "topicsString", e.target.value)}
          disabled={disabled}
          className="w-full border border-slate-200 rounded-xl text-sm p-3 focus:outline-none focus:ring-2 focus:ring-purple-100 focus:border-primary font-normal text-slate-700 placeholder-slate-400 resize-none bg-white"
        />

        {parsedTopics.length > 0 && (
          <div className="space-y-1.5 pt-2 border-t border-slate-200/50 mt-1">
            <span className="text-[11px] font-normal text-slate-500 block">
              টপিক ট্যাগ প্রিভিউ:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {parsedTopics.map((trimmed, ti) => (
                <span
                  key={`${trimmed}-${ti}`}
                  className="inline-flex items-center bg-purple-50 text-purple-700 font-normal text-xs px-2.5 py-1 rounded-lg border border-purple-100"
                >
                  #{trimmed}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default memo(SyllabusChapterRow);
