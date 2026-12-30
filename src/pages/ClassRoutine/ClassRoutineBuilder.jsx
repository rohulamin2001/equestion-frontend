import { Button } from "@/components/ui/button";
import apiClient from "@/lib/apiClient";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowLeftRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  ImageDown,
  Loader2,
  Printer,
  Save,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import RoutineCellEditorDialog from "./components/RoutineCellEditorDialog";
import RoutineControlsPanel from "./components/RoutineControlsPanel";
import RoutinePaperPreview from "./components/RoutinePaperPreview";
import { useRoutineEditor } from "./hooks/useRoutineEditor";

export default function ClassRoutineBuilder() {
  const { routineId } = useParams();
  const navigate = useNavigate();
  const paperRef = useRef(null);

  const [editingCell, setEditingCell] = useState(null); // { day, periodKey }
  const [swapSource, setSwapSource] = useState(null); // { day, periodKey }
  const [dragSource, setDragSource] = useState(null);
  const [mobilePanelOpen, setMobilePanelOpen] = useState(false);
  const [desktopPanelOpen, setDesktopPanelOpen] = useState(true);
  const [exportingType, setExportingType] = useState(""); // "" | "png" | "pdf"

  const {
    routine,
    loading,
    error,
    slotMap,
    saveState,
    saveNow,
    updateMetaField,
    updateDesignField,
    toggleWorkingDay,
    setWorkingDaysPreset,
    updatePeriod,
    addPeriodColumn,
    removePeriodColumn,
    movePeriodColumn,
    upsertSlot,
    swapSlots,
  } = useRoutineEditor(routineId);

  // Lazy cached subject name suggestions from DB (never blocks initial render)
  const { data: subjectSuggestions = [] } = useQuery({
    queryKey: ["routineSubjectSuggestions"],
    queryFn: async () => {
      const res = await apiClient.get("/subjects");
      const list = Array.isArray(res.data?.subjects)
        ? res.data.subjects
        : Array.isArray(res.data)
          ? res.data
          : [];
      return Array.from(
        new Set(
          list.map((s) => String(s?.subjectName || "").trim()).filter(Boolean),
        ),
      );
    },
    staleTime: 5 * 60_000,
    enabled: Boolean(editingCell),
  });

  // Dynamic @page orientation for native browser Print
  const orientation = routine?.design?.orientation || "landscape";
  const paperSize = routine?.design?.paperSize || "A4";
  useEffect(() => {
    const styleId = "dynamic-routine-page-style";
    let styleEl = document.getElementById(styleId);
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = `@media print { @page { size: ${paperSize} ${orientation}; margin: 8mm; } }`;
    return () => {
      styleEl?.remove();
    };
  }, [orientation, paperSize]);

  const handleCellClick = useCallback(
    (day, periodKey) => {
      if (swapSource) {
        if (swapSource.day === day && swapSource.periodKey === periodKey) {
          setSwapSource(null);
          return;
        }
        swapSlots(swapSource, { day, periodKey });
        setSwapSource(null);
        toast.success("ঘর দুটি অদল-বদল হয়েছে।");
        return;
      }
      setEditingCell({ day, periodKey });
    },
    [swapSource, swapSlots],
  );

  const handleDragStartSlot = useCallback((day, periodKey) => {
    setDragSource({ day, periodKey });
  }, []);

  const handleDropSlot = useCallback(
    (day, periodKey) => {
      if (dragSource) {
        swapSlots(dragSource, { day, periodKey });
        setDragSource(null);
      }
    },
    [dragSource, swapSlots],
  );

  const handleStartSwap = useCallback((day, periodKey) => {
    setSwapSource({ day, periodKey });
    toast.info("এখন যে ঘরের সাথে বদলাতে চান সেটিতে ক্লিক করুন।");
  }, []);

  const handleClearSlot = useCallback(
    (day, periodKey) => {
      upsertSlot(day, periodKey, { subject: "", teacher: "", room: "" });
    },
    [upsertSlot],
  );

  const handleExport = async (type) => {
    if (!paperRef.current || exportingType) return;
    setExportingType(type);
    const toastId = toast.loading(
      type === "png"
        ? "PNG ছবি তৈরি হচ্ছে..."
        : "PDF তৈরি হচ্ছে, অনুগ্রহ করে অপেক্ষা করুন...",
    );
    try {
      // Dynamically imported on demand so initial page bundle stays ultra-light
      const mod = await import("./utils/exportRoutine");
      if (type === "png") {
        await mod.exportRoutinePng({
          element: paperRef.current,
          title: routine?.title || "class-routine",
          fontFamily: routine?.design?.fontFamily || "SolaimanLipi",
        });
        toast.success("PNG ছবি ডাউনলোড হয়েছে!", { id: toastId });
      } else {
        await mod.exportRoutinePdf({
          element: paperRef.current,
          title: routine?.title || "class-routine",
          fontFamily: routine?.design?.fontFamily || "SolaimanLipi",
          paperSize: routine?.design?.paperSize || "A4",
          orientation: routine?.design?.orientation || "landscape",
        });
        toast.success("PDF সফলভাবে ডাউনলোড হয়েছে!", { id: toastId });
      }
    } catch (err) {
      toast.error(err?.message || "ডাউনলোড করা যায়নি। আবার চেষ্টা করুন।", {
        id: toastId,
      });
    } finally {
      setExportingType("");
    }
  };

  const handlePrint = () => {
    document.body.setAttribute("data-print-mode", "class-routine");
    const cleanup = () => {
      document.body.removeAttribute("data-print-mode");
      window.removeEventListener("afterprint", cleanup);
    };
    window.addEventListener("afterprint", cleanup);
    window.print();
  };

  const editingPeriodLabel =
    editingCell && Array.isArray(routine?.periods)
      ? routine.periods.find((p) => p.key === editingCell.periodKey)?.label ||
        ""
      : "";

  const editingSlot = editingCell
    ? slotMap.get(`${editingCell.day}:${editingCell.periodKey}`) || null
    : null;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-3 font-bengali">
        <Loader2 className="size-8 text-primary animate-spin" />
        <p className="text-sm text-slate-500">ক্লাস রুটিন লোড হচ্ছে...</p>
      </div>
    );
  }

  if (error || !routine) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-3 font-bengali text-center">
        <p className="text-sm font-medium text-rose-600">
          {error || "রুটিন পাওয়া যায়নি।"}
        </p>
        <Button
          variant="outline"
          onClick={() => navigate("/dashboard/class-routine")}
          className="font-normal"
        >
          তালিকায় ফিরে যান
        </Button>
      </div>
    );
  }

  const controlsProps = {
    routine,
    updateMetaField,
    updateDesignField,
    toggleWorkingDay,
    setWorkingDaysPreset,
    updatePeriod,
    addPeriodColumn,
    removePeriodColumn,
    movePeriodColumn,
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] -m-6 lg:-m-8 bg-slate-100/70 font-bengali print:m-0 print:h-auto print:bg-white">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-5 py-2.5 bg-white border-b border-slate-200 shrink-0 print:hidden">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => navigate("/dashboard/class-routine")}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-normal text-slate-700 hover:bg-slate-50 cursor-pointer shrink-0"
          >
            <ArrowLeft className="size-3.5" />
            <span className="hidden sm:inline">তালিকা</span>
          </button>
          <span className="text-sm font-medium text-slate-800 truncate max-w-[160px] sm:max-w-[280px]">
            {routine.title}
          </span>
          <span className="hidden md:inline-flex items-center gap-1 text-[11px] font-normal text-slate-500">
            {saveState === "saving" ? (
              <>
                <Loader2 className="size-3 animate-spin" /> সেভ হচ্ছে...
              </>
            ) : saveState === "saved" ? (
              <>
                <Check className="size-3 text-emerald-600" /> সেভ হয়েছে
              </>
            ) : saveState === "dirty" ? (
              "পরিবর্তন বাকি..."
            ) : saveState === "error" ? (
              <span className="text-rose-600">সেভ ব্যর্থ</span>
            ) : null}
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => setMobilePanelOpen(true)}
            className="lg:hidden inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-normal text-slate-700 cursor-pointer"
          >
            <SlidersHorizontal className="size-3.5" />
            <span>ডিজাইন</span>
          </button>
          <button
            type="button"
            onClick={saveNow}
            disabled={saveState === "saving"}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-normal text-slate-700 cursor-pointer disabled:opacity-50"
          >
            <Save className="size-3.5" />
            <span>সেভ</span>
          </button>
          <button
            type="button"
            disabled={Boolean(exportingType)}
            onClick={() => handleExport("png")}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100 text-xs font-normal text-emerald-800 cursor-pointer disabled:opacity-50"
          >
            {exportingType === "png" ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <ImageDown className="size-3.5" />
            )}
            <span>PNG</span>
          </button>
          <button
            type="button"
            disabled={Boolean(exportingType)}
            onClick={() => handleExport("pdf")}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary hover:bg-primary/90 text-xs font-normal text-white cursor-pointer disabled:opacity-50"
          >
            {exportingType === "pdf" ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Download className="size-3.5" />
            )}
            <span>PDF</span>
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-purple-200 bg-white hover:bg-purple-50 text-xs font-normal text-purple-800 cursor-pointer"
          >
            <Printer className="size-3.5" />
            <span className="hidden sm:inline">প্রিন্ট</span>
          </button>
        </div>
      </div>

      {/* Tap-to-swap banner */}
      {swapSource && (
        <div className="px-4 py-2 bg-purple-50 border-b border-purple-200 flex items-center justify-between gap-2 text-xs text-purple-800 shrink-0 print:hidden">
          <span className="inline-flex items-center gap-1.5">
            <ArrowLeftRight className="size-3.5" />
            <span>
              অদল-বদল মোড চালু — যে ঘরের সাথে বদলাতে চান সেটিতে ক্লিক করুন।
            </span>
          </span>
          <button
            type="button"
            onClick={() => setSwapSource(null)}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-purple-200 text-xs cursor-pointer"
          >
            <X className="size-3" /> বাতিল
          </button>
        </div>
      )}

      {/* Workspace Body */}
      <div className="flex flex-1 min-h-0 overflow-hidden print:overflow-visible print:block">
        {/* Scrollable Paper Preview Area */}
        <main className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8 print:p-0 print:overflow-visible">
          <p className="text-center text-xs text-slate-500 mb-3 print:hidden">
            যেকোনো ঘরে ক্লিক করে বিষয়/শিক্ষক/রুম এডিট করুন • ডেস্কটপে টেনে এনে
            (drag &amp; drop) ঘর অদল-বদল করুন
          </p>
          <div className="w-fit min-w-full flex justify-center print:block">
            <RoutinePaperPreview
              ref={paperRef}
              routine={routine}
              slotMap={slotMap}
              swapSource={swapSource}
              onCellClick={handleCellClick}
              onDragStartSlot={handleDragStartSlot}
              onDropSlot={handleDropSlot}
            />
          </div>
        </main>

        {/* Outside Top Seam Toggle Handle (Desktop) */}
        <div className="hidden lg:flex relative w-0 shrink-0 items-start z-20 print:hidden">
          <button
            type="button"
            onClick={() => setDesktopPanelOpen((prev) => !prev)}
            aria-expanded={desktopPanelOpen}
            aria-controls="routine-controls-sidebar"
            aria-label={desktopPanelOpen ? "প্যানেল লুকান" : "প্যানেল দেখান"}
            title={desktopPanelOpen ? "প্যানেল লুকান" : "প্যানেল দেখান"}
            className={`mt-4 size-9 shrink-0 flex items-center justify-center cursor-pointer transition-colors shadow-md border ${
              desktopPanelOpen
                ? "-ml-[18px] rounded-full bg-white border-purple-300 text-primary hover:bg-purple-50"
                : "-ml-9 rounded-l-xl border-r-0 bg-primary border-primary text-white hover:bg-primary/90"
            }`}
          >
            {desktopPanelOpen ? (
              <ChevronRight className="size-4 shrink-0" />
            ) : (
              <ChevronLeft className="size-4 shrink-0" />
            )}
          </button>
        </div>

        {/* Desktop Controls Sidebar (Right) */}
        <aside
          id="routine-controls-sidebar"
          aria-hidden={!desktopPanelOpen}
          className={`hidden ${
            desktopPanelOpen ? "lg:flex" : "lg:hidden"
          } w-[300px] xl:w-[330px] 2xl:w-[350px] shrink-0 border-l border-slate-200 bg-white flex-col overflow-hidden print:hidden`}
        >
          <RoutineControlsPanel {...controlsProps} />
        </aside>
      </div>

      {/* Mobile Controls Drawer (lightweight zero-portal slide-over) */}
      {mobilePanelOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex justify-end print:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="রুটিন ডিজাইন ও সময়সূচি"
        >
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobilePanelOpen(false)}
          />
          <div className="relative z-10 w-[300px] max-w-[90vw] h-full bg-white shadow-2xl flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 shrink-0">
              <span className="text-base font-medium text-slate-800 font-bengali">
                রুটিন ডিজাইন ও সময়সূচি
              </span>
              <button
                type="button"
                aria-label="বন্ধ করুন"
                onClick={() => setMobilePanelOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0">
              <RoutineControlsPanel {...controlsProps} />
            </div>
          </div>
        </div>
      )}

      {/* Single Shared Cell Editor Dialog */}
      <RoutineCellEditorDialog
        key={
          editingCell
            ? `${editingCell.day}:${editingCell.periodKey}`
            : "cell-editor-closed"
        }
        open={Boolean(editingCell)}
        target={editingCell}
        initialSlot={editingSlot}
        periodLabel={editingPeriodLabel}
        subjectSuggestions={subjectSuggestions}
        onClose={() => setEditingCell(null)}
        onSave={upsertSlot}
        onClear={handleClearSlot}
        onStartSwap={handleStartSwap}
      />
    </div>
  );
}
