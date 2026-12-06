import { resolveImageUrl } from "@/lib/imageUtils";
import {
  AlertTriangle,
  Headphones,
  Mail,
  RefreshCw,
  ShieldAlert,
  Star,
  Ticket,
  UserCheck,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toBanglaDigits } from "../../hook/useSupportDashboard";

/**
 * Top SLA & live ticket alert welcome bar for Support Team agents.
 */
export default function SupportHeroBanner({
  profile,
  kpis,
  onRefresh,
  isRefreshing = false,
}) {
  const avatarSrc = resolveImageUrl(profile?.imageUrl);
  const initials = (profile?.fullName || "S")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

  const openCount = kpis?.openCount ?? 0;
  const assignedToMe = kpis?.assignedToMeOpenCount ?? 0;
  const newContacts = kpis?.newContactsCount ?? 0;
  const slaBreached = kpis?.slaBreachedCount ?? 0;
  const avgRating = kpis?.avgRating ?? 5.0;

  return (
    <section className="relative overflow-hidden rounded-3xl border border-purple-200/75 bg-gradient-to-br from-white via-purple-50/35 to-white p-5 sm:p-6 shadow-sm font-bengali">
      <div className="pointer-events-none absolute -right-14 -top-14 size-44 rounded-full bg-[#900EB0]/[0.07] blur-2xl" />

      <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-5">
        {/* Left: Support Agent Identity */}
        <div className="flex items-start sm:items-center gap-4 min-w-0">
          {avatarSrc ? (
            <img
              src={avatarSrc}
              alt={profile?.fullName || "সাপোর্ট এজেন্ট"}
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
                স্বাগতম, {profile?.fullName || "সাপোর্ট টিম"}
              </h1>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium border bg-purple-50 text-[#720A7B] border-purple-200">
                <Headphones className="size-3" />
                Support Team
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium border bg-amber-50 text-amber-800 border-amber-200">
                <Star className="size-3 fill-amber-500 text-amber-500" />
                রেটিং {toBanglaDigits(avgRating)} / ৫.০
              </span>
            </div>
            <p className="text-xs font-normal text-slate-500 leading-relaxed">
              জরুরি সাপোর্ট টিকিট দ্রুত সমাধান করুন, ওয়েবসাইট কন্টাক্ট মেসেজের উত্তর দিন এবং SLA বজায় রাখুন।
            </p>
          </div>
        </div>

        {/* Right: Quick Action Pills + Refresh + Primary CTA */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            to="/dashboard/support-management?status=Open"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs transition ${
              openCount > 0
                ? "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100/80"
                : "bg-slate-50 text-slate-500 border-slate-200"
            }`}
          >
            <Ticket className="size-3.5 shrink-0" />
            <span>খোলা টিকিট:</span>
            <span className="font-semibold">{toBanglaDigits(openCount)}</span>
          </Link>

          <Link
            to="/dashboard/support-management?assignedTo=me"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs transition ${
              assignedToMe > 0
                ? "bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100/80"
                : "bg-slate-50 text-slate-500 border-slate-200"
            }`}
          >
            <UserCheck className="size-3.5 shrink-0" />
            <span>আমার অ্যাসাইনড:</span>
            <span className="font-semibold">{toBanglaDigits(assignedToMe)}</span>
          </Link>

          <Link
            to="/dashboard/support-management?tab=contacts"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs transition ${
              newContacts > 0
                ? "bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100/80"
                : "bg-slate-50 text-slate-500 border-slate-200"
            }`}
          >
            <Mail className="size-3.5 shrink-0" />
            <span>নতুন মেসেজ:</span>
            <span className="font-semibold">{toBanglaDigits(newContacts)}</span>
          </Link>

          {slaBreached > 0 && (
            <Link
              to="/dashboard/support-management"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100/80 text-xs transition"
            >
              <AlertTriangle className="size-3.5 shrink-0" />
              <span>SLA অতিক্রান্ত:</span>
              <span className="font-semibold">{toBanglaDigits(slaBreached)}</span>
            </Link>
          )}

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
            to="/dashboard/support-management"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#720A7B] to-[#900EB0] hover:opacity-95 text-white text-xs font-medium shadow-sm shadow-purple-500/20 transition"
          >
            <ShieldAlert className="size-3.5" />
            <span>হেল্পডেস্ক খুলুন</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
