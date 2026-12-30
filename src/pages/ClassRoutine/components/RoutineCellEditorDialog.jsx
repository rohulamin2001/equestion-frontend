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
import { ArrowLeftRight, Eraser } from "lucide-react";
import { useState } from "react";
import {
  COMMON_SUBJECT_SUGGESTIONS,
  DAY_LABEL_MAP,
  SUBJECT_COLOR_TAGS,
} from "../constants/routineTemplates";

/**
 * Single shared editor dialog for the entire routine grid (1 portal instead of 48).
 * Parent mounts it with `key={editingCellKey}` so state initializes fresh without effects.
 */
export default function RoutineCellEditorDialog({
  open,
  target,
  initialSlot,
  periodLabel = "",
  subjectSuggestions = [],
  onClose,
  onSave,
  onClear,
  onStartSwap,
}) {
  const [subject, setSubject] = useState(initialSlot?.subject || "");
  const [teacher, setTeacher] = useState(initialSlot?.teacher || "");
  const [room, setRoom] = useState(initialSlot?.room || "");
  const [colorTag, setColorTag] = useState(initialSlot?.colorTag || "");

  if (!target) return null;

  const dayLabel = DAY_LABEL_MAP[target.day] || target.day;
  const mergedSuggestions = Array.from(
    new Set([...subjectSuggestions, ...COMMON_SUBJECT_SUGGESTIONS]),
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(target.day, target.periodKey, {
      subject,
      teacher,
      room,
      colorTag,
    });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(val) => !val && onClose()}>
      <DialogContent className="max-w-md p-0 rounded-2xl overflow-hidden bg-white border border-slate-200/80 shadow-xl">
        <form onSubmit={handleSubmit}>
          <DialogHeader className="px-6 pt-5 pb-4 border-b border-slate-100 text-left space-y-0.5 mb-0">
            <DialogTitle className="text-base sm:text-lg font-medium text-slate-800">
              {dayLabel} — {periodLabel}
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm text-slate-500 font-normal font-bengali">
              বিষয়ের নাম, শিক্ষক ও রুম নম্বর লিখুন বা সাজেশন থেকে বেছে নিন।
            </DialogDescription>
          </DialogHeader>

          <div className="px-6 py-4 space-y-3.5 font-bengali text-sm">
            <div className="space-y-1.5">
              <label
                htmlFor="rt-slot-subject"
                className="text-xs sm:text-sm font-normal text-slate-600 block"
              >
                বিষয়ের নাম
              </label>
              <Input
                id="rt-slot-subject"
                list="rt-subject-suggestions"
                autoFocus
                placeholder="যেমন: গণিত, বাংলা ১ম পত্র, ইংরেজি"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                maxLength={100}
                className="h-10 rounded-xl text-sm font-normal"
              />
              <datalist id="rt-subject-suggestions">
                {mergedSuggestions.map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label
                  htmlFor="rt-slot-teacher"
                  className="text-xs sm:text-sm font-normal text-slate-600 block"
                >
                  শিক্ষকের নাম (ঐচ্ছিক)
                </label>
                <Input
                  id="rt-slot-teacher"
                  placeholder="যেমন: জনাব করিম"
                  value={teacher}
                  onChange={(e) => setTeacher(e.target.value)}
                  maxLength={80}
                  className="h-10 rounded-xl text-sm font-normal"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="rt-slot-room"
                  className="text-xs sm:text-sm font-normal text-slate-600 block"
                >
                  রুম নম্বর (ঐচ্ছিক)
                </label>
                <Input
                  id="rt-slot-room"
                  placeholder="যেমন: ২০১"
                  value={room}
                  onChange={(e) => setRoom(e.target.value)}
                  maxLength={40}
                  className="h-10 rounded-xl text-sm font-normal"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs sm:text-sm font-normal text-slate-600 block">
                ঘরের হালকা রঙ ট্যাগ (ঐচ্ছিক)
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {SUBJECT_COLOR_TAGS.map((tag) => {
                  const isActive = colorTag === tag.value;
                  return (
                    <button
                      key={tag.value || "none"}
                      type="button"
                      title={tag.label}
                      aria-label={tag.label}
                      onClick={() => setColorTag(tag.value)}
                      style={{
                        backgroundColor: tag.value || "#ffffff",
                      }}
                      className={`size-7 rounded-lg border cursor-pointer transition ${
                        isActive
                          ? "border-primary ring-2 ring-purple-200 scale-105"
                          : "border-slate-300 hover:border-slate-400"
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            {initialSlot && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onStartSwap(target.day, target.periodKey);
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-purple-200 bg-purple-50/70 text-purple-700 hover:bg-purple-100 text-xs font-normal cursor-pointer"
                >
                  <ArrowLeftRight className="size-3.5" />
                  <span>অন্য ঘরের সাথে বদলান</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClear(target.day, target.periodKey);
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50/70 text-rose-600 hover:bg-rose-100 text-xs font-normal cursor-pointer"
                >
                  <Eraser className="size-3.5" />
                  <span>খালি করুন</span>
                </button>
              </div>
            )}
          </div>

          <DialogFooter className="px-6 py-3.5 border-t border-slate-100 flex justify-end gap-2 mt-0">
            <DialogClose asChild>
              <ModalCancelButton className="font-normal font-bengali">
                বাতিল
              </ModalCancelButton>
            </DialogClose>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-primary hover:bg-primary/90 text-white text-xs sm:text-sm font-normal font-bengali transition cursor-pointer"
            >
              সংরক্ষণ করুন
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
