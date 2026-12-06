import { BookOpen, Check, FolderTree, Lock, Search, X } from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../../components/ui/dialog";

const VERSION_LABEL_MAP = {
  Bangla: "বাংলা",
  Madrasah: "মাদ্রাসা",
  English: "ইংরেজি",
};

export function ChapterSelectModal({
  showChapterModal,
  setShowChapterModal,
  selectedSubjects,
  selectedChapters,
  setSelectedChapters,
  hasSubjectAccess,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [tempSelectedChapters, setTempSelectedChapters] =
    useState(selectedChapters);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const subjectSections = useMemo(() => {
    return selectedSubjects.map((sub) => {
      const subId = sub.subjectId?._id || sub.subjectId;
      const allChapters = sub.chapters || [];
      const filteredChapters = normalizedQuery
        ? allChapters.filter((ch) =>
            String(ch.chapterName || "")
              .toLowerCase()
              .includes(normalizedQuery),
          )
        : allChapters;
      return {
        sub,
        subId,
        allChapters,
        filteredChapters,
      };
    });
  }, [selectedSubjects, normalizedQuery]);

  const hasAnyVisibleChapter = subjectSections.some(
    (s) => s.filteredChapters.length > 0,
  );

  return (
    <Dialog
      open={showChapterModal}
      onOpenChange={(open) => {
        if (open) {
          setTempSelectedChapters(selectedChapters);
          setSearchQuery("");
        }
        setShowChapterModal(open);
      }}
    >
      <DialogContent
        from="top"
        showCloseButton={true}
        onOpenAutoFocus={(e) => e.preventDefault()}
        className="max-w-md p-0 border border-slate-200/90 overflow-hidden shadow-[0_24px_60px_-15px_rgba(15,23,42,0.28)] rounded-2xl relative font-sans"
      >
        {/* Solid opaque wrapper prevents glass transparency bleed-through */}
        <div className="bg-white text-slate-900 flex flex-col w-full">
          {/* Header */}
          <DialogHeader className="px-5 pt-5 pb-4 border-b border-slate-100 mb-0 flex flex-row items-center gap-3 text-left space-y-0">
            <div className="size-10 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-600 text-white shadow-sm shadow-purple-500/25 flex items-center justify-center shrink-0">
              <FolderTree className="size-5" />
            </div>
            <div className="min-w-0 pr-6">
              <DialogTitle className="text-base font-bold text-slate-900 leading-tight">
                অধ্যায় সিলেক্ট করুন
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500 mt-0.5">
                প্রতিটি বিষয় থেকে পছন্দের অধ্যায় নির্বাচন করুন
              </DialogDescription>
            </div>
          </DialogHeader>

          {/* Search Bar */}
          {selectedSubjects.length > 0 && (
            <div className="px-5 py-3 bg-slate-50/90 border-b border-slate-100">
              <div className="relative flex items-center">
                <Search className="size-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="অধ্যায়ের নাম লিখে খুঁজুন..."
                  className="w-full h-9 pl-9 pr-8 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/15 transition"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    aria-label="অনুসন্ধান মুছুন"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Selected count bar */}
          {tempSelectedChapters.length > 0 && (
            <div className="px-5 pt-3 pb-0.5 flex items-center justify-between bg-white">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-purple-700 bg-purple-50 border border-purple-200/70 px-2.5 py-0.5 rounded-full">
                <span className="size-1.5 rounded-full bg-purple-600" />
                {tempSelectedChapters.length} টি অধ্যায় নির্বাচিত
              </span>
              <button
                type="button"
                onClick={() => setTempSelectedChapters([])}
                className="text-[11px] font-medium text-rose-500 hover:text-rose-700 transition cursor-pointer"
              >
                সব সরান
              </button>
            </div>
          )}

          {/* Chapter List */}
          <div className="max-h-[340px] overflow-y-auto px-5 py-3 space-y-4 bg-white">
            {selectedSubjects.length === 0 ? (
              <div className="text-center py-10 space-y-1">
                <p className="text-xs font-medium text-slate-500">
                  কোনো বিষয় সিলেক্ট করা নেই
                </p>
                <p className="text-[11px] text-slate-400">
                  প্রথমে বিষয় নির্বাচন করুন
                </p>
              </div>
            ) : !hasAnyVisibleChapter && normalizedQuery ? (
              <div className="text-center py-10 space-y-1">
                <p className="text-xs font-medium text-slate-500">
                  কোনো অধ্যায় পাওয়া যায়নি
                </p>
                <p className="text-[11px] text-slate-400">
                  অন্য কীওয়ার্ড দিয়ে খুঁজে দেখুন
                </p>
              </div>
            ) : (
              subjectSections.map(
                ({ sub, subId, allChapters, filteredChapters }) => {
                  if (normalizedQuery && filteredChapters.length === 0) {
                    return null;
                  }

                  const isSubscribed = hasSubjectAccess(sub);
                  const subjectKeys = allChapters.map(
                    (ch) => `${subId}_${ch.chapterNumber}`,
                  );
                  const checkedInSubject = subjectKeys.filter((k) =>
                    tempSelectedChapters.includes(k),
                  );
                  const allChecked =
                    subjectKeys.length > 0 &&
                    subjectKeys.every((k) => tempSelectedChapters.includes(k));
                  const verLabel =
                    VERSION_LABEL_MAP[sub.version] || VERSION_LABEL_MAP.English;

                  return (
                    <div key={subId} className="space-y-2">
                      {/* Subject Section Header */}
                      <div className="flex items-center justify-between gap-2 px-3 py-2 bg-slate-50 rounded-xl border border-slate-200/80">
                        <div className="flex items-center gap-2 min-w-0">
                          <BookOpen className="size-3.5 text-purple-600 shrink-0" />
                          <h4 className="text-xs font-semibold text-slate-800 truncate">
                            {sub.subjectName} ({verLabel})
                          </h4>
                          {checkedInSubject.length > 0 && (
                            <span className="text-[10px] font-semibold bg-purple-600 text-white px-1.5 py-0.5 rounded-full leading-none shrink-0">
                              {checkedInSubject.length}
                            </span>
                          )}
                        </div>
                        {isSubscribed && allChapters.length > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              if (allChecked) {
                                setTempSelectedChapters((prev) =>
                                  prev.filter((k) => !subjectKeys.includes(k)),
                                );
                              } else {
                                setTempSelectedChapters((prev) => [
                                  ...new Set([...prev, ...subjectKeys]),
                                ]);
                              }
                            }}
                            className={`text-[11px] font-semibold cursor-pointer transition shrink-0 ${
                              allChecked
                                ? "text-rose-500 hover:text-rose-700"
                                : "text-purple-600 hover:text-purple-800"
                            }`}
                          >
                            {allChecked ? "সব সরান" : "সব নির্বাচন"}
                          </button>
                        )}
                      </div>

                      {allChapters.length === 0 ? (
                        <p className="text-[11px] text-slate-400 italic pl-2 font-normal">
                          কোনো অধ্যায় পাওয়া যায়নি।
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {filteredChapters.map((ch) => {
                            const originalIndex = allChapters.findIndex(
                              (item) =>
                                String(item.chapterNumber) ===
                                String(ch.chapterNumber),
                            );
                            const isLocked = !isSubscribed && originalIndex > 0;
                            const key = `${subId}_${ch.chapterNumber}`;
                            const isChecked =
                              tempSelectedChapters.includes(key);

                            return (
                              <button
                                key={key}
                                type="button"
                                onClick={() => {
                                  if (isLocked) {
                                    toast.error(
                                      "বাকি অধ্যায়সমূহ আনলক করতে রেজিস্ট্রেশন করুন।",
                                    );
                                    return;
                                  }
                                  setTempSelectedChapters((prev) =>
                                    prev.includes(key)
                                      ? prev.filter((k) => k !== key)
                                      : [...prev, key],
                                  );
                                }}
                                className={`w-full p-3 rounded-xl border flex items-center justify-between gap-3 transition-colors duration-150 select-none group text-left ${
                                  isLocked
                                    ? "border-slate-100 bg-slate-50/70 cursor-not-allowed opacity-65"
                                    : "border-slate-200 bg-white hover:border-purple-300 hover:bg-slate-50/70 cursor-pointer"
                                }`}
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  {isLocked ? (
                                    <span className="size-5 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                                      <Lock className="size-3 text-slate-400" />
                                    </span>
                                  ) : (
                                    <span
                                      className={`size-5 rounded-md flex items-center justify-center shrink-0 transition-all duration-200 ${
                                        isChecked
                                          ? "bg-gradient-to-br from-purple-600 to-indigo-600 border border-purple-600 shadow-sm shadow-purple-500/30"
                                          : "bg-white border-[1.75px] border-slate-300 group-hover:border-purple-400"
                                      }`}
                                    >
                                      {isChecked && (
                                        <motion.svg
                                          initial={{ scale: 0.5, opacity: 0 }}
                                          animate={{ scale: 1, opacity: 1 }}
                                          transition={{
                                            type: "spring",
                                            stiffness: 500,
                                            damping: 26,
                                          }}
                                          viewBox="0 0 14 14"
                                          fill="none"
                                          className="size-3.5 text-white"
                                        >
                                          <motion.path
                                            initial={{ pathLength: 0 }}
                                            animate={{ pathLength: 1 }}
                                            transition={{
                                              duration: 0.18,
                                              ease: "easeOut",
                                            }}
                                            d="M2.5 7.5L5.5 10.5L11.5 3.5"
                                            stroke="currentColor"
                                            strokeWidth="2.2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                          />
                                        </motion.svg>
                                      )}
                                    </span>
                                  )}

                                  <span
                                    className={`text-[13px] font-medium truncate ${
                                      isLocked
                                        ? "text-slate-400"
                                        : "text-slate-800"
                                    }`}
                                  >
                                    {ch.chapterName}
                                  </span>
                                </div>

                                {isLocked && (
                                  <span className="text-[10px] font-semibold text-slate-400 flex items-center gap-1 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200 shrink-0">
                                    <Lock className="size-2.5" /> Locked
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                },
              )
            )}
          </div>

          {/* Footer */}
          <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowChapterModal(false)}
              className="flex-1 h-10 bg-white border border-slate-200 hover:bg-slate-100 transition rounded-xl text-xs font-semibold text-slate-600 cursor-pointer"
            >
              বন্ধ করুন
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedChapters(tempSelectedChapters);
                setShowChapterModal(false);
              }}
              className="flex-[1.4] h-10 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 transition rounded-xl text-xs font-semibold text-white shadow-md shadow-purple-500/20 cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Check className="size-3.5 stroke-[2.5]" />
              <span>
                সিলেক্ট করুন
                {tempSelectedChapters.length > 0
                  ? ` (${tempSelectedChapters.length})`
                  : ""}
              </span>
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
