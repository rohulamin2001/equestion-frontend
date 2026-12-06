import { resolveImageUrl } from "@/lib/imageUtils";
import {
  AlertTriangle,
  BadgeCheck,
  Clock3,
  RefreshCw,
  ShieldCheck,
  Ticket,
  Wallet,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toBanglaDigits } from "../../hook/useAdminDashboard";

/**
 * Top executive welcome & live operational alert strip for Super Admin and Admin users.
 */
export default function AdminHeroBanner({
  profile,
  alerts,
  onRefresh,
  isRefreshing = false,
}) {
  const avatarSrc = resolveImageUrl(profile?.imageUrl);
  const initials = (profile?.fullName || "A")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

  const isSuperAdmin = profile?.role === "Super Admin";

  const alertPills = [
    {
      label: "অনুমোদনের অপেক্ষায়",
      count: alerts?.pendingQuestions ?? 0,
      to: "/dashboard/question-approval",
      icon: BadgeCheck,
      tone:
        (alerts?.pendingQuestions ?? 0) > 0
          ? "bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100/80"
          : "bg-slate-50 text-slate-500 border-slate-200",
    },
    {
      label: "খোলা সাপোর্ট টিকিট",
      count: alerts?.openTickets ?? 0,
      to: "/dashboard/support-management",
      icon: Ticket,
      tone:
        (alerts?.urgentTickets ?? 0) > 0
          ? "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100/80"
          : (alerts?.openTickets ?? 0) > 0
            ? "bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100/80"
            : "bg-slate-50 text-slate-500 border-slate-200",
    },
    {
      label: "পেন্ডিং পেআউট",
      count: alerts?.pendingWithdrawals ?? 0,
      to: "/dashboard/affiliates",
      icon: Wallet,
      tone:
        (alerts?.pendingWithdrawals ?? 0) > 0
          ? "bg-purple-50 text-[#720A7B] border-purple-200 hover:bg-purple-100/80"
          : "bg-slate-50 text-slate-500 border-slate-200",
    },
    {
      label: "মেয়াদোত্তীর্ণ-প্রায়",
      count: alerts?.expiringSoonSubscribers ?? 0,
      to: "/dashboard/subscribers",
      icon: Clock3,
      tone:
        (alerts?.expiringSoonSubscribers ?? 0) > 0
          ? "bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100/80"
          : "bg-slate-50 text-slate-500 border-slate-200",
    },
  ];

  return (
    <section className="relative overflow-hidden rounded-3xl border border-purple-200/75 bg-gradient-to-br from-white via-purple-50/35 to-white p-5 sm:p-6 shadow-sm font-bengali">
      <div className="pointer-events-none absolute -right-14 -top-14 size-44 rounded-full bg-[#900EB0]/[0.07] blur-2xl" />

      <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-5">
        {/* Left: Identity */}
        <div className="flex items-start sm:items-center gap-4 min-w-0">
          {avatarSrc ? (
            <img
              src={avatarSrc}
              alt={profile?.fullName || "অ্যাডমিন"}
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
                স্বাগতম, {profile?.fullName || profile?.role || "অ্যাডমিন"}
              </h1>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                  isSuperAdmin
                    ? "bg-purple-50 text-[#720A7B] border-purple-200"
                    : "bg-indigo-50 text-indigo-700 border-indigo-200"
                }`}
              >
                <ShieldCheck className="size-3" />
                {profile?.role || "Admin"}
              </span>
            </div>
            <p className="text-xs font-normal text-slate-500 leading-relaxed">
              প্ল্যাটফর্মের সার্বিক আয়, সাবস্ক্রাইবার প্রবৃদ্ধি, প্রশ্ন অনুমোদন এবং সাপোর্ট কার্যক্রম এক নজরে পরিচালনা করুন।
            </p>
          </div>
        </div>

        {/* Right: Refresh + Quick Action Alert Pills */}
        <div className="flex flex-col sm:flex-row xl:flex-col items-stretch sm:items-center xl:items-end gap-2.5 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            {alertPills.map((pill) => {
              const IconComp = pill.icon;
              return (
                <Link
                  key={pill.label}
                  to={pill.to}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-normal transition ${pill.tone}`}
                >
                  <IconComp className="size-3.5 shrink-0" />
                  <span>{pill.label}:</span>
                  <span className="font-semibold">
                    {toBanglaDigits(pill.count)}
                  </span>
                </Link>
              );
            })}

            {(alerts?.paymentAttentionCount ?? 0) > 0 && (
              <Link
                to="/dashboard/subscribers"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100/80 text-xs font-normal transition"
              >
                <AlertTriangle className="size-3.5 shrink-0" />
                <span>পেমেন্ট যাচাই:</span>
                <span className="font-semibold">
                  {toBanglaDigits(alerts.paymentAttentionCount)}
                </span>
              </Link>
            )}

            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              title="তথ্য রিফ্রেশ করুন"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-purple-50 text-slate-600 hover:text-[#720A7B] border border-slate-200 hover:border-purple-200 text-xs font-normal shadow-sm transition cursor-pointer disabled:opacity-60"
            >
              <RefreshCw
                className={`size-3.5 ${isRefreshing ? "animate-spin text-[#900EB0]" : ""}`}
              />
              <span>রিফ্রেশ</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
