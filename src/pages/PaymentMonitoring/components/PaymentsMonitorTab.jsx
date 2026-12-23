import { NativeSelect } from "@/components/ui/native-select";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Loader2,
  RefreshCw,
  Search,
} from "lucide-react";
import {
  formatBnBdt,
  formatBnDateTime,
  toBnDigits,
  useMonitoringPayments,
  useReconcilePayment,
} from "../hook/usePaymentMonitoring";

const STATUS_OPTIONS = [
  { value: "", label: "সকল অবস্থা" },
  { value: "ATTENTION", label: "রিভিউ / রিফান্ড পেন্ডিং" },
  { value: "UNSETTLED", label: "অপেক্ষমান (Pending/Processing)" },
  { value: "FAILED_GROUP", label: "ব্যর্থ / বাতিল / মেয়াদোত্তীর্ণ" },
  { value: "PAID", label: "PAID (সফল)" },
  { value: "RECONCILIATION_REQUIRED", label: "RECONCILIATION_REQUIRED" },
  { value: "REFUND_PENDING", label: "REFUND_PENDING" },
  { value: "PARTIALLY_REFUNDED", label: "PARTIALLY_REFUNDED" },
  { value: "REFUNDED", label: "REFUNDED" },
  { value: "INITIATION_UNKNOWN", label: "INITIATION_UNKNOWN" },
  { value: "PENDING", label: "PENDING" },
  { value: "PROCESSING", label: "PROCESSING" },
  { value: "FAILED", label: "FAILED" },
  { value: "CANCELLED", label: "CANCELLED" },
];

const STATUS_BADGE = {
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

export default function PaymentsMonitorTab({
  status,
  search,
  range,
  page,
  onChangeFilter,
  onOpenTimeline,
}) {
  const { data, isLoading, isFetching } = useMonitoringPayments({
    status: status || undefined,
    search: search.trim() || undefined,
    range,
    page,
    limit: 20,
  });
  const reconcileMutation = useReconcilePayment();

  const payments = data?.payments || [];
  const total = data?.total || 0;
  const totalPages = data?.totalPages || 1;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden font-bengali">
      {/* Filter Toolbar */}
      <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="size-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => onChangeFilter({ search: e.target.value, page: 1 })}
            placeholder="অর্ডার নং, ইনভয়েস, TrxID বা ফোন নম্বর..."
            className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-primary"
          />
        </div>

        <div className="flex items-center gap-2.5 sm:w-64">
          <NativeSelect
            value={status}
            onChange={(e) =>
              onChangeFilter({ status: e.target.value, page: 1 })
            }
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value || "all"} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </NativeSelect>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12 text-slate-500 gap-2 text-sm">
          <Loader2 className="size-5 animate-spin" />
          <span>লেনদেনের তালিকা লোড হচ্ছে...</span>
        </div>
      ) : payments.length === 0 ? (
        <div className="p-10 text-center text-sm text-slate-500">
          এই ফিল্টারে কোনো পেমেন্ট রেকর্ড পাওয়া যায়নি।
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full border-collapse text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">
                    অর্ডার ও ইনভয়েস
                  </th>
                  <th className="px-4 py-3 text-left font-medium">গ্রাহক</th>
                  <th className="px-4 py-3 text-left font-medium">TrxID</th>
                  <th className="px-4 py-3 text-left font-medium">মাধ্যম</th>
                  <th className="px-4 py-3 text-right font-medium">মূল্য</th>
                  <th className="px-4 py-3 text-left font-medium">অবস্থা</th>
                  <th className="px-4 py-3 text-left font-medium">সময়</th>
                  <th className="px-4 py-3 text-right font-medium">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((p) => {
                  const buyerName =
                    p.userId?.institutionName ||
                    p.userId?.fullName ||
                    `${p.userId?.firstName || ""} ${p.userId?.lastName || ""}`.trim() ||
                    "—";
                  const canReconcile =
                    p.gateway === "PayStation" && Boolean(p.gatewayReference);
                  return (
                    <tr key={p._id} className="align-top">
                      <td className="px-4 py-3 space-y-0.5">
                        <p className="font-mono text-slate-900">
                          {p.orderId?.orderNumber || "—"}
                        </p>
                        <p className="font-mono text-[11px] text-slate-500">
                          {p.gatewayReference || "—"}
                        </p>
                      </td>
                      <td className="px-4 py-3 space-y-0.5">
                        <p className="text-slate-800">{buyerName}</p>
                        <p className="font-sans text-[11px] text-slate-500">
                          {p.userId?.phoneNumber || "—"}
                        </p>
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-slate-700 break-all max-w-[160px]">
                        {p.gatewayInvoiceId || "—"}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {p.paymentMethod || p.gateway || "—"}
                      </td>
                      <td className="px-4 py-3 text-right text-slate-900 font-medium tabular-nums whitespace-nowrap">
                        {formatBnBdt(p.amount)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full border text-[11px] font-normal whitespace-nowrap ${
                            STATUS_BADGE[p.status] ||
                            "bg-slate-100 text-slate-700 border-slate-200"
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[11px] text-slate-500 whitespace-nowrap">
                        {formatBnDateTime(p.paidAt || p.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onOpenTimeline(p._id)}
                            className="inline-flex h-8 items-center gap-1 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-normal text-slate-700 cursor-pointer"
                          >
                            <Clock className="size-3.5" />
                            <span>টাইমলাইন</span>
                          </button>
                          {canReconcile && (
                            <button
                              type="button"
                              disabled={reconcileMutation.isPending}
                              onClick={() => reconcileMutation.mutate(p._id)}
                              title="PayStation সার্ভার থেকে পুনরায় যাচাই"
                              className="inline-flex h-8 items-center gap-1 px-2.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-normal text-slate-700 cursor-pointer disabled:opacity-50"
                            >
                              <RefreshCw className="size-3.5" />
                              <span>যাচাই</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="lg:hidden divide-y divide-slate-200">
            {payments.map((p) => {
              const buyerName =
                p.userId?.institutionName || p.userId?.fullName || "—";
              const canReconcile =
                p.gateway === "PayStation" && Boolean(p.gatewayReference);
              return (
                <div key={p._id} className="p-4 space-y-2.5 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-mono text-slate-900">
                        {p.orderId?.orderNumber || "—"}
                      </p>
                      <p className="text-slate-600 mt-0.5 truncate">
                        {buyerName} • {p.userId?.phoneNumber || "—"}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full border text-[11px] font-normal shrink-0 ${
                        STATUS_BADGE[p.status] ||
                        "bg-slate-100 text-slate-700 border-slate-200"
                      }`}
                    >
                      {p.status}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-slate-600">
                    <span>
                      {p.paymentMethod || p.gateway} •{" "}
                      <span className="font-medium text-slate-900">
                        {formatBnBdt(p.amount)}
                      </span>
                    </span>
                    <span className="text-[11px]">
                      {formatBnDateTime(p.paidAt || p.createdAt)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onOpenTimeline(p._id)}
                      className="inline-flex h-8 items-center gap-1 px-3 rounded-lg border border-slate-200 bg-white text-xs text-slate-700 cursor-pointer"
                    >
                      <Clock className="size-3.5" />
                      <span>অডিট টাইমলাইন</span>
                    </button>
                    {canReconcile && (
                      <button
                        type="button"
                        disabled={reconcileMutation.isPending}
                        onClick={() => reconcileMutation.mutate(p._id)}
                        className="inline-flex h-8 items-center gap-1 px-3 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-700 cursor-pointer disabled:opacity-50"
                      >
                        <RefreshCw className="size-3.5" />
                        <span>যাচাই</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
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
