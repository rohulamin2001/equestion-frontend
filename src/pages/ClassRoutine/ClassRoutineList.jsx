import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  ArrowUpRight,
  CalendarDays,
  Copy,
  Edit,
  Loader2,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { formatRelativeTime } from "../Subscribers/constants/subscriberConstants";
import CreateRoutineModal from "./components/CreateRoutineModal";
import { TEMPLATE_BY_ID } from "./constants/routineTemplates";
import { useClassRoutines } from "./hooks/useClassRoutines";

/**
 * Tiny CSS-only timetable thumbnail echoing the routine's actual template,
 * accent color, orientation, and day count at zero network/runtime cost.
 */
function RoutineCardThumbnail({ templateId, accentColor, dayCount, periodCount, orientation }) {
  const isBw = templateId === "minimal-bw";
  const isClassic = templateId === "classic";
  const isBanner = templateId === "banner";
  const isPastel = templateId === "pastel";

  const tone = isBw ? "#1e293b" : accentColor || "#6d28d9";
  const cols = Math.max(4, Math.min(7, Number(periodCount) || 5));
  const rows = Math.max(3, Math.min(5, Number(dayCount) || 4));
  const headerBg = isBanner
    ? tone
    : isPastel
      ? `${tone}1c`
      : isClassic || isBw
        ? "#f1f5f9"
        : `${tone}14`;
  const cellBorder = isClassic || isBw ? "#94a3b8" : `${tone}28`;
  const surfaceBg = isPastel ? `${tone}08` : "#f8fafc";

  return (
    <div
      className="relative h-28 w-full px-4 pt-3.5 pb-3 flex items-end justify-center overflow-hidden border-b border-slate-100"
      style={{ backgroundColor: surfaceBg }}
    >
      {/* Subtle decorative dot pattern */}
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage: `radial-gradient(${isBw ? "#cbd5e1" : `${tone}30`} 1px, transparent 1px)`,
          backgroundSize: "14px 14px",
        }}
      />

      {/* Floating Orientation Badge */}
      <span className="absolute top-2.5 left-3 z-10 inline-flex items-center px-2 py-0.5 rounded-md bg-white/90 border border-slate-200/80 text-[10.5px] font-normal text-slate-600 backdrop-blur-xs">
        {orientation === "portrait" ? "পোর্ট্রেট" : "ল্যান্ডস্কেপ"}
      </span>

      {/* Mini paper sheet */}
      <div
        className={`relative z-10 bg-white border border-slate-200/90 shadow-xs rounded-md overflow-hidden transition-transform duration-200 group-hover:scale-[1.03] ${
          orientation === "portrait" ? "w-24 h-20" : "w-44 h-20"
        }`}
      >
        <div
          className="h-3.5 w-full flex items-center justify-center px-2"
          style={{ backgroundColor: headerBg }}
        >
          <span
            className="h-1 w-10 rounded-full"
            style={{
              backgroundColor: isBanner ? "rgba(255,255,255,0.85)" : `${tone}80`,
            }}
          />
        </div>
        <div
          className="grid flex-1 h-[calc(100%-14px)] p-1 gap-[2px]"
          style={{
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
          }}
        >
          {Array.from({ length: rows * cols }).map((_, i) => {
            const isDayCol = i % cols === 0;
            const isAccentFill = !isDayCol && (i * 7 + rows) % 5 === 0;
            return (
              <span
                key={i}
                className="rounded-[1.5px]"
                style={{
                  border: `1px solid ${cellBorder}`,
                  backgroundColor: isDayCol
                    ? isBw
                      ? "#e2e8f0"
                      : `${tone}1a`
                    : isAccentFill
                      ? isBw
                        ? "#f1f5f9"
                        : `${tone}12`
                      : "#ffffff",
                }}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function ClassRoutineList() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [duplicateTarget, setDuplicateTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const {
    routines,
    loading,
    error,
    refetch,
    createMutation,
    duplicateMutation,
    deleteMutation,
  } = useClassRoutines(search);

  const handleCreate = async (payload) => {
    try {
      const res = await createMutation.mutateAsync(payload);
      setCreateOpen(false);
      if (res?.routine?._id) {
        navigate(`/dashboard/class-routine/${res.routine._id}`);
      }
    } catch {
      // Toast handled by hook
    }
  };

  const handleDuplicate = async (payload) => {
    try {
      const res = await duplicateMutation.mutateAsync(payload);
      setDuplicateTarget(null);
      if (res?.routine?._id) {
        navigate(`/dashboard/class-routine/${res.routine._id}`);
      }
    } catch {
      // Toast handled by hook
    }
  };

  const handleConfirmDelete = async (e) => {
    e.preventDefault();
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget._id);
      setDeleteTarget(null);
    } catch {
      // Toast handled by hook
    }
  };

  return (
    <div className="space-y-6 font-bengali">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 sm:p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-slate-800 tracking-tight">
            ক্লাস রুটিন
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm mt-1 font-normal">
            প্রতিটি শ্রেণির জন্য সুন্দর ডিজাইনে রুটিন তৈরি, এডিট, কপি এবং
            PNG/PDF ডাউনলোড বা প্রিন্ট করুন।
          </p>
        </div>
        <Button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 h-11 rounded-xl bg-primary hover:bg-primary/90 text-white text-sm font-normal cursor-pointer"
        >
          <Plus className="size-4" />
          <span>নতুন রুটিন তৈরি করুন</span>
        </Button>
      </div>

      {/* Search */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-sm">
        <div className="relative max-w-md">
          <Search className="size-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="শ্রেণি, শাখা বা রুটিনের নাম লিখে খুঁজুন..."
            className="w-full h-10 pl-10 pr-4 rounded-xl border border-slate-200 text-xs sm:text-sm font-normal focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center p-16 bg-white rounded-2xl border border-slate-100 space-y-3">
          <Loader2 className="size-8 text-primary animate-spin" />
          <p className="text-sm text-slate-500 font-normal">
            রুটিন তালিকা লোড হচ্ছে...
          </p>
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center p-16 bg-white rounded-2xl border border-slate-100 text-center space-y-3">
          <p className="text-sm font-medium text-rose-600">{error}</p>
          <Button variant="outline" onClick={refetch} className="font-normal">
            আবার চেষ্টা করুন
          </Button>
        </div>
      ) : routines.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-14 bg-white rounded-2xl border border-dashed border-slate-200 text-center space-y-3">
          <div className="size-12 rounded-2xl bg-purple-50 text-primary flex items-center justify-center">
            <CalendarDays className="size-6" />
          </div>
          <div className="space-y-1 max-w-sm">
            <p className="text-base font-medium text-slate-800">
              এখনও কোনো ক্লাস রুটিন তৈরি করা হয়নি
            </p>
            <p className="text-xs sm:text-sm text-slate-500 font-normal">
              প্রথম রুটিন তৈরি করে পছন্দের টেমপ্লেট, সময়সূচি ও বিষয়গুলো সাজিয়ে
              নিন।
            </p>
          </div>
          <Button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-white text-sm font-normal cursor-pointer"
          >
            <Plus className="size-4" />
            <span>প্রথম রুটিন তৈরি করুন</span>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {routines.map((rt) => {
            const tpl =
              TEMPLATE_BY_ID[rt.design?.templateId] || TEMPLATE_BY_ID.modern;
            const isBw = rt.design?.templateId === "minimal-bw";
            const accent = isBw
              ? "#334155"
              : rt.design?.accentColor || "#6d28d9";
            const dayCount = Array.isArray(rt.workingDays)
              ? rt.workingDays.length
              : 5;
            const periodCount = Number(rt.periodCount || 0);
            const filledCount = Number(rt.filledSlotCount || 0);
            const totalCells = Math.max(1, dayCount * Math.max(1, periodCount));
            const completionPct = Math.min(
              100,
              Math.round((filledCount / totalCells) * 100),
            );
            const updatedLabel = rt.updatedAt
              ? formatRelativeTime(rt.updatedAt)
              : "";
            const metaTags = [
              rt.className,
              rt.section ? `শাখা: ${rt.section}` : "",
              rt.shift ? `শিফট: ${rt.shift}` : "",
            ].filter(Boolean);

            return (
              <div
                key={rt._id}
                className="group bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:border-purple-200/90 hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col justify-between"
              >
                {/* Interactive Mini Preview Header */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => navigate(`/dashboard/class-routine/${rt._id}`)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      navigate(`/dashboard/class-routine/${rt._id}`);
                    }
                  }}
                  className="relative cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                >
                  <RoutineCardThumbnail
                    templateId={rt.design?.templateId || "modern"}
                    accentColor={accent}
                    dayCount={dayCount}
                    periodCount={periodCount}
                    orientation={rt.design?.orientation || "landscape"}
                  />
                  <span className="absolute top-2.5 right-3 z-10 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-white/95 border border-slate-200/80 text-[10.5px] font-normal text-slate-700 backdrop-blur-xs">
                    <span
                      className="size-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: accent }}
                    />
                    {tpl.name}
                  </span>
                </div>

                {/* Body */}
                <div className="p-4 space-y-3 flex-1">
                  <div className="space-y-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/dashboard/class-routine/${rt._id}`)
                      }
                      className="w-full text-left flex items-start justify-between gap-2 cursor-pointer group/title"
                    >
                      <h3 className="text-[15px] sm:text-base font-medium text-slate-800 group-hover/title:text-primary transition-colors line-clamp-1">
                        {rt.title}
                      </h3>
                      <ArrowUpRight className="size-4 text-slate-300 group-hover/title:text-primary transition-colors shrink-0 mt-0.5" />
                    </button>

                    {metaTags.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {metaTags.map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200/70 text-[11px] font-normal text-slate-600"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Stats row */}
                  <div className="grid grid-cols-3 divide-x divide-purple-200/70 rounded-xl bg-purple-50/60 py-2.5 px-2">
                    <div className="flex flex-col items-center justify-center gap-0.5 text-center px-1">
                      <span className="text-lg font-medium text-slate-900 leading-tight tabular-nums">
                        {dayCount.toLocaleString("bn-BD")}
                      </span>
                      <span className="text-[11px] font-normal text-slate-500">
                        দিন
                      </span>
                    </div>
                    <div className="flex flex-col items-center justify-center gap-0.5 text-center px-1">
                      <span className="text-lg font-medium text-slate-900 leading-tight tabular-nums">
                        {periodCount.toLocaleString("bn-BD")}
                      </span>
                      <span className="text-[11px] font-normal text-slate-500">
                        পিরিয়ড
                      </span>
                    </div>
                    <div className="flex flex-col items-center justify-center gap-0.5 text-center px-1">
                      <span className="text-lg font-medium text-slate-900 leading-tight tabular-nums">
                        {filledCount.toLocaleString("bn-BD")}
                      </span>
                      <span className="text-[11px] font-normal text-slate-500">
                        ঘর পূরণ
                      </span>
                    </div>
                  </div>

                  {/* Progress indicator */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-normal text-slate-500">
                      <span>পূরণের অগ্রগতি</span>
                      <span className="tabular-nums text-slate-700">
                        {completionPct.toLocaleString("bn-BD")}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${completionPct}%`,
                          backgroundColor: accent,
                          opacity: completionPct === 0 ? 0 : 0.85,
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/40 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => navigate(`/dashboard/class-routine/${rt._id}`)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-purple-50 hover:bg-primary text-primary hover:text-white border border-purple-200/70 hover:border-primary text-xs sm:text-[13px] font-normal cursor-pointer transition-colors"
                  >
                    <Edit className="size-3.5" />
                    <span>এডিট ও প্রিভিউ</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    {updatedLabel && (
                      <span
                        title="সর্বশেষ আপডেট"
                        className="hidden sm:inline text-[11px] font-normal text-slate-400 mr-1 whitespace-nowrap"
                      >
                        {updatedLabel}
                      </span>
                    )}
                    <button
                      type="button"
                      title="অন্য শাখা/শ্রেণিতে কপি করুন"
                      aria-label="কপি করুন"
                      onClick={() => setDuplicateTarget(rt)}
                      className="size-8 rounded-lg border border-slate-200 bg-white hover:bg-purple-50 hover:border-purple-200 hover:text-primary text-slate-500 flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <Copy className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      title="মুছে ফেলুন"
                      aria-label="মুছে ফেলুন"
                      onClick={() => setDeleteTarget(rt)}
                      className="size-8 rounded-lg border border-slate-200 bg-white hover:bg-rose-50 hover:border-rose-200 hover:text-rose-600 text-slate-500 flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Modal */}
      <CreateRoutineModal
        key={createOpen ? "create-open" : "create-closed"}
        open={createOpen}
        mode="create"
        isPending={createMutation.isPending}
        onClose={() => setCreateOpen(false)}
        onSubmit={handleCreate}
      />

      {/* Duplicate Modal */}
      <CreateRoutineModal
        key={duplicateTarget?._id || "dup-closed"}
        open={Boolean(duplicateTarget)}
        mode="duplicate"
        sourceRoutine={duplicateTarget}
        isPending={duplicateMutation.isPending}
        onClose={() => setDuplicateTarget(null)}
        onSubmit={handleDuplicate}
      />

      {/* Delete Confirm */}
      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(val) => {
          if (!val && !deleteMutation.isPending) setDeleteTarget(null);
        }}
      >
        <AlertDialogPopup>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-center font-medium text-slate-900">
              রুটিনটি মুছে ফেলবেন?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-center text-slate-500 text-sm">
              “{deleteTarget?.title}” স্থায়ীভাবে মুছে যাবে এবং ফেরত আনা যাবে না।
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>
              বাতিল
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={deleteMutation.isPending}
              onClick={handleConfirmDelete}
              className="bg-rose-600 hover:bg-rose-700 text-white font-normal"
            >
              {deleteMutation.isPending ? "মুছে ফেলা হচ্ছে..." : "হ্যাঁ, মুছুন"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogPopup>
      </AlertDialog>
    </div>
  );
}
