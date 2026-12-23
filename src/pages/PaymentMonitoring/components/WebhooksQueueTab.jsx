import { NativeSelect } from "@/components/ui/native-select";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Loader2,
  RotateCcw,
  Search,
} from "lucide-react";
import { useState } from "react";
import {
  formatBnDateTime,
  toBnDigits,
  useMonitoringWebhooks,
  useRetryWebhook,
} from "../hook/usePaymentMonitoring";

const WEBHOOK_STATUS_OPTIONS = [
  { value: "", label: "সকল IPN অবস্থা" },
  { value: "REVIEW_OR_FAILED", label: "রিভিউ / ব্যর্থ (জরুরি)" },
  { value: "review", label: "review" },
  { value: "failed", label: "failed" },
  { value: "retry", label: "retry" },
  { value: "received", label: "received" },
  { value: "processing", label: "processing" },
  { value: "processed", label: "processed" },
];

const WEBHOOK_BADGE = {
  processed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  received: "bg-sky-50 text-sky-700 border-sky-200",
  processing: "bg-amber-50 text-amber-700 border-amber-200",
  retry: "bg-amber-50 text-amber-700 border-amber-200",
  review: "bg-orange-50 text-orange-700 border-orange-200",
  failed: "bg-rose-50 text-rose-700 border-rose-200",
};

const RETRYABLE = new Set(["retry", "review", "failed"]);

export default function WebhooksQueueTab({
  processingStatus,
  search,
  range,
  page,
  onChangeFilter,
}) {
  const { data, isLoading, isFetching } = useMonitoringWebhooks({
    processingStatus: processingStatus || undefined,
    search: search.trim() || undefined,
    range,
    page,
    limit: 20,
  });
  const retryMutation = useRetryWebhook();
  const [expandedId, setExpandedId] = useState(null);

  const webhooks = data?.webhooks || [];
  const total = data?.total || 0;
  const totalPages = data?.totalPages || 1;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden font-bengali">
      {/* Toolbar */}
      <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="size-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => onChangeFilter({ search: e.target.value, page: 1 })}
            placeholder="ইনভয়েস, TrxID বা ত্রুটি দিয়ে খুঁজুন..."
            className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-primary"
          />
        </div>

        <div className="sm:w-60">
          <NativeSelect
            value={processingStatus}
            onChange={(e) =>
              onChangeFilter({ processingStatus: e.target.value, page: 1 })
            }
          >
            {WEBHOOK_STATUS_OPTIONS.map((opt) => (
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
          <span>ওয়েবহুক/IPN কিউ লোড হচ্ছে...</span>
        </div>
      ) : webhooks.length === 0 ? (
        <div className="p-10 text-center text-sm text-slate-500">
          এই ফিল্টারে কোনো IPN / ওয়েবহুক ইভেন্ট নেই।
        </div>
      ) : (
        <div className="divide-y divide-slate-200">
          {webhooks.map((wh) => {
            const isExpanded = expandedId === wh._id;
            const canRetry = RETRYABLE.has(wh.processingStatus);
            return (
              <div key={wh._id} className="p-4 space-y-2 text-xs">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`px-2 py-0.5 rounded-full border text-[11px] font-normal font-sans ${
                          WEBHOOK_BADGE[wh.processingStatus] ||
                          "bg-slate-100 text-slate-700 border-slate-200"
                        }`}
                      >
                        {wh.processingStatus}
                      </span>
                      <span className="font-mono text-slate-900">
                        {wh.invoiceNumber}
                      </span>
                      <span className="text-slate-500 font-mono text-[11px]">
                        TrxID: {wh.gatewayTransactionId || "—"}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
                      <span>ইভেন্ট: {wh.eventType || "—"}</span>
                      <span>চেষ্টা: {toBnDigits(wh.attemptCount)} বার</span>
                      <span>প্রাপ্তি: {formatBnDateTime(wh.receivedAt)}</span>
                      {wh.processedAt && (
                        <span>
                          সম্পন্ন: {formatBnDateTime(wh.processedAt)}
                        </span>
                      )}
                      {wh.processingStatus === "retry" && wh.nextAttemptAt && (
                        <span>
                          পরবর্তী চেষ্টা: {formatBnDateTime(wh.nextAttemptAt)}
                        </span>
                      )}
                    </div>

                    {wh.lastError && (
                      <p className="text-[11px] font-mono text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1.5 break-all">
                        {wh.lastError}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : wh._id)}
                      className="inline-flex h-8 items-center gap-1 px-2.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-700 cursor-pointer"
                    >
                      {isExpanded ? (
                        <ChevronDown className="size-3.5" />
                      ) : (
                        <ChevronRight className="size-3.5" />
                      )}
                      <span>পেলোড</span>
                    </button>
                    {canRetry && (
                      <button
                        type="button"
                        disabled={retryMutation.isPending}
                        onClick={() => retryMutation.mutate(wh._id)}
                        className="inline-flex h-8 items-center gap-1 px-3 rounded-lg bg-primary text-white text-xs font-normal cursor-pointer disabled:opacity-50"
                      >
                        <RotateCcw className="size-3.5" />
                        <span>পুনরায় প্রসেস</span>
                      </button>
                    )}
                  </div>
                </div>

                {isExpanded && (
                  <pre className="p-3 rounded-lg bg-slate-900 text-slate-100 text-[11px] font-mono overflow-x-auto max-h-60">
                    {JSON.stringify(wh.payload || {}, null, 2)}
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
