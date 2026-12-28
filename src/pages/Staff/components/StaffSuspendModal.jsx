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
import { Ban, CheckCircle2, Loader2 } from "lucide-react";
import { useState } from "react";

/**
 * Confirmation modal allowing Super Admin to suspend or reactivate a staff account.
 * Resets reason whenever opened for a different staff member.
 */
export default function StaffSuspendModal({
  open,
  onClose,
  member,
  onSubmit,
  isPending = false,
}) {
  const [reason, setReason] = useState(member?.accountSuspendedReason || "");
  const isCurrentlySuspended = Boolean(member?.isAccountSuspended);

  if (!member) return null;

  const displayName = member.fullName || member.phoneNumber || "স্টাফ মেম্বার";

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await onSubmit({
        userId: member._id,
        isAccountSuspended: !isCurrentlySuspended,
        reason: isCurrentlySuspended ? "" : reason.trim(),
      });
    } catch {
      // Error toast is handled by the mutation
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
        onPointerDownOutside={(e) => {
          if (isPending) e.preventDefault();
        }}
        onEscapeKeyDown={(e) => {
          if (isPending) e.preventDefault();
        }}
        className="max-w-md p-0 rounded-2xl overflow-hidden bg-white border border-slate-200/80 shadow-xl"
      >
        <form onSubmit={handleSubmit}>
          <DialogHeader className="px-6 pt-5 pb-4 border-b border-slate-100 text-left space-y-0 mb-0">
            <div className="flex items-center gap-3 pr-6">
              <div
                className={`p-2 rounded-xl shrink-0 ${
                  isCurrentlySuspended
                    ? "bg-emerald-50 text-emerald-600 border border-emerald-200/60"
                    : "bg-rose-50 text-rose-600 border border-rose-200/60"
                }`}
              >
                {isCurrentlySuspended ? (
                  <CheckCircle2 className="size-5" />
                ) : (
                  <Ban className="size-5" />
                )}
              </div>
              <div className="min-w-0">
                <DialogTitle className="text-base sm:text-lg font-medium text-slate-800 leading-snug">
                  {isCurrentlySuspended
                    ? "স্টাফ অ্যাকাউন্ট সচল করবেন?"
                    : "স্টাফ অ্যাকাউন্ট স্থগিত করবেন?"}
                </DialogTitle>
                <DialogDescription className="text-xs sm:text-sm text-slate-500 font-bengali font-normal truncate mt-0.5">
                  {displayName} ({member.phoneNumber})
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="px-6 py-4 space-y-3 font-bengali text-sm">
            <p className="text-slate-600 leading-relaxed font-normal">
              {isCurrentlySuspended
                ? "অ্যাকাউন্ট পুনরায় সচল করলে এই স্টাফ তার ফোন নম্বর ও পাসওয়ার্ড দিয়ে ড্যাশবোর্ডে লগইন করতে পারবেন।"
                : "অ্যাকাউন্ট স্থগিত করলে এই স্টাফ তাৎক্ষণিকভাবে সকল ডিভাইস থেকে লগআউট হয়ে যাবেন এবং পুনরায় সচল না করা পর্যন্ত লগইন করতে পারবেন না। তার তৈরি করা কোনো প্রশ্ন বা রিপোর্ট মুছে যাবে না।"}
            </p>

            {isCurrentlySuspended && member.accountSuspendedReason && (
              <div className="rounded-xl border border-rose-200/70 bg-rose-50/50 px-3 py-2 text-xs sm:text-sm text-rose-800 font-normal">
                স্থগিতের কারণ: {member.accountSuspendedReason}
              </div>
            )}

            {!isCurrentlySuspended && (
              <div className="space-y-1.5">
                <label
                  htmlFor="staff-suspend-reason"
                  className="text-xs sm:text-sm font-normal text-slate-600 block"
                >
                  স্থগিতের কারণ (ঐচ্ছিক — লগইন স্ক্রিনে দেখানো হবে)
                </label>
                <Input
                  id="staff-suspend-reason"
                  placeholder="যেমন: ছুটি / দায়িত্ব শেষ / নীতিমালা ভঙ্গ"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  disabled={isPending}
                  maxLength={300}
                  className="h-10 rounded-xl text-sm font-normal"
                />
              </div>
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
              className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-normal text-white transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                isCurrentlySuspended
                  ? "bg-emerald-600 hover:bg-emerald-700"
                  : "bg-rose-600 hover:bg-rose-700"
              }`}
            >
              {isPending && <Loader2 className="size-3.5 animate-spin" />}
              <span>
                {isPending
                  ? "প্রসেস হচ্ছে..."
                  : isCurrentlySuspended
                    ? "হ্যাঁ, সচল করুন"
                    : "হ্যাঁ, স্থগিত করুন"}
              </span>
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
