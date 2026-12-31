import { Button } from "@/components/ui/button";
import apiClient from "@/lib/apiClient";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowLeftRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Maximize2,
  Printer,
  Save,
  SlidersHorizontal,
  X,
  ZoomIn,
  ZoomOut,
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
  const previewMainRef = useRef(null);
  const zoomWrapperRef = useRef(null);

  const [editingCell, setEditingCell] = useState(null); // { day, periodKey }
  const [swapSource, setSwapSource] = useState(null); // { day, periodKey }
  const [dragSource, setDragSource] = useState(null);
  const [mobilePanelOpen, setMobilePanelOpen] = useState(false);
  const [desktopPanelOpen, setDesktopPanelOpen] = useState(true);
  const [previewZoom, setPreviewZoom] = useState(1);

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
    styleEl.textContent = `@media print { @page { size: ${paperSize} ${orientation}; margin: 6mm; } }`;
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

  const handleZoomOut = () => {
    setPreviewZoom((z) => Math.max(0.5, Number((z - 0.1).toFixed(2))));
  };

  const handleZoomIn = () => {
    setPreviewZoom((z) => Math.min(1.5, Number((z + 0.1).toFixed(2))));
  };

  const handleZoomReset = () => {
    setPreviewZoom(1);
  };

  const handleZoomFit = () => {
    const mainEl = previewMainRef.current;
    const paperEl = paperRef.current;
    if (!mainEl || !paperEl) return;
    const availW = Math.max(200, mainEl.clientWidth - 48);
    const paperW = Math.max(
      parseFloat(paperEl.style.width) || 0,
      paperEl.scrollWidth || 1,
    );
    const fit = Math.max(0.5, Math.min(1.2, availW / paperW));
    setPreviewZoom(Number((Math.round(fit * 20) / 20).toFixed(2)));
  };

  const handlePrint = () => {
    const el = paperRef.current;
    const zoomEl = zoomWrapperRef.current;
    const paperMmMap = {
      A4: { w: 210, h: 297 },
      Legal: { w: 215.9, h: 355.6 },
      Letter: { w: 215.9, h: 279.4 },
    };
    const base = paperMmMap[paperSize] || paperMmMap.A4;
    const isLandscape = orientation !== "portrait";
    const mmToPx = 96 / 25.4;
    const marginMm = 6;
    const availW = ((isLandscape ? base.h : base.w) - marginMm * 2) * mmToPx;
    const availH = ((isLandscape ? base.w : base.h) - marginMm * 2) * mmToPx;

    if (el) {
      // Temporarily reset zoom & minHeight to measure exact unzoomed natural size for 1-page print fit
      const prevWrapperZoom = zoomEl ? zoomEl.style.zoom : "";
      const prevMinHeight = el.style.minHeight;
      const prevPadding = el.style.padding;
      if (zoomEl) zoomEl.style.zoom = "1";
      el.style.minHeight = "0px";
      el.style.padding = "12px 16px";
      const naturalW = Math.max(
        parseFloat(el.style.width) || 0,
        el.scrollWidth || 0,
        el.getBoundingClientRect().width || 1,
      );
      const naturalH = Math.max(
        el.scrollHeight || 0,
        el.getBoundingClientRect().height || 1,
      );
      if (zoomEl) zoomEl.style.zoom = prevWrapperZoom;
      el.style.minHeight = prevMinHeight;
      el.style.padding = prevPadding;
      const printZoom = Math.min(1, availW / naturalW, availH / naturalH);
      // Match full printable page height after zoom so justify-between pins signatures/footer to the bottom like the preview
      const printMinHeightPx = Math.max(
        0,
        Math.floor(availH / printZoom) - 2,
      );
      document.documentElement.style.setProperty(
        "--rt-print-zoom",
        String(Number(printZoom.toFixed(4))),
      );
      document.documentElement.style.setProperty(
        "--rt-print-min-height",
        `${printMinHeightPx}px`,
      );
    }

    document.body.setAttribute("data-print-mode", "class-routine");
    const cleanup = () => {
      document.body.removeAttribute("data-print-mode");
      document.documentElement.style.removeProperty("--rt-print-zoom");
      document.documentElement.style.removeProperty("--rt-print-min-height");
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
            onClick={handlePrint}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary hover:bg-primary/90 text-xs font-normal text-white cursor-pointer"
          >
            <Printer className="size-3.5" />
            <span>প্রিন্ট</span>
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
        {/* Scrollable Paper Preview Area with pinned floating zoom pill */}
        <div className="relative flex-1 min-w-0 flex flex-col overflow-hidden print:block print:overflow-visible">
          <main
            ref={previewMainRef}
            className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8 pb-20 print:p-0 print:overflow-visible"
          >
            <div className="w-fit min-w-full flex justify-center print:block">
              <div
                ref={zoomWrapperRef}
                data-routine-zoom-wrapper="true"
                style={{ zoom: previewZoom }}
                className="shrink-0 print:block"
              >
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
            </div>
          </main>

          {/* Floating Bottom-Right Zoom Pill */}
          <div
            role="group"
            aria-label="রুটিন প্রিভিউ জুম কন্ট্রোল"
            className="absolute bottom-4 right-4 z-20 inline-flex items-center gap-0.5 rounded-full border border-slate-200/90 bg-white/95 backdrop-blur-xs shadow-md px-1.5 py-1 text-xs font-normal text-slate-700 print:hidden"
          >
            <button
              type="button"
              onClick={handleZoomOut}
              disabled={previewZoom <= 0.5}
              title="জুম আউট"
              aria-label="জুম আউট"
              className="size-7 rounded-full flex items-center justify-center hover:bg-purple-50 hover:text-primary disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              <ZoomOut className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={handleZoomReset}
              title="১০০%-এ রিসেট করুন"
              aria-label="জুম ১০০% রিসেট"
              className="min-w-[44px] px-1.5 py-1 rounded-full hover:bg-slate-100 tabular-nums text-center cursor-pointer transition-colors"
            >
              {Math.round(previewZoom * 100).toLocaleString("bn-BD")}%
            </button>
            <button
              type="button"
              onClick={handleZoomIn}
              disabled={previewZoom >= 1.5}
              title="জুম ইন"
              aria-label="জুম ইন"
              className="size-7 rounded-full flex items-center justify-center hover:bg-purple-50 hover:text-primary disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              <ZoomIn className="size-3.5" />
            </button>
            <span className="w-px h-4 bg-slate-200 mx-0.5" aria-hidden="true" />
            <button
              type="button"
              onClick={handleZoomFit}
              title="স্ক্রিন অনুযায়ী ফিট করুন"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-full hover:bg-purple-50 hover:text-primary cursor-pointer transition-colors"
            >
              <Maximize2 className="size-3" />
              <span>ফিট</span>
            </button>
          </div>
        </div>

        {/* Outside Top Seam Toggle Handle (Desktop) */}
        <div className="hidden lg:flex relative w-0 shrink-0 items-start z-20 print:hidden">
          <button
            type="button"
            onClick={() => setDesktopPanelOpen((prev) => !prev)}
            aria-expanded={desktopPanelOpen}
            aria-controls="routine-controls-sidebar"
            aria-label={desktopPanelOpen ? "প্যানেল লুকান" : "প্যানেল দেখান"}
            title={desktopPanelOpen ? "প্যানেল লুকান" : "প্যানেল দেখান"}
            className="mt-6 -ml-6 size-6 shrink-0 flex items-center justify-center cursor-pointer transition-colors shadow-sm rounded-l-md rounded-r-none border border-r-0 bg-primary border-primary text-white hover:bg-primary/90"
          >
            {desktopPanelOpen ? (
              <ChevronRight className="size-3.5 shrink-0" />
            ) : (
              <ChevronLeft className="size-3.5 shrink-0" />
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
