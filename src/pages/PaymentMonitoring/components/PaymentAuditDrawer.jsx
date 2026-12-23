import { ModalCancelButton } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  Clock,
  Copy,
  Loader2,
  RefreshCw,
  Webhook,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  formatBnBdt,
  formatBnDateTime,
  toBnDigits,
  usePaymentTimeline,
  useReconcilePayment,
} from "../hook/usePaymentMonitoring";

const PAYMENT_STATUS_BADGE = {
  PAID: "bg-emerald-50 text-emerald-700 border-emerald-200",
  PARTIALLY_REFUNDED: "bg-amber-50 text-amber-700 border-amber-200",
  REFUNDED: "bg-slate-100 text-slate-700 border-slate-200",
  RECONCILIATION_REQUIRED: "bg-orange-50 text-orange-700 border-orange-200",
  REFUND_PENDING: "bg-orange-50 text-orange-700 border-orange-200",
  PENDING: "bg-amber-50 text-amber-700 border-amber-200",
  PROCESSING: "bg-amber-50 text-amber-700 border-amber-200",
  INITIATION_UNKNOWN: "bg-amber-50 text-amber-700 border-amber-200",
  FAILED: "bg-rose-50 text-rose-700 border-rose-200",
  CANCELLED: "bg-rose-50 text-rose-700 border-rose-200",
  INITIATION_FAILED: "bg-rose-50 text-rose-700 border-rose-200",
  GATEWAY_ERROR: "bg-rose-50 text-rose-700 border-rose-200",
  EXPIRED: "bg-slate-100 text-slate-600 border-slate-200",
};

const CRITICAL_EVENTS = new Set([
  "AMOUNT_MISMATCH",
  "DUPLICATE_TRX_ID_CONFLICT",
  "RECONCILIATION_REQUIRED",
  "AFFILIATE_ATTRIBUTION_ERROR",
]);

function copyText(text, label) {
  if (!text) return;
  navigator.clipboard?.writeText(String(text)).then(() => {
    toast.success(`${label} কপি করা হয়েছে।`);
  });
}

