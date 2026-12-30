import { ModalCancelButton } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { CalendarDays, Copy, Loader2 } from "lucide-react";
import { useState } from "react";
import { WORKING_DAY_PRESETS } from "../constants/routineTemplates";

/**
 * Shared modal for creating a brand-new class routine or duplicating an existing one
 * into a different class/section. Mounted with `key` by parent for clean state resets.
 */
export default function CreateRoutineModal({
  open,
  mode = "create", // "create" | "duplicate"
  sourceRoutine = null,
  isPending = false,
  onClose,
  onSubmit,
}) {
  const isDuplicate = mode === "duplicate";
  const [className, setClassName] = useState(sourceRoutine?.className || "");
  const [section, setSection] = useState(
    isDuplicate ? "" : sourceRoutine?.section || "",
  );
  const [shift, setShift] = useState(sourceRoutine?.shift || "");
  const [academicYear, setAcademicYear] = useState(
    sourceRoutine?.academicYear || "২০২৬",
  );
  const [title, setTitle] = useState(
    isDuplicate ? `${sourceRoutine?.title || ""} (কপি)` : "",
  );
  const [dayPreset, setDayPreset] = useState("sun-thu");
  const [periodCount, setPeriodCount] = useState(6);
  const [includeBreak, setIncludeBreak] = useState(true);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isDuplicate) {
      await onSubmit({
        id: sourceRoutine._id,
        title: title.trim() || undefined,
        className: className.trim(),
        section: section.trim(),
        shift: shift.trim(),
        academicYear: academicYear.trim(),
      });
    } else {
      const preset =
        WORKING_DAY_PRESETS.find((p) => p.id === dayPreset) ||
        WORKING_DAY_PRESETS[0];
      await onSubmit({
        title: title.trim() || undefined,
        className: className.trim(),
        section: section.trim(),
        shift: shift.trim(),
        academicYear: academicYear.trim(),
        workingDays: preset.days,
        periodCount: Number(periodCount),
        includeBreak,
        breakAfter: Math.max(1, Math.min(4, Number(periodCount) - 1)),
      });
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(val) => {
        if (!val && !isPending) onClose();
      }}
    >
      <DialogContent
        showCloseButton={!isPending}
        className="max-w-md p-0 rounded-2xl overflow-hidden bg-white border border-slate-200/80 shadow-xl"
      >
        <form onSubmit={handleSubmit}>
          <DialogHeader className="px-6 pt-5 pb-4 border-b border-slate-100 text-left space-y-0 mb-0">
            <div className="flex items-center gap-3 pr-6">
              <div className="p-2 rounded-xl bg-purple-50 text-primary border border-purple-200/60 shrink-0">
                {isDuplicate ? (
                  <Copy className="size-5" />
                ) : (
                  <CalendarDays className="size-5" />
                )}
              </div>
              <div>
                <DialogTitle className="text-base sm:text-lg font-medium text-slate-800">
                  {isDuplicate
                    ? "রুটিন কপি করুন"
                    : "নতুন ক্লাস রুটিন তৈরি করুন"}
                </DialogTitle>
                <DialogDescription className="text-xs sm:text-sm text-slate-500 font-bengali font-normal">
                  {isDuplicate
                    ? "একই সময়সূচি ও ডিজাইন দিয়ে অন্য শাখা বা শ্রেণির রুটিন তৈরি করুন।"
                    : "পরে যেকোনো ঘর, পিরিয়ড ও ডিজাইন সহজে পরিবর্তন করতে পারবেন।"}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="px-6 py-4 space-y-3.5 font-bengali text-sm">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs sm:text-sm font-normal text-slate-600 block">
                  শ্রেণি
                </label>
                <Input
                  required
                  placeholder="যেমন: ষষ্ঠ শ্রেণি"
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  disabled={isPending}
                  className="h-10 rounded-xl text-sm font-normal"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs sm:text-sm font-normal text-slate-600 block">
                  শাখা (ঐচ্ছিক)
                </label>
                <Input
                  placeholder="যেমন: ক / খ"
                  value={section}
                  onChange={(e) => setSection(e.target.value)}
                  disabled={isPending}
                  className="h-10 rounded-xl text-sm font-normal"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs sm:text-sm font-normal text-slate-600 block">
                  শিফট (ঐচ্ছিক)
                </label>
                <Input
                  placeholder="যেমন: প্রভাতী / দিবা"
                  value={shift}
                  onChange={(e) => setShift(e.target.value)}
                  disabled={isPending}
                  className="h-10 rounded-xl text-sm font-normal"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs sm:text-sm font-normal text-slate-600 block">
                  শিক্ষাবর্ষ
                </label>
                <Input
                  placeholder="যেমন: ২০২৬"
                  value={academicYear}
                  onChange={(e) => setAcademicYear(e.target.value)}
                  disabled={isPending}
                  className="h-10 rounded-xl text-sm font-normal"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs sm:text-sm font-normal text-slate-600 block">
                রুটিনের শিরোনাম (ঐচ্ছিক — খালি রাখলে অটো তৈরি হবে)
              </label>
              <Input
                placeholder="যেমন: ষষ্ঠ শ্রেণি — ক শাখা ক্লাস রুটিন"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={isPending}
                className="h-10 rounded-xl text-sm font-normal"
              />
            </div>

            {!isDuplicate && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs sm:text-sm font-normal text-slate-600 block">
                      সাপ্তাহিক দিন
                    </label>
                    <NativeSelect
                      value={dayPreset}
                      onChange={(e) => setDayPreset(e.target.value)}
                      disabled={isPending}
                      className="text-xs sm:text-sm"
                    >
                      {WORKING_DAY_PRESETS.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.label}
                        </option>
                      ))}
                    </NativeSelect>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs sm:text-sm font-normal text-slate-600 block">
                      দৈনিক পিরিয়ড সংখ্যা
                    </label>
                    <NativeSelect
                      value={periodCount}
                      onChange={(e) => setPeriodCount(Number(e.target.value))}
                      disabled={isPending}
                      className="text-xs sm:text-sm"
                    >
                      {[4, 5, 6, 7, 8, 9, 10].map((num) => (
                        <option key={num} value={num}>
                          {num.toLocaleString("bn-BD")} টি পিরিয়ড
                        </option>
                      ))}
                    </NativeSelect>
                  </div>
                </div>

                <label className="flex items-center justify-between px-3 py-2.5 rounded-xl border border-slate-200/80 bg-slate-50/50 text-xs sm:text-sm font-normal text-slate-700 cursor-pointer">
                  <span>টিফিন বিরতির কলাম যুক্ত করুন</span>
                  <input
                    type="checkbox"
                    checked={includeBreak}
                    onChange={(e) => setIncludeBreak(e.target.checked)}
                    disabled={isPending}
                    className="size-4 accent-primary cursor-pointer"
                  />
                </label>
              </>
            )}
          </div>

          <DialogFooter className="px-6 py-3.5 border-t border-slate-100 flex justify-end gap-2 mt-0">
            <DialogClose asChild>
              <ModalCancelButton
                disabled={isPending}
                className="font-normal font-bengali"
              >
                বাতিল
              </ModalCancelButton>
            </DialogClose>
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-primary hover:bg-primary/90 text-white text-xs sm:text-sm font-normal font-bengali transition cursor-pointer disabled:opacity-50"
            >
              {isPending && <Loader2 className="size-4 animate-spin" />}
              <span>{isDuplicate ? "কপি তৈরি করুন" : "রুটিন তৈরি করুন"}</span>
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
