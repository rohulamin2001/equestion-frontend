import { BookOpenCheck, Check, Loader2, Search, X } from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../../components/ui/dialog";

const VERSION_TABS = [
  { id: "all", label: "সবগুলো" },
  { id: "bangla", label: "বাংলা" },
  { id: "english", label: "ইংরেজি" },
  { id: "madrasah", label: "মাদ্রাসা" },
];

const VERSION_BADGE_MAP = {
  Bangla: {
    label: "বাংলা",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  },
  Madrasah: {
    label: "মাদ্রাসা",
    className: "bg-amber-50 text-amber-700 border-amber-200/80",
  },
  English: {
    label: "ইংরেজি",
    className: "bg-sky-50 text-sky-700 border-sky-200/80",
  },
};

export function SubjectSelectModal({
  showSubjectModal,
  setShowSubjectModal,
  selectedSubjects,
  setSelectedSubjects,
  tempSelectedSubjects,
  setTempSelectedSubjects,
  setSelectedChapters,
  filteredSyllabusList,
  fetchingSyllabus,
  subjectFilter,
  setSubjectFilter,
}) {
  const [searchQuery, setSearchQuery] = useState("");

  const visibleSubjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return filteredSyllabusList;
    return filteredSyllabusList.filter((item) =>
      String(item.subjectName || "")
        .toLowerCase()
        .includes(q),
    );
  }, [filteredSyllabusList, searchQuery]);

  const toggleSubject = (item) => {
    const itemId = item.subjectId?._id || item.subjectId;
    const isSelected = tempSelectedSubjects.some(
      (s) => (s.subjectId?._id || s.subjectId) === itemId,
    );
    if (isSelected) {
      setTempSelectedSubjects((prev) =>
        prev.filter((s) => (s.subjectId?._id || s.subjectId) !== itemId),
      );
    } else {
      setTempSelectedSubjects((prev) => [...prev, item]);
    }
  };

  return (
    <Dialog
      open={showSubjectModal}
      onOpenChange={(open) => {
        if (open) {
          setTempSelectedSubjects(selectedSubjects);
          setSearchQuery("");
        }
        setShowSubjectModal(open);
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
              <BookOpenCheck className="size-5" />
            </div>
            <div className="min-w-0 pr-6">
              <DialogTitle className="text-base font-bold text-slate-900 leading-tight">
                বিষয় সিলেক্ট করুন
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500 mt-0.5">
                একাধিক বিষয় নির্বাচন করতে পারবেন
              </DialogDescription>
            </div>
          </DialogHeader>

          {/* Search & Version Segmented Tabs */}
          <div className="px-5 py-3 bg-slate-50/90 border-b border-slate-100 space-y-2.5">
            {/* Search Input */}
            <div className="relative flex items-center">
              <Search className="size-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="বিষয়ের নাম লিখে খুঁজুন..."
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

            {/* Segmented Filter Tabs */}
            <div className="grid grid-cols-4 gap-1 bg-slate-200/70 p-1 rounded-xl">
              {VERSION_TABS.map((f) => {
                const isActive = subjectFilter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setSubjectFilter(f.id)}
                    className={`py-1.5 px-2 rounded-lg text-[11px] sm:text-xs font-medium transition-all cursor-pointer select-none truncate ${
                      isActive
                        ? "bg-white text-purple-700 shadow-sm font-semibold"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected count bar */}
          {tempSelectedSubjects.length > 0 && (
            <div className="px-5 pt-3 pb-0.5 flex items-center justify-between bg-white">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-purple-700 bg-purple-50 border border-purple-200/70 px-2.5 py-0.5 rounded-full">
                <span className="size-1.5 rounded-full bg-purple-600" />
                {tempSelectedSubjects.length} টি বিষয় নির্বাচিত
              </span>
              <button
                type="button"
                onClick={() => setTempSelectedSubjects([])}
                className="text-[11px] font-medium text-rose-500 hover:text-rose-700 transition cursor-pointer"
              >
                সব সরান
              </button>
            </div>
          )}

          {/* Subject List */}
          <div className="max-h-[270px] overflow-y-auto px-5 py-3 space-y-2 bg-white">
            {fetchingSyllabus ? (
              <div className="flex flex-col items-center justify-center py-10 gap-2">
                <Loader2 className="size-6 animate-spin text-purple-600" />
                <span className="text-xs text-slate-400">
                  বিষয় তালিকা লোড হচ্ছে...
                </span>
              </div>
            ) : visibleSubjects.length === 0 ? (
              <div className="text-center py-10 space-y-1">
                <p className="text-xs font-medium text-slate-500">
                  কোনো বিষয় পাওয়া যায়নি
                </p>
                <p className="text-[11px] text-slate-400">
                  অন্য ভার্সন বা কীওয়ার্ড দিয়ে খুঁজে দেখুন
                </p>
              </div>
            ) : (
              visibleSubjects.map((item) => {
                const itemId = item.subjectId?._id || item.subjectId;
                const isSelected = tempSelectedSubjects.some(
                  (s) => (s.subjectId?._id || s.subjectId) === itemId,
                );
                const badge =
                  VERSION_BADGE_MAP[item.version] || VERSION_BADGE_MAP.English;

                return (
                  <button
                    key={item._id}
                    type="button"
                    onClick={() => toggleSubject(item)}
                    className="w-full p-3 rounded-xl border border-slate-200 bg-white hover:border-purple-300 hover:bg-slate-50/70 flex items-center justify-between gap-3 cursor-pointer transition-colors duration-150 select-none group text-left"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {/* Modern Animated Checkbox */}
                      <span
                        className={`size-5 rounded-md flex items-center justify-center shrink-0 transition-all duration-200 ${
                          isSelected
                            ? "bg-gradient-to-br from-purple-600 to-indigo-600 border border-purple-600 shadow-sm shadow-purple-500/30"
                            : "bg-white border-[1.75px] border-slate-300 group-hover:border-purple-400"
                        }`}
                      >
                        {isSelected && (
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
                              transition={{ duration: 0.18, ease: "easeOut" }}
                              d="M2.5 7.5L5.5 10.5L11.5 3.5"
                              stroke="currentColor"
                              strokeWidth="2.2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </motion.svg>
                        )}
                      </span>

                      <span className="text-[13px] font-medium text-slate-800 truncate">
                        {item.subjectName}
                      </span>
                    </div>

                    <span
                      className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border shrink-0 ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                  </button>
                );
              })
            )}
          </div>

          {/* Footer */}
          <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowSubjectModal(false)}
              className="flex-1 h-10 bg-white border border-slate-200 hover:bg-slate-100 transition rounded-xl text-xs font-semibold text-slate-600 cursor-pointer"
            >
              বন্ধ করুন
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedSubjects(tempSelectedSubjects);
                const selectedIds = tempSelectedSubjects.map(
                  (s) => s.subjectId?._id || s.subjectId,
                );
                setSelectedChapters((prev) =>
                  prev.filter((key) => selectedIds.includes(key.split("_")[0])),
                );
                setShowSubjectModal(false);
              }}
              className="flex-[1.4] h-10 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 transition rounded-xl text-xs font-semibold text-white shadow-md shadow-purple-500/20 cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Check className="size-3.5 stroke-[2.5]" />
              <span>
                সিলেক্ট করুন
                {tempSelectedSubjects.length > 0
                  ? ` (${tempSelectedSubjects.length})`
                  : ""}
              </span>
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
