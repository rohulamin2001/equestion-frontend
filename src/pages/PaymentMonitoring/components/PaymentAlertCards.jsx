import {
  AlertTriangle,
  Clock3,
  CopyCheck,
  RefreshCw,
  ShieldAlert,
  Webhook,
} from "lucide-react";
import { toBnDigits } from "../hook/usePaymentMonitoring";

const RANGE_LABELS = {
  "24h": "গত ২৪ ঘণ্টা",
  "7d": "গত ৭ দিন",
  "30d": "গত ৩০ দিন",
  all: "সর্বমোট",
};

export default function PaymentAlertCards({
  summary = {},
  range = "7d",
  isLoading = false,
  onSelectCard,
}) {
  const rangeLabel = RANGE_LABELS[range] || "গত ৭ দিন";

  const cards = [
    {
      id: "attention",
      title: "রিভিউ / রিফান্ড পেন্ডিং",
      subtitle: "বর্তমান সক্রিয় কিউ",
      count: summary.paymentAttentionCount ?? 0,
      icon: ShieldAlert,
      activeTone: "border-orange-300 bg-orange-50/60 text-orange-800",
      iconTone: "bg-orange-100 text-orange-700 border-orange-200",
      tab: "payments",
      filterKey: "status",
      filterValue: "ATTENTION",
    },
    {
      id: "webhooks",
      title: "রিভিউ / ব্যর্থ IPN",
      subtitle: "ওয়েবহুক আউটবক্স কিউ",
      count: summary.webhookReviewOrFailedCount ?? 0,
      icon: Webhook,
      activeTone: "border-rose-300 bg-rose-50/60 text-rose-800",
      iconTone: "bg-rose-100 text-rose-700 border-rose-200",
      tab: "webhooks",
      filterKey: "processingStatus",
      filterValue: "REVIEW_OR_FAILED",
    },
    {
      id: "mismatch",
      title: "অ্যামাউন্ট মিসম্যাচ",
      subtitle: rangeLabel,
      count: summary.amountMismatchCount ?? 0,
      icon: AlertTriangle,
      activeTone: "border-red-300 bg-red-50/60 text-red-800",
      iconTone: "bg-red-100 text-red-700 border-red-200",
      tab: "events",
      filterKey: "eventType",
      filterValue: "AMOUNT_MISMATCH",
    },
    {
      id: "duplicate",
      title: "ডুপ্লিকেট TrxID",
      subtitle: rangeLabel,
      count: summary.duplicateTrxIdCount ?? 0,
      icon: CopyCheck,
      activeTone: "border-amber-300 bg-amber-50/60 text-amber-800",
      iconTone: "bg-amber-100 text-amber-700 border-amber-200",
      tab: "events",
      filterKey: "eventType",
      filterValue: "DUPLICATE_TRX_ID_CONFLICT",
    },
  ];

  const chips = [
    {
      label: "রিট্রাই কিউ (IPN)",
      count: summary.webhookRetryCount ?? 0,
      icon: RefreshCw,
      onClick: () =>
        onSelectCard?.({
          tab: "webhooks",
          filterKey: "processingStatus",
          filterValue: "retry",
        }),
    },
    {
      label: "২৪ ঘণ্টার বেশি অপেক্ষমান",
      count: summary.unsettledOver24h ?? 0,
      icon: Clock3,
      onClick: () =>
        onSelectCard?.({
          tab: "payments",
          filterKey: "status",
          filterValue: "UNSETTLED",
        }),
    },
    {
      label: "অ্যাফিলিয়েট অ্যাট্রিবিউশন ত্রুটি",
      count: summary.affiliateErrorCount ?? 0,
      icon: AlertTriangle,
      onClick: () =>
        onSelectCard?.({
          tab: "events",
          filterKey: "eventType",
          filterValue: "AFFILIATE_ATTRIBUTION_ERROR",
        }),
    },
  ];

  return (
    <div className="space-y-3 font-bengali">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {cards.map((card) => {
          const IconComp = card.icon;
          const hasAlert = Number(card.count) > 0;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() =>
                onSelectCard?.({
                  tab: card.tab,
                  filterKey: card.filterKey,
                  filterValue: card.filterValue,
                })
              }
              className={`text-left rounded-2xl p-4 border cursor-pointer flex items-start justify-between gap-3 ${
                hasAlert
                  ? card.activeTone
                  : "bg-white border-slate-200 text-slate-800"
              }`}
            >
              <div className="space-y-1 min-w-0">
                <p className="text-xs font-medium leading-snug">
                  {card.title}
                </p>
                <p className="text-2xl font-semibold tabular-nums leading-none pt-1">
                  {isLoading ? "—" : toBnDigits(card.count)}
                </p>
                <p
                  className={`text-[11px] font-normal ${
                    hasAlert ? "opacity-80" : "text-slate-500"
                  }`}
                >
                  {card.subtitle}
                </p>
              </div>
              <span
                className={`size-9 rounded-xl border flex items-center justify-center shrink-0 ${
                  hasAlert
                    ? card.iconTone
                    : "bg-slate-50 text-slate-500 border-slate-200"
                }`}
              >
                <IconComp className="size-4" />
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {chips.map((chip) => {
          const IconComp = chip.icon;
          const hasCount = Number(chip.count) > 0;
          return (
            <button
              key={chip.label}
              type="button"
              onClick={chip.onClick}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-normal cursor-pointer ${
                hasCount
                  ? "bg-amber-50 border-amber-200 text-amber-800"
                  : "bg-white border-slate-200 text-slate-600"
              }`}
            >
              <IconComp className="size-3.5 shrink-0" />
              <span>{chip.label}:</span>
              <span className="font-medium tabular-nums">
                {isLoading ? "—" : toBnDigits(chip.count)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
