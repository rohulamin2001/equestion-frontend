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
import CreateRoutineModal from "./components/CreateRoutineModal";
import { TEMPLATE_BY_ID } from "./constants/routineTemplates";
import { useClassRoutines } from "./hooks/useClassRoutines";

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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {routines.map((rt) => {
            const tpl =
              TEMPLATE_BY_ID[rt.design?.templateId] || TEMPLATE_BY_ID.modern;
            const accent = rt.design?.accentColor || "#6d28d9";
            const dayCount = Array.isArray(rt.workingDays)
              ? rt.workingDays.length
              : 5;

            return (
              <div
                key={rt._id}
                className="bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:border-purple-200 transition overflow-hidden flex flex-col justify-between"
              >
                <div
                  className="h-1.5 w-full"
                  style={{ backgroundColor: accent }}
                />
                <div className="p-4 space-y-3 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-[15px] font-medium text-slate-800 truncate">
                        {rt.title}
                      </h3>
                      <p className="text-xs text-slate-500 font-normal mt-0.5 truncate">
                        {[
                          rt.className,
                          rt.section && `শাখা: ${rt.section}`,
                          rt.shift,
                        ]
                          .filter(Boolean)
                          .join(" • ") || "সাধারণ রুটিন"}
                      </p>
                    </div>
                    <span className="shrink-0 px-2 py-0.5 rounded-md border border-slate-200 bg-slate-50 text-[11px] font-normal text-slate-600">
                      {tpl.name}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 font-normal">
                    <span>{dayCount.toLocaleString("bn-BD")} দিন</span>
                    <span>•</span>
                    <span>
                      {(rt.periodCount || 0).toLocaleString("bn-BD")} পিরিয়ড
                    </span>
                    <span>•</span>
                    <span>
                      {(rt.filledSlotCount || 0).toLocaleString("bn-BD")}টি ঘর
                      পূরণ
                    </span>
                  </div>
                </div>

                <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/40 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => navigate(`/dashboard/class-routine/${rt._id}`)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-primary hover:bg-primary/90 text-white text-xs sm:text-sm font-normal cursor-pointer transition"
                  >
                    <Edit className="size-3.5" />
                    <span>এডিট ও প্রিভিউ</span>
                  </button>
                  <button
                    type="button"
                    title="অন্য শাখা/শ্রেণিতে কপি করুন"
                    aria-label="কপি করুন"
                    onClick={() => setDuplicateTarget(rt)}
                    className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-purple-50 hover:text-primary text-slate-600 cursor-pointer transition"
                  >
                    <Copy className="size-4" />
                  </button>
                  <button
                    type="button"
                    title="মুছে ফেলুন"
                    aria-label="মুছে ফেলুন"
                    onClick={() => setDeleteTarget(rt)}
                    className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-rose-50 hover:text-rose-600 text-slate-500 cursor-pointer transition"
                  >
                    <Trash2 className="size-4" />
                  </button>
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
