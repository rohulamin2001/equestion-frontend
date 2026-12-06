import { CheckCircle2, Mail, Ticket, UserCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { toBanglaDigits } from "../../hook/useSupportDashboard";

/**
 * 4 KPI cards summarizing active ticket queue, personal assignments,
 * incoming website contact messages, and CSAT resolution metrics.
 */
export default function SupportKpiGrid({ kpis }) {
  const cards = [
    {
      label: "অসমাধিত টিকিট কিউ",
      value: toBanglaDigits(kpis?.activeOpenTotal ?? 0),
      unit: "টি",
      subtext: `${toBanglaDigits(kpis?.urgentOpenCount ?? 0)} টি VIP/High • SLA পেরিয়েছে ${toBanglaDigits(kpis?.slaBreachedCount ?? 0)} টি`,
      to: "/dashboard/support-management?status=Open",
      icon: Ticket,
      borderTop: "border-t-[#EF4444]",
      iconClass: "bg-rose-50 text-rose-600 border-rose-200/70",
    },
    {
      label: "আমার অ্যাসাইনড টিকিট",
      value: toBanglaDigits(kpis?.assignedToMeOpenCount ?? 0),
      unit: "টি",
      subtext: `আজ সমাধানকৃত ${toBanglaDigits(kpis?.resolvedTodayCount ?? 0)} টি • আন-অ্যাসাইনড ${toBanglaDigits(kpis?.unassignedOpenCount ?? 0)} টি`,
      to: "/dashboard/support-management?assignedTo=me",
      icon: UserCheck,
      borderTop: "border-t-[#4F46E5]",
      iconClass: "bg-indigo-50 text-indigo-600 border-indigo-200/70",
    },
    {
      label: "ওয়েবসাইট কন্টাক্ট মেসেজ",
      value: toBanglaDigits(
        (kpis?.newContactsCount ?? 0) + (kpis?.inReviewContactsCount ?? 0),
      ),
      unit: "টি",
      subtext: `নতুন ${toBanglaDigits(kpis?.newContactsCount ?? 0)} টি • পর্যালোচনাধীন ${toBanglaDigits(kpis?.inReviewContactsCount ?? 0)} টি`,
      to: "/dashboard/support-management?tab=contacts",
      icon: Mail,
      borderTop: "border-t-[#F59E0B]",
      iconClass: "bg-amber-50 text-amber-600 border-amber-200/70",
    },
    {
      label: "সমাধান হার ও রেটিং",
      value: `${toBanglaDigits(kpis?.resolutionRate ?? 100)}%`,
      unit: "",
      subtext: `গড় রেটিং ${toBanglaDigits(kpis?.avgRating ?? 5.0)}/৫.০ (${toBanglaDigits(kpis?.ratingCount ?? 0)} টি মতামত)`,
      to: "/dashboard/support-management?status=Resolved",
      icon: CheckCircle2,
      borderTop: "border-t-[#10B981]",
      iconClass: "bg-emerald-50 text-emerald-600 border-emerald-200/70",
    },
  ];

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 font-bengali">
      {cards.map((card) => {
        const IconComp = card.icon;
        return (
          <Link
            key={card.label}
            to={card.to}
            className={`group bg-white/85 hover:bg-white border border-slate-200/75 border-t-[3px] ${card.borderTop} p-5 rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all flex items-start gap-3.5`}
          >
            <div className={`p-3 rounded-xl border shrink-0 ${card.iconClass}`}>
              <IconComp className="size-5" />
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-xs font-normal text-slate-500 leading-relaxed py-0.5 truncate">
                {card.label}
              </p>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl sm:text-3xl font-semibold text-slate-800 tracking-tight">
                  {card.value}
                </span>
                {card.unit && (
                  <span className="text-xs font-normal text-slate-500">
                    {card.unit}
                  </span>
                )}
              </div>
              <p className="text-xs font-normal text-slate-500 leading-relaxed py-0.5 truncate">
                {card.subtext}
              </p>
            </div>
          </Link>
        );
      })}
    </section>
  );
}
