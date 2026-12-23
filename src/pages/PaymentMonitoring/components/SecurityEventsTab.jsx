import { NativeSelect } from "@/components/ui/native-select";
import {
  AlertTriangle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Loader2,
  Search,
} from "lucide-react";
import { useState } from "react";
import {
  formatBnDateTime,
  toBnDigits,
  useMonitoringEvents,
} from "../hook/usePaymentMonitoring";

const EVENT_TYPE_OPTIONS = [
  { value: "", label: "সকল ইভেন্ট" },
  { value: "CRITICAL", label: "সব গুরুত্বপূর্ণ অ্যালার্ট (CRITICAL)" },
  { value: "AMOUNT_MISMATCH", label: "AMOUNT_MISMATCH" },
  { value: "DUPLICATE_TRX_ID_CONFLICT", label: "DUPLICATE_TRX_ID_CONFLICT" },
  { value: "RECONCILIATION_REQUIRED", label: "RECONCILIATION_REQUIRED" },
  { value: "AFFILIATE_ATTRIBUTION_ERROR", label: "AFFILIATE_ATTRIBUTION_ERROR" },
  { value: "PAYMENT_VERIFIED", label: "PAYMENT_VERIFIED" },
  { value: "PAYMENT_FAILED", label: "PAYMENT_FAILED" },
  { value: "PAYMENT_CANCELLED", label: "PAYMENT_CANCELLED" },
  { value: "IPN_RECEIVED", label: "IPN_RECEIVED" },
  { value: "CALLBACK_RECEIVED", label: "CALLBACK_RECEIVED" },
  { value: "SUBSCRIPTION_ACTIVATED", label: "SUBSCRIPTION_ACTIVATED" },
  { value: "RECONCILIATION_STARTED", label: "RECONCILIATION_STARTED" },
  { value: "RECONCILIATION_COMPLETED", label: "RECONCILIATION_COMPLETED" },
  { value: "REFUND_COMPLETED", label: "REFUND_COMPLETED" },
];

const SOURCE_OPTIONS = [
  { value: "", label: "সকল উৎস" },
  { value: "PAYSTATION_IPN", label: "PAYSTATION_IPN" },
  { value: "PAYSTATION_CALLBACK", label: "PAYSTATION_CALLBACK" },
  { value: "WEBHOOK_WORKER", label: "WEBHOOK_WORKER" },
  { value: "RECONCILIATION_CRON", label: "RECONCILIATION_CRON" },
  { value: "CLIENT", label: "CLIENT" },
  { value: "ADMIN", label: "ADMIN" },
  { value: "SYSTEM", label: "SYSTEM" },
];

const CRITICAL_EVENTS = new Set([
  "AMOUNT_MISMATCH",
  "DUPLICATE_TRX_ID_CONFLICT",
  "RECONCILIATION_REQUIRED",
  "AFFILIATE_ATTRIBUTION_ERROR",
]);

export default function SecurityEventsTab({
  eventType,
  source,
  search,
  range,
  page,
  onChangeFilter,
  onOpenTimeline,
}) {
  const { data, isLoading, isFetching } = useMonitoringEvents({
    eventType: eventType || undefined,
    source: source || undefined,
    search: search.trim() || undefined,
    range,
    page,
    limit: 20,
  });
  const [expandedId, setExpandedId] = useState(null);

  const events = data?.events || [];
  const total = data?.total || 0;
  const totalPages = data?.totalPages || 1;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden font-bengali">
      {/* Toolbar */}
      <div className="p-4 border-b border-slate-200 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="relative md:col-span-5">
          <Search className="size-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => onChangeFilter({ search: e.target.value, page: 1 })}
            placeholder="ইনভয়েস, TrxID বা correlationId..."
            className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-primary"
          />
        </div>

        <div className="md:col-span-4">
          <NativeSelect
            value={eventType}
            onChange={(e) =>
              onChangeFilter({ eventType: e.target.value, page: 1 })
            }
          >
            {EVENT_TYPE_OPTIONS.map((opt) => (
              <option key={opt.value || "all"} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </NativeSelect>
        </div>

        <div className="md:col-span-3">
          <NativeSelect
            value={source}
            onChange={(e) =>
              onChangeFilter({ source: e.target.value, page: 1 })
            }
          >
            {SOURCE_OPTIONS.map((opt) => (
              <option key={opt.value || "all"} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </NativeSelect>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12 text-slate-500 gap-2 text-sm">
          <Loader2 className="size-5 animate-spin" />
          <span>অডিট ইভেন্ট লোড হচ্ছে...</span>
        </div>
      ) : events.length === 0 ? (
        <div className="p-10 text-center text-sm text-slate-500">
          এই ফিল্টারে কোনো অডিট ইভেন্ট পাওয়া যায়নি।
        </div>
      ) : (
        <div className="divide-y divide-slate-200">
          {events.map((ev) => {
            const isCritical = CRITICAL_EVENTS.has(ev.eventType);
            const isExpanded = expandedId === ev._id;
            const relatedPaymentId = ev.paymentId?._id || null;
            return (
              <div
                key={ev._id}
                className={`p-4 space-y-2 text-xs ${
                  isCritical ? "bg-red-50/35" : "bg-white"
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      {isCritical && (
                        <AlertTriangle className="size-3.5 text-red-600 shrink-0" />
                      )}
                      <span
                        className={`px-2 py-0.5 rounded border font-mono text-[11px] ${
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
                      {ev.orderId?.orderNumber && (
                        <span className="font-mono text-slate-600 text-[11px]">
                          {ev.orderId.orderNumber}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
                      <span>সময়: {formatBnDateTime(ev.createdAt)}</span>
                      {ev.paymentId?.gatewayReference && (
                        <span className="font-mono">
                          Invoice: {ev.paymentId.gatewayReference}
                        </span>
                      )}
                      {(ev.gatewayStatus || ev.internalStatus) && (
                        <span className="font-sans">
                          {ev.gatewayStatus || "—"} → {ev.internalStatus || "—"}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {relatedPaymentId && (
                      <button
                        type="button"
                        onClick={() => onOpenTimeline(relatedPaymentId)}
                        className="inline-flex h-8 items-center gap-1 px-2.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-700 cursor-pointer"
                      >
                        <Clock className="size-3.5" />
                        <span>টাইমলাইন</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : ev._id)}
                      className="inline-flex h-8 items-center gap-1 px-2.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-700 cursor-pointer"
                    >
                      {isExpanded ? (
                        <ChevronDown className="size-3.5" />
                      ) : (
                        <ChevronRight className="size-3.5" />
                      )}
                      <span>পেলোড</span>
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <pre className="p-3 rounded-lg bg-slate-900 text-slate-100 text-[11px] font-mono overflow-x-auto max-h-60">
                    {JSON.stringify(ev.sanitizedPayload || {}, null, 2)}
                  </pre>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      <div className="px-4 py-3 border-t border-slate-200 bg-slate-50/50 flex items-center justify-between gap-3 text-xs text-slate-600">
        <span>
          মোট {toBnDigits(total)}টি • পৃষ্ঠা {toBnDigits(page)} /{" "}
          {toBnDigits(totalPages)} {isFetching ? "(আপডেট হচ্ছে...)" : ""}
        </span>
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onChangeFilter({ page: page - 1 })}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white cursor-pointer disabled:opacity-40"
            aria-label="আগের পৃষ্ঠা"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onChangeFilter({ page: page + 1 })}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white cursor-pointer disabled:opacity-40"
            aria-label="পরের পৃষ্ঠা"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
