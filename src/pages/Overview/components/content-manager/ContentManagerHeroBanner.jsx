import { resolveImageUrl } from "@/lib/imageUtils";
import {
  BadgeCheck,
  CheckCircle2,
  Clock3,
  MessageSquareWarning,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toBanglaDigits } from "../../hook/useContentManagerDashboard";

/**
 * Top editorial welcome & approval queue summary bar for Content Managers.
 */
export default function ContentManagerHeroBanner({
  profile,
  kpis,
  onRefresh,
  isRefreshing = false,
}) {
  const avatarSrc = resolveImageUrl(profile?.imageUrl);
  const initials = (profile?.fullName || "C")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

  const pendingCount = kpis?.pendingCount ?? 0;
  const reviewRequestedCount = kpis?.reviewRequestedCount ?? 0;
  const reviewedByMeCount = kpis?.reviewedByMeCount ?? 0;

  return (
    <section className="relative overflow-hidden rounded-3xl border border-purple-200/75 bg-gradient-to-br from-white via-purple-50/35 to-white p-5 sm:p-6 shadow-sm font-bengali">
      <div className="pointer-events-none absolute -right-14 -top-14 size-44 rounded-full bg-[#900EB0]/[0.07] blur-2xl" />

      <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-5">
        {/* Left: Identity */}
        <div className="flex items-start sm:items-center gap-4 min-w-0">
          {avatarSrc ? (
            <img
              src={avatarSrc}
              alt={profile?.fullName || "কনটেন্ট ম্যানেজার"}
              className="size-14 sm:size-16 rounded-2xl object-cover border-2 border-purple-200 shadow-sm shrink-0"
            />
          ) : (
            <div className="size-14 sm:size-16 rounded-2xl bg-gradient-to-br from-[#720A7B] to-[#4F46E5] text-white font-bold text-lg flex items-center justify-center shadow-md shadow-purple-500/20 shrink-0">
              {initials}
            </div>
          )}

          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg sm:text-2xl font-semibold text-slate-800 leading-relaxed py-0.5 truncate">
                স্বাগতম, {profile?.fullName || "কনটেন্ট ম্যানেজার"}
              </h1>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium border bg-purple-50 text-[#720A7B] border-purple-200">
                <ShieldCheck className="size-3" />
                Content Manager
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium border bg-emerald-50 text-emerald-700 border-emerald-200">
                <CheckCircle2 className="size-3" />
                আমার যাচাইকৃত: {toBanglaDigits(reviewedByMeCount)} টি
              </span>
            </div>
            <p className="text-xs font-normal text-slate-500 leading-relaxed">
              প্রশ্ন অনুমোদন কিউ পরিচালনা করুন, সিলেবাস গ্যাপ পর্যবেক্ষণ করুন এবং প্রশ্নব্যাংকের মান নিশ্চিত করুন।
            </p>
          </div>
        </div>

        {/* Right: Quick Action Pills + Refresh + Primary CTA */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            to="/dashboard/question-approval?status=Pending"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs transition ${
              pendingCount > 0
                ? "bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100/80"
                : "bg-slate-50 text-slate-500 border-slate-200"
            }`}
          >
            <Clock3 className="size-3.5 shrink-0" />
            <span>অপেক্ষমাণ:</span>
            <span className="font-semibold">{toBanglaDigits(pendingCount)}</span>
          </Link>

          <Link
            to="/dashboard/question-approval?status=Rejected"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs transition ${
              reviewRequestedCount > 0
                ? "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100/80"
                : "bg-slate-50 text-slate-500 border-slate-200"
            }`}
          >
            <MessageSquareWarning className="size-3.5 shrink-0" />
            <span>পুনর্বিবেচনা অনুরোধ:</span>
            <span className="font-semibold">
              {toBanglaDigits(reviewRequestedCount)}
            </span>
          </Link>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            title="তথ্য রিফ্রেশ করুন"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-purple-50 text-slate-600 hover:text-[#720A7B] border border-slate-200 hover:border-purple-200 text-xs shadow-sm transition cursor-pointer disabled:opacity-60"
          >
            <RefreshCw
              className={`size-3.5 ${isRefreshing ? "animate-spin text-[#900EB0]" : ""}`}
            />
            <span>রিফ্রেশ</span>
          </button>

          <Link
            to="/dashboard/question-approval"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#720A7B] to-[#900EB0] hover:opacity-95 text-white text-xs font-medium shadow-sm shadow-purple-500/20 transition"
          >
            <BadgeCheck className="size-3.5" />
            <span>প্রশ্ন অনুমোদন</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
