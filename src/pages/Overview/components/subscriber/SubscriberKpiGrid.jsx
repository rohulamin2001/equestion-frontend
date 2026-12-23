import { Database, FileText, Presentation, ScanLine } from "lucide-react";
import { Link } from "react-router-dom";
import { toBanglaDigits } from "../../hook/useSubscriberDashboard";

/**
 * 4 live KPI cards driven directly by MongoDB subscriber workspace metrics.
 */
export default function SubscriberKpiGrid({ kpis, subscription }) {
  const readyCount = kpis?.readyQuestionSets ?? 0;
  const draftCount = kpis?.draftQuestionSets ?? 0;
  const unlockedClassesCount = subscription?.unlockedClasses?.length ?? 0;

  const cards = [
    {
      label: "তৈরিকৃত প্রশ্নপত্র",
      value: toBanglaDigits(kpis?.totalQuestionSets ?? 0),
      unit: "টি",
      subtext: `${toBanglaDigits(readyCount)} টি প্রস্তুত • ${toBanglaDigits(draftCount)} টিতে প্রশ্ন যোগ বাকি`,
      to: "/dashboard/created-questions",
      icon: FileText,
      borderTop: "border-t-[#900EB0]",
      iconClass: "bg-[#900EB0]/10 text-[#900EB0] border-[#900EB0]/15",
    },
    {
      label: "উন্মুক্ত প্রশ্নব্যাংক",
      value: toBanglaDigits(kpis?.accessibleBankQuestions ?? 0),
      unit: "টি",
      subtext:
        unlockedClassesCount > 0
          ? `${toBanglaDigits(unlockedClassesCount)} টি শ্রেণির অনুমোদিত প্রশ্ন`
          : "অনুমোদিত প্রশ্ন ভান্ডার",
      to: "/dashboard/generate",
      icon: Database,
      borderTop: "border-t-[#4F46E5]",
      iconClass: "bg-indigo-50 text-indigo-600 border-indigo-200/70",
    },
    {
      label: "স্মার্টবোর্ড ও স্লাইড",
      value: toBanglaDigits(kpis?.smartboardLessons ?? 0),
      unit: "টি",
      subtext: `${toBanglaDigits(kpis?.smartboardSlides ?? 0)} টি স্লাইড • ${toBanglaDigits(kpis?.activeBoardShares ?? 0)} টি শেয়ারড`,
      to: "/dashboard/smartboard",
      icon: Presentation,
      borderTop: "border-t-[#06B6D4]",
      iconClass: "bg-cyan-50 text-cyan-600 border-cyan-200/70",
    },
    {
      label: "ওএমআর মূল্যায়িত খাতা",
      value: toBanglaDigits(kpis?.omrEvaluatedSheets ?? 0),
      unit: "টি",
      subtext:
        kpis?.avgOmrPercent !== null && kpis?.avgOmrPercent !== undefined
          ? `${toBanglaDigits(kpis?.omrTokensCount ?? 0)} টি টোকেন • গড় স্কোর ${toBanglaDigits(kpis.avgOmrPercent)}%`
          : `${toBanglaDigits(kpis?.omrTokensCount ?? 0)} টি OMR টোকেন তৈরি হয়েছে`,
      to: "/dashboard/omr/evaluator",
      icon: ScanLine,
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
            className={`group bg-white/85 hover:bg-white border border-slate-200/75 border-t-[3px] ${card.borderTop} p-5 rounded-2xl shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all flex items-start gap-3.5`}
          >
            <div
              className={`p-3 rounded-xl border shrink-0 ${card.iconClass}`}
            >
              <IconComp className="size-5" />
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-sm font-normal text-slate-600 leading-relaxed py-0.5 truncate">
                {card.label}
              </p>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl sm:text-3xl font-semibold text-slate-800 tracking-tight">
                  {card.value}
                </span>
                <span className="text-sm font-normal text-slate-500">
                  {card.unit}
                </span>
              </div>
              <p className="text-xs sm:text-[13px] font-normal text-slate-500 leading-relaxed py-0.5 truncate">
                {card.subtext}
              </p>
            </div>
          </Link>
        );
      })}
    </section>
  );
}
