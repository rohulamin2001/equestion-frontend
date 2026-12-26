import { CheckCircle2, CircleX, Clock3, FileQuestion } from "lucide-react";
import { Link } from "react-router-dom";
import { toBanglaDigits } from "../../hook/useCreatorDashboard";

/**
 * 4 KPI summary cards tracking Question Creator output and review status.
 */
export default function CreatorKpiGrid({ kpis }) {
  const approvalText =
    kpis?.approvalRate !== null && kpis?.approvalRate !== undefined
      ? `অ্যাপ্রুভাল রেট ${toBanglaDigits(kpis.approvalRate)}%`
      : "এখনো কোনো প্রশ্ন যাচাই হয়নি";

  const cards = [
    {
      label: "মোট তৈরি প্রশ্ন",
      value: toBanglaDigits(kpis?.totalQuestions ?? 0),
      unit: "টি",
      subtext: `আজকে ${toBanglaDigits(kpis?.createdToday ?? 0)} টি • গত ৭ দিনে ${toBanglaDigits(kpis?.createdLast7Days ?? 0)} টি`,
      to: "/dashboard/my-questions",
      icon: FileQuestion,
      borderTop: "border-t-[#900EB0]",
      iconClass: "bg-[#900EB0]/10 text-[#900EB0] border-[#900EB0]/15",
    },
    {
      label: "অনুমোদিত প্রশ্ন",
      value: toBanglaDigits(kpis?.approvedCount ?? 0),
      unit: "টি",
      subtext: approvalText,
      to: "/dashboard/my-questions?status=Approved",
      icon: CheckCircle2,
      borderTop: "border-t-[#10B981]",
      iconClass: "bg-emerald-50 text-emerald-600 border-emerald-200/70",
    },
    {
      label: "অনুমোদনের অপেক্ষায়",
      value: toBanglaDigits(kpis?.pendingCount ?? 0),
      unit: "টি",
      subtext: "কনটেন্ট ম্যানেজার রিভিউ কিউতে আছে",
      to: "/dashboard/my-questions?status=Pending",
      icon: Clock3,
      borderTop: "border-t-[#F59E0B]",
      iconClass: "bg-amber-50 text-amber-600 border-amber-200/70",
    },
    {
      label: "সংশোধনযোগ্য (বাতিল)",
      value: toBanglaDigits(kpis?.rejectedCount ?? 0),
      unit: "টি",
      subtext: `${toBanglaDigits(kpis?.unreviewedRejectedCount ?? 0)} টি সংশোধন বাকি • ${toBanglaDigits(kpis?.reviewRequestedCount ?? 0)} টি রিভিউ অনুরোধ`,
      to: "/dashboard/my-questions?status=Rejected",
      icon: CircleX,
      borderTop: "border-t-[#EF4444]",
      iconClass: "bg-rose-50 text-rose-600 border-rose-200/70",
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
