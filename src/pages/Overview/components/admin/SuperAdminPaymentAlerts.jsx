import {
  AlertTriangle,
  ArrowUpRight,
  CopyCheck,
  ShieldAlert,
  Webhook,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toBanglaDigits } from "../../hook/useAdminDashboard";

/**
 * Super Admin-only payment security & webhook health alert strip on `/dashboard`.
 */
export default function SuperAdminPaymentAlerts({ alerts }) {
  if (!alerts) return null;

  const webhookReviewOrFailed =
    Number(alerts.webhookReviewCount || 0) +
    Number(alerts.webhookFailedCount || 0);

  const items = [
    {
      label: "রিভিউ / রিফান্ড পেন্ডিং",
      count: Number(alerts.paymentAttentionCount || 0),
      to: "/dashboard/admin/payments?tab=payments&status=ATTENTION",
      icon: ShieldAlert,
      alertCls: "border-orange-300 bg-orange-50/70 text-orange-800",
    },
    {
      label: "রিভিউ / ব্যর্থ IPN",
      count: webhookReviewOrFailed,
      to: "/dashboard/admin/payments?tab=webhooks&processingStatus=REVIEW_OR_FAILED",
      icon: Webhook,
      alertCls: "border-rose-300 bg-rose-50/70 text-rose-800",
    },
    {
      label: "অ্যামাউন্ট মিসম্যাচ (৭ দিন)",
      count: Number(alerts.amountMismatch7d || 0),
      to: "/dashboard/admin/payments?tab=events&eventType=AMOUNT_MISMATCH&range=7d",
      icon: AlertTriangle,
      alertCls: "border-red-300 bg-red-50/70 text-red-800",
    },
    {
      label: "ডুপ্লিকেট TrxID (৭ দিন)",
      count: Number(alerts.duplicateTrxId7d || 0),
      to: "/dashboard/admin/payments?tab=events&eventType=DUPLICATE_TRX_ID_CONFLICT&range=7d",
      icon: CopyCheck,
      alertCls: "border-amber-300 bg-amber-50/70 text-amber-800",
    },
  ];

  const totalAlerts = items.reduce((acc, item) => acc + item.count, 0);

  return (
    <section className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 space-y-3.5 font-bengali">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="size-8 rounded-xl bg-slate-100 text-slate-700 border border-slate-200 flex items-center justify-center shrink-0">
            <ShieldAlert className="size-4" />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm lg:text-base font-semibold text-slate-800 leading-tight">
              পেমেন্ট মনিটরিং ও নিরাপত্তা অ্যালার্ট
            </h2>
            <p className="text-xs lg:text-sm font-normal text-slate-500 mt-0.5">
              কেবল সুপার অ্যাডমিন দৃশ্যমান •{" "}
              {totalAlerts > 0
                ? `${toBanglaDigits(totalAlerts)}টি বিষয় পর্যালোচনা প্রয়োজন`
                : "বর্তমানে কোনো জরুরি পেমেন্ট অ্যালার্ট নেই"}
            </p>
          </div>
        </div>

        <Link
          to="/dashboard/admin/payments"
          className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs lg:text-sm font-normal text-slate-700 w-full sm:w-auto shrink-0 whitespace-nowrap"
        >
          <span>সব মনিটর করুন</span>
          <ArrowUpRight className="size-3.5 lg:size-4" />
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
        {items.map((item) => {
          const IconComp = item.icon;
          const hasAlert = item.count > 0;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`rounded-xl p-3 sm:p-3.5 border flex items-center justify-between gap-2 sm:gap-3 ${
                hasAlert
                  ? item.alertCls
                  : "bg-slate-50/70 border-slate-200 text-slate-700"
              }`}
            >
              <div className="min-w-0">
                <p className="text-[11px] sm:text-xs lg:text-sm font-normal leading-snug line-clamp-2 sm:truncate">
                  {item.label}
                </p>
                <p className="text-lg lg:text-xl font-semibold tabular-nums mt-0.5">
                  {toBanglaDigits(item.count)}
                </p>
              </div>
              <IconComp className="size-4 shrink-0 opacity-80" />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
