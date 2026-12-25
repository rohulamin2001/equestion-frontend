import { ModalCancelButton } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { NativeSelect } from "@/components/ui/native-select";
import apiClient from "@/lib/apiClient";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Plus, RotateCcw, Undo2 } from "lucide-react";
import { useState } from "react";
import {
  REWARD_EVENT_LABELS,
  formatBnDateTime,
  toBnNumber,
} from "../constants/rewardConstants";

function makeClientRequestId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID().replace(/-/g, "");
  }
  return `adj_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export default function AdminRewardsLedgerTab({
  entries,
  pagination,
  isLoading,
  isError,
  onRefetch,
  page,
  setPage,
  filters,
  updateFilter,
  resetFilters,
  isSuperAdmin,
  adjustMutation,
  reverseMutation,
}) {
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [subSearch, setSubSearch] = useState("");
  const [adjustForm, setAdjustForm] = useState({
    userId: "",
    direction: "CREDIT",
    points: "5",
    reason: "",
    clientRequestId: "",
  });

  const [reverseTarget, setReverseTarget] = useState(null);
  const [reverseReason, setReverseReason] = useState("");

  const { data: subUsers = [], isFetching: loadingSubs } = useQuery({
    queryKey: ["rewardSubscriberPicker", subSearch],
    queryFn: async () => {
      const res = await apiClient.get("/rewards/admin/subscribers", {
        params: { q: subSearch },
      });
      return res.data?.users || [];
    },
    enabled: adjustOpen,
    staleTime: 15_000,
  });

  const openAdjustModal = () => {
    setAdjustForm({
      userId: filters.userId || "",
      direction: "CREDIT",
      points: "5",
      reason: "",
      clientRequestId: makeClientRequestId(),
    });
    setSubSearch("");
    setAdjustOpen(true);
  };

  const handleAdjustSubmit = async (e) => {
    e.preventDefault();
    try {
      await adjustMutation.mutateAsync({
        userId: adjustForm.userId,
        direction: adjustForm.direction,
        points: Number(adjustForm.points),
        reason: adjustForm.reason.trim(),
        clientRequestId: adjustForm.clientRequestId,
      });
      setAdjustOpen(false);
    } catch {
      // handled by mutation toast
    }
  };

  const handleReverseSubmit = async (e) => {
    e.preventDefault();
    if (!reverseTarget) return;
    try {
      await reverseMutation.mutateAsync({
        ledgerEntryId: reverseTarget._id,
        reason: reverseReason.trim(),
      });
      setReverseTarget(null);
      setReverseReason("");
    } catch {
      // handled by mutation toast
    }
  };

  return (
    <div className="space-y-4 font-bengali">
      {/* Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <p className="text-sm font-medium text-slate-800">
            পয়েন্ট লেজার (মোট {toBnNumber(pagination.total)} টি এন্ট্রি)
          </p>
          <button
            type="button"
            onClick={openAdjustModal}
            className="inline-flex h-9 items-center gap-1.5 px-4 rounded-xl bg-primary text-white text-xs sm:text-sm font-normal cursor-pointer"
          >
            <Plus className="size-4" />
            ম্যানুয়াল পয়েন্ট যোগ / বিয়োগ
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <input
            type="text"
            value={filters.search}
            onChange={(e) => updateFilter("search", e.target.value)}
            placeholder="নাম বা ফোন নম্বর..."
            className="h-10 px-3 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-normal text-slate-800 focus:border-primary focus:ring-2 focus:ring-purple-100 focus:outline-none"
          />
          <NativeSelect
            aria-label="দিক ফিল্টার"
            value={filters.direction}
            onChange={(e) => updateFilter("direction", e.target.value)}
            className="text-xs sm:text-sm font-normal"
          >
            <option value="all">সব (CREDIT ও DEBIT)</option>
            <option value="CREDIT">শুধু যোগ (CREDIT)</option>
            <option value="DEBIT">শুধু কর্তন (DEBIT)</option>
          </NativeSelect>
          <NativeSelect
            aria-label="ইভেন্ট ধরণ ফিল্টার"
            value={filters.eventType}
            onChange={(e) => updateFilter("eventType", e.target.value)}
            className="text-xs sm:text-sm font-normal"
          >
            <option value="">সকল ইভেন্ট</option>
            {Object.entries(REWARD_EVENT_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </NativeSelect>
          <input
            type="date"
            aria-label="তারিখ থেকে"
            value={filters.startDate}
            max={filters.endDate || undefined}
            onChange={(e) => updateFilter("startDate", e.target.value)}
            className="h-10 px-3 rounded-xl border border-slate-200 bg-white text-xs font-normal text-slate-700"
          />
          <input
            type="date"
            aria-label="তারিখ পর্যন্ত"
            value={filters.endDate}
            min={filters.startDate || undefined}
            onChange={(e) => updateFilter("endDate", e.target.value)}
            className="h-10 px-3 rounded-xl border border-slate-200 bg-white text-xs font-normal text-slate-700"
          />
        </div>

        {(filters.userId ||
          filters.direction !== "all" ||
          filters.eventType ||
          filters.search ||
          filters.startDate ||
          filters.endDate) && (
          <div className="flex items-center gap-2 text-xs text-slate-600">
            {filters.userId && (
              <span className="px-2.5 py-0.5 rounded-full bg-purple-50 text-primary border border-purple-200/70">
                নির্দিষ্ট সাবস্ক্রাইবার ফিল্টার চালু
              </span>
            )}
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs text-slate-500 hover:text-rose-600 underline underline-offset-2 cursor-pointer"
            >
              সব ফিল্টার রিসেট
            </button>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-4">
        {isLoading ? (
          <div className="py-14 flex items-center justify-center gap-2 text-slate-500 text-sm">
            <Loader2 className="size-4 animate-spin text-primary" />
            <span>লেজার লোড হচ্ছে...</span>
          </div>
        ) : isError ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center space-y-2">
            <p className="text-sm text-rose-700">
              লেজার লোড করতে ব্যর্থ হয়েছে।
            </p>
            <button
              type="button"
              onClick={() => onRefetch()}
              className="inline-flex items-center gap-1 px-4 py-1.5 rounded-lg border border-rose-300 bg-white text-xs text-rose-700 cursor-pointer"
            >
              <RotateCcw className="size-3.5" />
              আবার চেষ্টা করুন
            </button>
          </div>
        ) : entries.length === 0 ? (
          <p className="py-10 text-center text-sm font-normal text-slate-500">
            কোনো রিওয়ার্ড লেজার এন্ট্রি পাওয়া যায়নি।
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full min-w-[820px] text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <th className="py-2.5 px-3 font-medium">তারিখ</th>
                  <th className="py-2.5 px-3 font-medium">সাবস্ক্রাইবার</th>
                  <th className="py-2.5 px-3 font-medium">ধরণ ও বিবরণ</th>
                  <th className="py-2.5 px-3 font-medium text-right">পয়েন্ট</th>
                  <th className="py-2.5 px-3 font-medium text-right">
                    আগে → পরে
                  </th>
                  <th className="py-2.5 px-3 font-medium">প্রদানকারী</th>
                  {isSuperAdmin && (
                    <th className="py-2.5 px-3 font-medium text-right">
                      অ্যাকশন
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {entries.map((entry) => {
                  const isCredit = entry.direction === "CREDIT";
                  const canReverse =
                    isSuperAdmin &&
                    entry.eventType !== "POINT_REVERSAL" &&
                    !entry.isReversed;
                  return (
                    <tr key={entry._id}>
                      <td className="py-2.5 px-3 text-xs text-slate-500 whitespace-nowrap">
                        {formatBnDateTime(entry.createdAt)}
                      </td>
                      <td className="py-2.5 px-3">
                        <p className="text-slate-800 font-normal">
                          {entry.userId?.fullName || "ব্যবহারকারী"}
                        </p>
                        <p className="text-xs text-slate-500 font-sans">
                          {entry.userId?.phoneNumber || "—"}
                        </p>
                      </td>
                      <td className="py-2.5 px-3 max-w-[280px]">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-[11px] border mb-1 ${
                            entry.eventType === "POINT_REVERSAL"
                              ? "bg-amber-50 text-amber-800 border-amber-200"
                              : isCredit
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-rose-50 text-rose-700 border-rose-200"
                          }`}
                        >
                          {REWARD_EVENT_LABELS[entry.eventType] ||
                            entry.eventType}
                        </span>
                        <p className="text-xs text-slate-600 font-normal">
                          {entry.description}
                        </p>
                      </td>
                      <td
                        className={`py-2.5 px-3 text-right tabular-nums font-medium whitespace-nowrap ${
                          isCredit ? "text-emerald-700" : "text-rose-700"
                        }`}
                      >
                        {isCredit ? "+" : "-"}
                        {toBnNumber(entry.points)}
                      </td>
                      <td className="py-2.5 px-3 text-right tabular-nums text-xs text-slate-600 whitespace-nowrap">
                        {toBnNumber(entry.balanceBefore)} →{" "}
                        {toBnNumber(entry.balanceAfter)}
                      </td>
                      <td className="py-2.5 px-3 text-xs text-slate-600 whitespace-nowrap">
                        {entry.actorType === "SYSTEM"
                          ? "সিস্টেম"
                          : entry.actorId?.fullName || "অ্যাডমিন"}
                      </td>
                      {isSuperAdmin && (
                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
                          {entry.isReversed ? (
                            <span className="text-xs text-slate-400">
                              রিভার্সড
                            </span>
                          ) : canReverse ? (
                            <button
                              type="button"
                              onClick={() => {
                                setReverseTarget(entry);
                                setReverseReason("");
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-xs font-normal text-slate-700 cursor-pointer"
                            >
                              <Undo2 className="size-3" />
                              রিভার্স
                            </button>
                          ) : (
                            <span className="text-xs text-slate-300">—</span>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {pagination.pages > 1 && (
          <div className="flex items-center justify-between text-xs sm:text-sm text-slate-600">
            <span>
              পৃষ্ঠা {toBnNumber(page)} / {toBnNumber(pagination.pages)}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3.5 py-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40 cursor-pointer"
              >
                পূর্ববর্তী
              </button>
              <button
                type="button"
                disabled={page >= pagination.pages}
                onClick={() =>
                  setPage((p) => Math.min(pagination.pages, p + 1))
                }
                className="px-3.5 py-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40 cursor-pointer"
              >
                পরবর্তী
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Manual Adjust Modal */}
      <Dialog open={adjustOpen} onOpenChange={setAdjustOpen}>
        <DialogContent
          showCloseButton={false}
          className="max-w-lg p-0 rounded-2xl overflow-hidden bg-white border border-slate-200 font-bengali"
        >
          <div className="px-6 py-4 border-b border-slate-200 bg-white">
            <DialogTitle className="text-base sm:text-lg font-medium text-slate-900">
              ম্যানুয়াল পয়েন্ট যোগ / বিয়োগ
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm font-normal text-slate-500 mt-0.5">
              প্রতিটি সমন্বয় স্থায়ীভাবে লেজার ও অডিট লগে সংরক্ষিত থাকবে।
            </DialogDescription>
          </div>

          <form onSubmit={handleAdjustSubmit}>
            <div className="p-6 space-y-4 text-sm">
              <div className="space-y-1.5">
                <label className="text-xs sm:text-sm font-normal text-slate-600 block">
                  সাবস্ক্রাইবার খুঁজুন ও নির্বাচন করুন
                </label>
                <input
                  type="text"
                  value={subSearch}
                  onChange={(e) => setSubSearch(e.target.value)}
                  placeholder="নাম বা মোবাইল নম্বর লিখে খুঁজুন..."
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-normal text-slate-800"
                />
                <NativeSelect
                  aria-label="সাবস্ক্রাইবার নির্বাচন"
                  value={adjustForm.userId}
                  onChange={(e) =>
                    setAdjustForm((prev) => ({
                      ...prev,
                      userId: e.target.value,
                    }))
                  }
                  className="text-xs sm:text-sm font-normal"
                  required
                >
                  <option value="">
                    {loadingSubs
                      ? "লোড হচ্ছে..."
                      : "সাবস্ক্রাইবার নির্বাচন করুন"}
                  </option>
                  {subUsers.map((u) => (
                    <option key={u._id} value={u._id}>
                      {u.fullName || "সাবস্ক্রাইবার"} ({u.phoneNumber}) —{" "}
                      {toBnNumber(u.rewardPointsBalance)} পয়েন্ট
                    </option>
                  ))}
                </NativeSelect>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs sm:text-sm font-normal text-slate-600 block">
                    সমন্বয়ের ধরণ
                  </label>
                  <NativeSelect
                    aria-label="সমন্বয়ের ধরণ"
                    value={adjustForm.direction}
                    onChange={(e) =>
                      setAdjustForm((prev) => ({
                        ...prev,
                        direction: e.target.value,
                      }))
                    }
                    className="text-xs sm:text-sm font-normal"
                  >
                    <option value="CREDIT">পয়েন্ট যোগ (CREDIT)</option>
                    <option value="DEBIT">পয়েন্ট কর্তন (DEBIT)</option>
                  </NativeSelect>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs sm:text-sm font-normal text-slate-600 block">
                    পয়েন্ট সংখ্যা
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={adjustForm.points}
                    onChange={(e) =>
                      setAdjustForm((prev) => ({
                        ...prev,
                        points: e.target.value,
                      }))
                    }
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-800 tabular-nums"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs sm:text-sm font-normal text-slate-600 block">
                  কারণ (বাধ্যতামূলক, ৩–৫০০ অক্ষর)
                </label>
                <textarea
                  rows={3}
                  minLength={3}
                  maxLength={500}
                  required
                  value={adjustForm.reason}
                  onChange={(e) =>
                    setAdjustForm((prev) => ({
                      ...prev,
                      reason: e.target.value,
                    }))
                  }
                  placeholder="কেন পয়েন্ট যোগ বা কর্তন করা হচ্ছে তার স্পষ্ট বিবরণ লিখুন..."
                  className="w-full p-3 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-normal text-slate-800"
                />
              </div>
            </div>

            <DialogFooter className="mt-0 px-6 py-3.5 border-t border-slate-200 bg-white flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-0 gap-2">
              <DialogClose asChild>
                <ModalCancelButton className="font-normal font-bengali">
                  বাতিল করুন
                </ModalCancelButton>
              </DialogClose>
              <button
                type="submit"
                disabled={adjustMutation.isPending}
                className="inline-flex h-10 items-center justify-center gap-1.5 px-5 rounded-xl bg-primary text-white text-sm font-normal cursor-pointer disabled:opacity-50"
              >
                {adjustMutation.isPending && (
                  <Loader2 className="size-4 animate-spin" />
                )}
                সংরক্ষণ করুন
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Reverse Entry Modal (Super Admin Only) */}
      <Dialog
        open={Boolean(reverseTarget)}
        onOpenChange={(val) => !val && setReverseTarget(null)}
      >
        <DialogContent
          showCloseButton={false}
          className="max-w-md p-0 rounded-2xl overflow-hidden bg-white border border-slate-200 font-bengali"
        >
          <div className="px-6 py-4 border-b border-slate-200 bg-white">
            <DialogTitle className="text-base sm:text-lg font-medium text-slate-900">
              লেজার এন্ট্রি রিভার্স করুন
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm font-normal text-slate-500 mt-0.5">
              মূল এন্ট্রি মুছবে না; বিপরীত একটি নতুন রিভার্সাল এন্ট্রি তৈরি হবে।
            </DialogDescription>
          </div>
          <form onSubmit={handleReverseSubmit}>
            <div className="p-6 space-y-3 text-sm">
              {reverseTarget && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 space-y-1">
                  <p>
                    সাবস্ক্রাইবার:{" "}
                    {reverseTarget.userId?.fullName ||
                      reverseTarget.userId?.phoneNumber}
                  </p>
                  <p>
                    মূল পয়েন্ট:{" "}
                    {reverseTarget.direction === "CREDIT" ? "+" : "-"}
                    {toBnNumber(reverseTarget.points)}
                  </p>
                  <p>বিবরণ: {reverseTarget.description}</p>
                </div>
              )}
              <div className="space-y-1.5">
                <label className="text-xs sm:text-sm font-normal text-slate-600 block">
                  রিভার্সালের কারণ (বাধ্যতামূলক)
                </label>
                <textarea
                  rows={3}
                  minLength={3}
                  maxLength={500}
                  required
                  value={reverseReason}
                  onChange={(e) => setReverseReason(e.target.value)}
                  placeholder="কেন এই এন্ট্রিটি রিভার্স করা হচ্ছে..."
                  className="w-full p-3 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-normal text-slate-800"
                />
              </div>
            </div>
            <DialogFooter className="mt-0 px-6 py-3.5 border-t border-slate-200 bg-white flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-0 gap-2">
              <DialogClose asChild>
                <ModalCancelButton className="font-normal font-bengali">
                  বাতিল করুন
                </ModalCancelButton>
              </DialogClose>
              <button
                type="submit"
                disabled={reverseMutation.isPending}
                className="inline-flex h-10 items-center justify-center gap-1.5 px-5 rounded-xl bg-rose-600 text-white text-sm font-normal cursor-pointer disabled:opacity-50"
              >
                {reverseMutation.isPending && (
                  <Loader2 className="size-4 animate-spin" />
                )}
                রিভার্স নিশ্চিত করুন
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