export default function PaymentAuditDrawer({ paymentId, open, onClose }) {
  const { data, isLoading, isError, refetch } = usePaymentTimeline(
    paymentId,
    open,
  );
  const reconcileMutation = useReconcilePayment();
  const [showRawJson, setShowRawJson] = useState(false);
  const [expandedEventId, setExpandedEventId] = useState(null);

  const payment = data?.payment;
  const events = data?.events || [];
  const webhooks = data?.webhooks || [];
  const rawResponses = data?.rawResponses || {};

  const canReconcile =
    payment?.gateway === "PayStation" && Boolean(payment?.gatewayReference);

  const customerName =
    payment?.userId?.institutionName ||
    payment?.userId?.fullName ||
    `${payment?.userId?.firstName || ""} ${payment?.userId?.lastName || ""}`.trim() ||
    "—";

  return (
    <Dialog open={open} onOpenChange={(val) => !val && onClose?.()}>
      <DialogContent
        showCloseButton={false}
        className="max-w-3xl p-0 rounded-2xl overflow-hidden bg-white border border-slate-200 shadow-2xl"
      >
        <div className="px-6 py-4 border-b border-slate-200 bg-white flex items-start justify-between gap-4">
          <div className="min-w-0">
            <DialogTitle className="text-base font-semibold text-slate-900 font-bengali">
              পেমেন্ট অডিট টাইমলাইন
            </DialogTitle>
            <DialogDescription className="text-xs font-normal text-slate-500 mt-0.5 font-sans">
              {payment?.orderId?.orderNumber ||
                payment?.gatewayReference ||
                paymentId ||
                ""}
            </DialogDescription>
          </div>
          {canReconcile && (
            <button
              type="button"
              disabled={reconcileMutation.isPending}
              onClick={() => reconcileMutation.mutate(payment._id)}
              className="inline-flex h-9 items-center gap-1.5 px-3.5 rounded-xl bg-primary text-white text-xs font-normal font-bengali cursor-pointer disabled:opacity-60 shrink-0"
            >
              {reconcileMutation.isPending ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <RefreshCw className="size-3.5" />
              )}
              <span>পুনরায় যাচাই (Reconcile)</span>
            </button>
          )}
        </div>

        <div className="max-h-[72vh] overflow-y-auto p-5 sm:p-6 space-y-5 bg-slate-50/40 font-bengali">
          {isLoading ? (
            <div className="flex items-center justify-center py-12 text-slate-500 gap-2 text-sm">
              <Loader2 className="size-5 animate-spin" />
              <span>অডিট বিবরণ লোড হচ্ছে...</span>
            </div>
          ) : isError || !payment ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-center space-y-2">
              <p className="text-sm text-rose-800">
                পেমেন্টের অডিট বিবরণ লোড করা যায়নি।
              </p>
              <button
                type="button"
                onClick={() => refetch()}
                className="px-3.5 py-1.5 rounded-lg border border-rose-300 bg-white text-xs text-rose-700 cursor-pointer"
              >
                আবার চেষ্টা করুন
              </button>
            </div>
          ) : (
            <>
              {/* Summary Grid */}
              <div className="rounded-xl border border-slate-200 bg-white p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                <div>
                  <p className="text-slate-500 font-medium">গ্রাহক</p>
                  <p className="text-slate-900 mt-0.5">{customerName}</p>
                  <p className="text-slate-500 font-sans mt-0.5">
                    {payment.userId?.phoneNumber || "—"}
                  </p>
                </div>

                <div>
                  <p className="text-slate-500 font-medium">অবস্থা ও মাধ্যম</p>
                  <div className="mt-1 flex items-center gap-2 flex-wrap">
                    <span
                      className={`px-2 py-0.5 rounded-full border text-[11px] font-normal ${
                        PAYMENT_STATUS_BADGE[payment.status] ||
                        "bg-slate-100 text-slate-700 border-slate-200"
                      }`}
                    >
                      {payment.status}
                    </span>
                    <span className="text-slate-700">
                      {payment.paymentMethod || payment.gateway}
                    </span>
                  </div>
                </div>

                <div>
                  <p className="text-slate-500 font-medium">টাকার পরিমাণ</p>
                  <p className="text-base font-semibold text-slate-900 mt-0.5 tabular-nums">
                    {formatBnBdt(payment.amount)}
                  </p>
                  <p className="text-slate-500 mt-0.5">
                    গেটওয়ে স্ট্যাটাস: {payment.gatewayStatus || "—"}
                  </p>
                </div>

                <div>
                  <p className="text-slate-500 font-medium">লোকাল ইনভয়েস</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="font-mono text-slate-800 break-all">
                      {payment.gatewayReference || "—"}
                    </span>
                    {payment.gatewayReference && (
                      <button
                        type="button"
                        onClick={() =>
                          copyText(payment.gatewayReference, "ইনভয়েস নম্বর")
                        }
                        className="text-slate-400 hover:text-slate-700 cursor-pointer shrink-0"
                        title="কপি"
                      >
                        <Copy className="size-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <p className="text-slate-500 font-medium">TrxID</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="font-mono text-slate-800 break-all">
                      {payment.gatewayInvoiceId || "—"}
                    </span>
                    {payment.gatewayInvoiceId && (
                      <button
                        type="button"
                        onClick={() =>
                          copyText(payment.gatewayInvoiceId, "TrxID")
                        }
                        className="text-slate-400 hover:text-slate-700 cursor-pointer shrink-0"
                        title="কপি"
                      >
                        <Copy className="size-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <p className="text-slate-500 font-medium">সময়</p>
                  <p className="text-slate-700 mt-0.5">
                    তৈরি: {formatBnDateTime(payment.createdAt)}
                  </p>
                  {payment.paidAt && (
                    <p className="text-slate-700">
                      পরিশোধ: {formatBnDateTime(payment.paidAt)}
                    </p>
                  )}
                </div>

                {(payment.failureCode || payment.failureMessage) && (
                  <div className="sm:col-span-2 lg:col-span-3 rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-rose-800">
                    <span className="font-medium">ত্রুটি: </span>
                    <span className="font-mono text-[11px]">
                      {payment.failureCode ? `[${payment.failureCode}] ` : ""}
                    </span>
                    <span>{payment.failureMessage || "—"}</span>
                  </div>
                )}
              </div>

              {/* Chronological Audit Events */}
              <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-800">
                    <Clock className="size-4 text-slate-500" />
                    <span>
                      অডিট টাইমলাইন ({toBnDigits(events.length)}টি ঘটনা)
                    </span>
                  </div>
                </div>

                {events.length === 0 ? (
                  <p className="p-4 text-xs text-slate-500">
                    এই পেমেন্টের জন্য কোনো অডিট ইভেন্ট পাওয়া যায়নি।
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {events.map((ev) => {
                      const isCritical = CRITICAL_EVENTS.has(ev.eventType);
                      const isExpanded = expandedEventId === ev._id;
                      return (
                        <div
                          key={ev._id}
                          className={`p-3.5 text-xs ${
                            isCritical ? "bg-red-50/40" : "bg-white"
                          }`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="space-y-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                {isCritical && (
                                  <AlertTriangle className="size-3.5 text-red-600 shrink-0" />
                                )}
                                <span
                                  className={`font-mono text-[11px] px-2 py-0.5 rounded border ${
                                    isCritical
                                      ? "bg-red-50 border-red-200 text-red-700"
                                      : "bg-slate-50 border-slate-200 text-slate-800"
                                  }`}
                                >
                                  {ev.eventType}
                                </span>
                                <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-sans">
                                  {ev.source}
                                </span>
                              </div>
                              {(ev.gatewayStatus || ev.internalStatus) && (
                                <p className="text-slate-600 font-sans text-[11px]">
                                  Gateway: {ev.gatewayStatus || "—"} → Internal:{" "}
                                  {ev.internalStatus || "—"}
                                </p>
                              )}
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="text-[11px] text-slate-500">
                                {formatBnDateTime(ev.createdAt)}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedEventId(isExpanded ? null : ev._id)
                                }
                                className="inline-flex items-center gap-0.5 text-[11px] text-slate-600 border border-slate-200 rounded-md px-1.5 py-0.5 cursor-pointer bg-white"
                              >
                                {isExpanded ? (
                                  <ChevronDown className="size-3" />
                                ) : (
                                  <ChevronRight className="size-3" />
                                )}
                                JSON
                              </button>
                            </div>
                          </div>
                          {isExpanded && (
                            <pre className="mt-2.5 p-3 rounded-lg bg-slate-900 text-slate-100 text-[11px] font-mono overflow-x-auto max-h-52">
                              {JSON.stringify(ev.sanitizedPayload || {}, null, 2)}
                            </pre>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Related Webhook Records */}
              <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200 flex items-center gap-2 text-sm font-medium text-slate-800">
                  <Webhook className="size-4 text-slate-500" />
                  <span>
                    সংশ্লিষ্ট IPN / ওয়েবহুক ({toBnDigits(webhooks.length)}টি)
                  </span>
                </div>
                {webhooks.length === 0 ? (
                  <p className="p-4 text-xs text-slate-500">
                    এই ইনভয়েসের জন্য কোনো IPN ওয়েবহুক রেকর্ড পাওয়া যায়নি।
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {webhooks.map((wh) => (
                      <div key={wh._id} className="p-3.5 text-xs space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-2 py-0.5 rounded-full border border-slate-200 bg-slate-50 font-sans text-[11px]">
                              {wh.processingStatus}
                            </span>
                            <span className="font-mono text-slate-700">
                              TrxID: {wh.gatewayTransactionId || "—"}
                            </span>
                            <span className="text-slate-500">
                              চেষ্টা: {toBnDigits(wh.attemptCount)}
                            </span>
                          </div>
                          <span className="text-[11px] text-slate-500">
                            {formatBnDateTime(wh.receivedAt)}
                          </span>
                        </div>
                        {wh.lastError && (
                          <p className="text-rose-700 text-[11px] font-mono break-all">
                            Error: {wh.lastError}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Hidden-by-default Sanitized Technical JSON Toggle */}
              <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowRawJson((prev) => !prev)}
                  className="w-full px-4 py-3 flex items-center justify-between text-xs font-medium text-slate-700 cursor-pointer"
                >
                  <span>টেকনিক্যাল JSON দেখুন (স্যানিটাইজড গেটওয়ে রেসপন্স)</span>
                  {showRawJson ? (
                    <ChevronDown className="size-4 text-slate-500" />
                  ) : (
                    <ChevronRight className="size-4 text-slate-500" />
                  )}
                </button>
                {showRawJson && (
                  <div className="border-t border-slate-200 p-4 space-y-3">
                    <pre className="p-3 rounded-lg bg-slate-900 text-slate-100 text-[11px] font-mono overflow-x-auto max-h-72">
                      {JSON.stringify(rawResponses, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        <DialogFooter className="mt-0 px-6 py-3.5 border-t border-slate-200 bg-white flex justify-end">
          <DialogClose asChild>
            <ModalCancelButton className="font-normal font-bengali">
              বন্ধ করুন
            </ModalCancelButton>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
