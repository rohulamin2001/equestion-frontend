import { resolveImageUrl } from "@/lib/imageUtils";
import {
  CheckCircle2,
  CircleX,
  Clock3,
  PenTool,
  PlusCircle,
  RefreshCw,
  TrendingUp,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toBanglaDigits } from "../../hook/useCreatorDashboard";

/**
 * Top welcome & review-status summary bar for Question Creators.
 */
export default function CreatorHeroBanner({
  profile,
  kpis,
  onRefresh,
  isRefreshing = false,
}) {
  const avatarSrc = resolveImageUrl(profile?.imageUrl);
  const initials = (profile?.fullName || "Q")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

  const approvalRate = kpis?.approvalRate;
  const rejectedCount = kpis?.rejectedCount ?? 0;
  const pendingCount = kpis?.pendingCount ?? 0;

  return (
    <section className="relative overflow-hidden rounded-3xl border border-purple-200/75 bg-gradient-to-br from-white via-purple-50/35 to-white p-4 sm:p-6 shadow-sm font-bengali">
      <div className="pointer-events-none absolute -right-14 -top-14 size-44 rounded-full bg-[#900EB0]/[0.07] blur-2xl" />

      <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-4 sm:gap-5">
        {/* Left: Creator Identity */}
        <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 min-w-0">
          {avatarSrc ? (
            <img
              src={avatarSrc}
              alt={profile?.fullName || "প্রশ্ন নির্মাতা"}
              className="size-12 sm:size-16 rounded-2xl object-cover border-2 border-purple-200 shadow-sm shrink-0"
            />
          ) : (
            <div className="size-12 sm:size-16 rounded-2xl bg-gradient-to-br from-[#720A7B] to-[#B010CA] text-white font-bold text-base sm:text-lg flex items-center justify-center shadow-md shadow-purple-500/20 shrink-0">
              {initials}
            </div>
          )}

          <div className="space-y-1.5 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <h1 className="text-lg sm:text-2xl lg:text-[26px] font-semibold text-slate-800 leading-snug sm:leading-relaxed py-0.5 w-full sm:w-auto">
                স্বাগতম, {profile?.fullName || "প্রশ্ন নির্মাতা"}
              </h1>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] sm:text-xs lg:text-[13px] font-medium border bg-purple-50 text-[#720A7B] border-purple-200 whitespace-nowrap">
                <PenTool className="size-3 lg:size-3.5" />
                প্রশ্ন নির্মাতা
              </span>
              {approvalRate !== null && approvalRate !== undefined && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] sm:text-xs lg:text-[13px] font-medium border bg-emerald-50 text-emerald-700 border-emerald-200 whitespace-nowrap">
                  <CheckCircle2 className="size-3 lg:size-3.5" />
                  অ্যাপ্রুভাল রেট {toBanglaDigits(approvalRate)}%
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm lg:text-[15px] font-normal text-slate-500 leading-relaxed">
              নতুন প্রশ্ন যোগ করুন, অনুমোদনের অবস্থা পর্যবেক্ষণ করুন এবং বাতিলকৃত প্রশ্নগুলো দ্রুত সংশোধন করুন।
            </p>
          </div>
        </div>

        {/* Right: Status Pills + Refresh + Primary CTA */}
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center gap-2 w-full xl:w-auto shrink-0">
          <Link
            to="/dashboard/my-questions?status=Rejected"
            className={`inline-flex items-center justify-center sm:justify-start gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-2 sm:py-1.5 lg:px-3.5 lg:py-2 rounded-xl border text-[11px] sm:text-xs lg:text-sm whitespace-nowrap min-w-0 transition ${
              rejectedCount > 0
                ? "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100/80"
                : "bg-slate-50 text-slate-500 border-slate-200"
            }`}
          >
            <CircleX className="size-3.5 lg:size-4 shrink-0" />
            <span>সংশোধন প্রয়োজন:</span>
            <span className="font-semibold">{toBanglaDigits(rejectedCount)}</span>
          </Link>

          <Link
            to="/dashboard/my-questions?status=Pending"
            className={`inline-flex items-center justify-center sm:justify-start gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-2 sm:py-1.5 lg:px-3.5 lg:py-2 rounded-xl border text-[11px] sm:text-xs lg:text-sm whitespace-nowrap min-w-0 transition ${
              pendingCount > 0
                ? "bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100/80"
                : "bg-slate-50 text-slate-500 border-slate-200"
            }`}
          >
            <Clock3 className="size-3.5 lg:size-4 shrink-0" />
            <span>অপেক্ষমাণ:</span>
            <span className="font-semibold">{toBanglaDigits(pendingCount)}</span>
          </Link>

          <span className="inline-flex items-center justify-center sm:justify-start gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-2 sm:py-1.5 lg:px-3.5 lg:py-2 rounded-xl border bg-indigo-50 text-indigo-700 border-indigo-200 text-[11px] sm:text-xs lg:text-sm whitespace-nowrap min-w-0">
            <TrendingUp className="size-3.5 lg:size-4 shrink-0" />
            <span>চলতি মাসে:</span>
            <span className="font-semibold">
              {toBanglaDigits(kpis?.createdThisMonth ?? 0)}
            </span>
          </span>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            title="তথ্য রিফ্রেশ করুন"
            className="inline-flex items-center justify-center sm:justify-start gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-2 sm:py-1.5 lg:px-3.5 lg:py-2 rounded-xl bg-white hover:bg-purple-50 text-slate-600 hover:text-[#720A7B] border border-slate-200 hover:border-purple-200 text-[11px] sm:text-xs lg:text-sm whitespace-nowrap min-w-0 shadow-sm transition cursor-pointer disabled:opacity-60"
          >
            <RefreshCw
              className={`size-3.5 lg:size-4 shrink-0 ${isRefreshing ? "animate-spin text-[#900EB0]" : ""}`}
            />
            <span>রিফ্রেশ</span>
          </button>

          <Link
            to="/dashboard/add-question"
            className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 sm:py-2 lg:px-4.5 lg:py-2.5 rounded-xl bg-gradient-to-r from-[#720A7B] to-[#900EB0] hover:opacity-95 text-white text-xs lg:text-sm font-medium whitespace-nowrap shadow-sm shadow-purple-500/20 transition"
          >
            <PlusCircle className="size-3.5 lg:size-4" />
            <span>নতুন প্রশ্ন যোগ</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
