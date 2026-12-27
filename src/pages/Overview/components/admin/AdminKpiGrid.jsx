import {
  Banknote,
  Database,
  ShieldAlert,
  UserCheck,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  formatBanglaCurrency,
  toBanglaDigits,
} from "../../hook/useAdminDashboard";

/**
 * 4 live executive KPI cards driven by platform-wide MongoDB metrics.
 */
export default function AdminKpiGrid({ kpis }) {
  const cards = [
    {
      label: "মোট অর্জিত আয়",
      value: formatBanglaCurrency(kpis?.totalRevenue ?? 0),
      unit: "",
      subtext: `চলতি মাস: ${formatBanglaCurrency(kpis?.thisMonthRevenue ?? 0)} • গত ৭ দিনে ${toBanglaDigits(kpis?.last7DaysOrders ?? 0)} টি অর্ডার`,
      to: "/dashboard/subscribers",
      icon: Banknote,
      borderTop: "border-t-[#10B981]",
      iconClass: "bg-emerald-50 text-emerald-600 border-emerald-200/70",
    },
    {
      label: "সক্রিয় সাবস্ক্রাইবার",
      value: toBanglaDigits(kpis?.activePaidSubscribers ?? 0),
      unit: "জন",
      subtext: `মোট ${toBanglaDigits(kpis?.totalSubscribers ?? 0)} জন ইউজার • ৭ দিনে নতুন +${toBanglaDigits(kpis?.newSubscribersLast7Days ?? 0)}`,
      to: "/dashboard/subscribers",
      icon: UserCheck,
      borderTop: "border-t-[#4F46E5]",
      iconClass: "bg-indigo-50 text-indigo-600 border-indigo-200/70",
    },
    {
      label: "অনুমোদিত প্রশ্নব্যাংক",
      value: toBanglaDigits(kpis?.approvedQuestions ?? 0),
      unit: "টি",
      subtext: `আজ +${toBanglaDigits(kpis?.todayQuestions ?? 0)} টি (${toBanglaDigits(kpis?.todayPendingQuestions ?? 0)} পেন্ডিং) • মোট ${toBanglaDigits(kpis?.pendingQuestions ?? 0)} পেন্ডিং`,
      to: "/dashboard/question-approval",
      icon: Database,
      borderTop: "border-t-[#900EB0]",
      iconClass: "bg-[#900EB0]/10 text-[#900EB0] border-[#900EB0]/15",
    },
    {
      label: "সাপোর্ট ও পেআউট কিউ",
      value: toBanglaDigits(
        (kpis?.openTicketsCount ?? 0) + (kpis?.pendingWithdrawalsCount ?? 0),
      ),
      unit: "টি",
      subtext: `${toBanglaDigits(kpis?.openTicketsCount ?? 0)} টি খোলা টিকিট • পেআউট ${formatBanglaCurrency(kpis?.pendingWithdrawalAmount ?? 0)}`,
      to: "/dashboard/support-management",
      icon: ShieldAlert,
      borderTop: "border-t-[#F59E0B]",
      iconClass: "bg-amber-50 text-amber-600 border-amber-200/70",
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
            className={`group bg-white/85 hover:bg-white border border-slate-200/75 border-t-[3px] ${card.borderTop} p-4 sm:p-5 rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all flex items-start gap-3 sm:gap-3.5`}
          >
            <div className={`p-2.5 sm:p-3 rounded-xl border shrink-0 ${card.iconClass}`}>
              <IconComp className="size-5" />
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-xs lg:text-sm font-normal text-slate-500 leading-relaxed py-0.5 truncate">
                {card.label}
              </p>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl sm:text-3xl font-semibold text-slate-800 tracking-tight truncate">
                  {card.value}
                </span>
                {card.unit && (
                  <span className="text-xs lg:text-sm font-normal text-slate-500 shrink-0">
                    {card.unit}
                  </span>
                )}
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
