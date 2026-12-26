import {
  BookOpen,
  Clock3,
  Database,
  MessageSquareWarning,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toBanglaDigits } from "../../hook/useContentManagerDashboard";

/**
 * 4 KPI cards tracking pending backlog, creator re-review requests,
 * approved question bank volume, and syllabus/metadata readiness.
 */
export default function ContentManagerKpiGrid({ kpis }) {
  const cards = [
    {
      label: "অপেক্ষমাণ রিভিউ কিউ",
      value: toBanglaDigits(kpis?.pendingCount ?? 0),
      unit: "টি",
      subtext: `২৪ ঘণ্টায় +${toBanglaDigits(kpis?.pendingLast24h ?? 0)} • ৩+ দিন পুরোনো ${toBanglaDigits(kpis?.stalePendingCount ?? 0)} টি`,
      to: "/dashboard/question-approval?status=Pending",
      icon: Clock3,
      borderTop: "border-t-[#F59E0B]",
      iconClass: "bg-amber-50 text-amber-600 border-amber-200/70",
    },
    {
      label: "পুনর্বিবেচনা অনুরোধ",
      value: toBanglaDigits(kpis?.reviewRequestedCount ?? 0),
      unit: "টি",
      subtext: `মোট ${toBanglaDigits(kpis?.rejectedCount ?? 0)} টি বাতিলকৃত প্রশ্নের মধ্যে সংশোধিত`,
      to: "/dashboard/question-approval?status=Rejected",
      icon: MessageSquareWarning,
      borderTop: "border-t-[#EF4444]",
      iconClass: "bg-rose-50 text-rose-600 border-rose-200/70",
    },
    {
      label: "অনুমোদিত প্রশ্নভান্ডার",
      value: toBanglaDigits(kpis?.approvedCount ?? 0),
      unit: "টি",
      subtext: `আপনার অনুমোদিত ${toBanglaDigits(kpis?.approvedByMeCount ?? 0)} টি • বাতিল ${toBanglaDigits(kpis?.rejectedByMeCount ?? 0)} টি`,
      to: "/dashboard/question-approval?status=Approved",
      icon: Database,
      borderTop: "border-t-[#10B981]",
      iconClass: "bg-emerald-50 text-emerald-600 border-emerald-200/70",
    },
    {
      label: "সিলেবাস ও অধ্যায়",
      value: toBanglaDigits(kpis?.totalSyllabuses ?? 0),
      unit: "টি",
      subtext: `${toBanglaDigits(kpis?.totalChapters ?? 0)} টি অধ্যায় • ${toBanglaDigits(kpis?.totalActiveMetadata ?? 0)} টি মেটাডাটা`,
      to: "/dashboard/syllabus",
      icon: BookOpen,
      borderTop: "border-t-[#4F46E5]",
      iconClass: "bg-indigo-50 text-indigo-600 border-indigo-200/70",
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
              <p className="text-xs lg:text-sm font-normal text-slate-500 leading-relaxed py-0.5 truncate">
                {card.label}
              </p>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl sm:text-3xl font-semibold text-slate-800 tracking-tight">
                  {card.value}
                </span>
                <span className="text-xs lg:text-sm font-normal text-slate-500">
                  {card.unit}
                </span>
              </div>
              <p className="text-xs lg:text-[13px] font-normal text-slate-500 leading-relaxed py-0.5 truncate">
                {card.subtext}
              </p>
            </div>
          </Link>
        );
      })}
    </section>
  );
}
