import { useUserContext } from "@/context/UserContext";
import { ArrowLeft, Eye } from "lucide-react";
import { useNavigate } from "react-router-dom";

const ROLE_LABELS = {
  Admin: "এডমিন",
  "Content Manager": "কন্টেন্ট ম্যানেজার",
  "Question Creator": "প্রশ্ন ক্রিয়েটর",
  "Support Team": "সাপোর্ট টিম",
  Subscriber: "সাবস্ক্রাইবার",
  Affiliate: "অ্যাফিলিয়েট",
};

/**
 * Sticky read-only banner shown whenever a Super Admin previews another account.
 */
export default function ImpersonationBanner() {
  const { userProfile, isImpersonation, exitImpersonation } = useUserContext();
  const navigate = useNavigate();

  if (!isImpersonation || !userProfile) return null;

  const displayName =
    userProfile.role === "Subscriber"
      ? userProfile.institutionName ||
        userProfile.fullName ||
        userProfile.phoneNumber
      : userProfile.fullName ||
        userProfile.institutionName ||
        userProfile.phoneNumber;
  const roleLabel = ROLE_LABELS[userProfile.role] || userProfile.role;

  const handleExit = async () => {
    const returnTo = await exitImpersonation();
    navigate(returnTo, { replace: true });
  };

  return (
    <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm font-bengali shadow-md z-50 print:hidden">
      <div className="flex flex-wrap items-center gap-2 font-normal">
        <Eye className="size-4 shrink-0 animate-pulse" />
        <span>
          ভিউ-অ্যাজ মোড (Read-Only): আপনি{" "}
          <strong className="underline underline-offset-2 font-semibold">
            {displayName}
          </strong>{" "}
          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-white/20 text-white text-[11px] font-normal">
            {roleLabel}
          </span>
          -এর ড্যাশবোর্ড দেখছেন।
        </span>
      </div>
      <button
        type="button"
        onClick={handleExit}
        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white text-slate-900 hover:bg-slate-100 font-normal text-xs shadow-sm transition cursor-pointer shrink-0"
      >
        <ArrowLeft className="size-3.5" />
        <span>অ্যাডমিন প্যানেলে ফিরে যান</span>
      </button>
    </div>
  );
}
