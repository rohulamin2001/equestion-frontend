import { resolveImageUrl } from "@/lib/imageUtils";
import {
  AlertTriangle,
  Building2,
  Calendar,
  ChevronRight,
  Crown,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  formatShortBanglaDate,
  toBanglaDigits,
} from "../../hook/useSubscriberDashboard";

const USER_TYPE_LABELS = {
  Teacher: "শিক্ষক অ্যাকাউন্ট",
  Institution: "শিক্ষা প্রতিষ্ঠান",
};

/**
 * Top welcome banner featuring subscriber/institution identity and live package expiry countdown.
 */
export default function SubscriberHeroBanner({
  profile,
  subscription,
  onRefresh,
  isRefreshing = false,
}) {
  const avatarSrc = resolveImageUrl(profile?.imageUrl);
  const initials = (profile?.fullName || "শ")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("");

  const hasSub = Boolean(subscription?.hasActiveSubscription);
  const nearest = subscription?.nearestExpiry;
  const expiringSoon = Boolean(subscription?.expiringSoon);

  return (
    <section className="relative overflow-hidden rounded-3xl border border-purple-200/75 bg-gradient-to-br from-white via-purple-50/35 to-white p-5 sm:p-6 shadow-sm font-bengali">
      {/* Subtle decorative accent bar */}
      <div className="pointer-events-none absolute -right-14 -top-14 size-44 rounded-full bg-[#900EB0]/[0.07] blur-2xl" />

      <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-5">
        {/* Left: User & Institution Identity */}
        <div className="flex items-start sm:items-center gap-4 min-w-0">
          {avatarSrc ? (
            <img
              src={avatarSrc}
              alt={profile?.fullName || "প্রোফাইল"}
              className="size-14 sm:size-16 rounded-2xl object-cover border-2 border-purple-200 shadow-xs shrink-0"
            />
          ) : (
            <div className="size-14 sm:size-16 rounded-2xl bg-gradient-to-br from-[#720A7B] to-[#B010CA] text-white font-bold text-lg flex items-center justify-center shadow-md shadow-purple-500/20 shrink-0">
              {initials}
            </div>
          )}

          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-[26px] font-semibold text-slate-800 leading-relaxed py-0.5 truncate">
                স্বাগতম, {profile?.fullName || "শিক্ষক"}
              </h1>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-100/90 text-[#720A7B] border border-purple-200/80 text-xs sm:text-[13px] font-normal shrink-0">
                <UserCheck className="size-3.5" />
                {USER_TYPE_LABELS[profile?.userType] || "সাবস্ক্রাইবার"}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm font-normal text-slate-500">
              {profile?.institutionName ? (
                <span className="inline-flex items-center gap-1 text-slate-700">
                  <Building2 className="size-3.5 text-[#900EB0]" />
                  {profile.institutionName}
                </span>
              ) : (
                <Link
                  to="/dashboard/profile"
                  className="inline-flex items-center gap-1 text-[#900EB0] hover:underline"
                >
                  <Sparkles className="size-3" />
                  প্রতিষ্ঠান বা প্রোফাইলের তথ্য যুক্ত করুন
                </Link>
              )}

              {profile?.designation && (
                <span className="text-slate-500">• {profile.designation}</span>
              )}

              {profile?.district && (
                <span className="inline-flex items-center gap-1 text-slate-500">
                  <MapPin className="size-3 text-slate-400" />
                  {profile.district}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right: Subscription Countdown Pill & Refresh */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
          {hasSub && nearest ? (
            <div
              className={`rounded-2xl border px-4 py-3 flex items-center justify-between gap-4 min-w-[260px] ${
                expiringSoon
                  ? "bg-amber-50/90 border-amber-300/80 text-amber-950"
                  : "bg-emerald-50/75 border-emerald-200/80 text-emerald-950"
              }`}
            >
              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-1.5 text-sm font-normal">
                  {expiringSoon ? (
                    <AlertTriangle className="size-4 text-amber-600 shrink-0" />
                  ) : (
                    <ShieldCheck className="size-4 text-emerald-600 shrink-0" />
                  )}
                  <span
                    className="truncate max-w-[200px] leading-relaxed py-0.5"
                    title={nearest.title}
                  >
                    {nearest.title}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs font-normal opacity-80">
                  <Calendar className="size-3.5 shrink-0" />
                  <span>মেয়াদ: {formatShortBanglaDate(nearest.endDate)}</span>
                  {subscription.activeCount > 1 && (
                    <span className="px-1.5 py-0.2 rounded bg-white/80 font-normal text-xs">
                      +{toBanglaDigits(subscription.activeCount - 1)} টি
                    </span>
                  )}
                </div>
              </div>

              <div className="text-right shrink-0 space-y-1">
                <span
                  className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-normal ${
                    expiringSoon
                      ? "bg-amber-600 text-white"
                      : "bg-emerald-600 text-white"
                  }`}
                >
                  {toBanglaDigits(nearest.daysRemaining)} দিন বাকি
                </span>
                {expiringSoon && (
                  <Link
                    to="/dashboard/subscription"
                    className="block text-xs font-normal text-amber-800 hover:underline"
                  >
                    রিনিউ করুন →
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <Link
              to="/dashboard/subscription"
              className="rounded-2xl border border-rose-200 bg-rose-50/85 hover:bg-rose-100/80 px-4 py-3 flex items-center justify-between gap-4 transition group"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5 text-sm font-normal text-rose-800">
                  <Crown className="size-4 text-rose-600" />
                  <span>কোনো সক্রিয় প্যাকেজ নেই</span>
                </div>
                <p className="text-xs font-normal text-rose-700/80">
                  প্রশ্ন তৈরি ও ডাউনলোড আনলক করতে প্যাকেজ নিন
                </p>
              </div>
              <span className="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs sm:text-sm font-normal inline-flex items-center gap-1 shrink-0 group-hover:bg-rose-700 transition">
                অ্যাক্টিভ করুন
                <ChevronRight className="size-3.5" />
              </span>
            </Link>
          )}

          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              title="তথ্য রিফ্রেশ করুন"
              className="size-10 rounded-xl border border-slate-200 bg-white hover:bg-purple-50 text-slate-500 hover:text-[#900EB0] flex items-center justify-center transition cursor-pointer shrink-0 self-end sm:self-center disabled:opacity-50"
            >
              <RefreshCw
                className={`size-4 ${isRefreshing ? "animate-spin" : ""}`}
              />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
