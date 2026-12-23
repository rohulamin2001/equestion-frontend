import PaymentInvoiceModal from "@/components/payments/PaymentInvoiceModal";
import { useQuery } from "@tanstack/react-query";
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  FileText,
  Receipt,
  RefreshCw,
  RotateCcw,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import apiClient from "../../../lib/apiClient";

const FILTER_TABS = [
  { id: "all", label: "সকল" },
  { id: "PAID", label: "সফল" },
  { id: "PENDING", label: "অপেক্ষমান" },
  { id: "FAILED", label: "ব্যর্থ / বাতিল" },
  { id: "REVIEW", label: "পর্যালোচনা" },
];

const STATUS_BADGE = {
  PAID: {
    label: "সফল",
    cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  PARTIALLY_REFUNDED: {
    label: "আংশিক রিফান্ড",
    cls: "bg-amber-50 text-amber-700 border-amber-200",
  },
  REFUNDED: {
    label: "রিফান্ডকৃত",
    cls: "bg-slate-100 text-slate-700 border-slate-200",
  },
  PENDING: {
    label: "অপেক্ষমান",
    cls: "bg-amber-50 text-amber-700 border-amber-200",
  },
  PROCESSING: {
    label: "প্রক্রিয়াধীন",
    cls: "bg-amber-50 text-amber-700 border-amber-200",
  },
  INITIATION_UNKNOWN: {
    label: "যাচাইয়ের অপেক্ষায়",
    cls: "bg-amber-50 text-amber-700 border-amber-200",
  },
  RECONCILIATION_REQUIRED: {
    label: "পর্যালোচনা",
    cls: "bg-orange-50 text-orange-700 border-orange-200",
  },
  REFUND_PENDING: {
    label: "রিফান্ড চলছে",
    cls: "bg-orange-50 text-orange-700 border-orange-200",
  },
  FAILED: {
    label: "ব্যর্থ",
    cls: "bg-rose-50 text-rose-700 border-rose-200",
  },
  CANCELLED: {
    label: "বাতিল",
    cls: "bg-rose-50 text-rose-700 border-rose-200",
  },
  EXPIRED: {
    label: "মেয়াদোত্তীর্ণ",
    cls: "bg-slate-100 text-slate-600 border-slate-200",
  },
  INITIATION_FAILED: {
    label: "শুরু করা যায়নি",
    cls: "bg-rose-50 text-rose-700 border-rose-200",
  },
  GATEWAY_ERROR: {
    label: "গেটওয়ে ত্রুটি",
    cls: "bg-rose-50 text-rose-700 border-rose-200",
  },
};

const INVOICE_ELIGIBLE = new Set(["PAID", "PARTIALLY_REFUNDED", "REFUNDED"]);
const CHECK_STATUS_ELIGIBLE = new Set([
  "PENDING",
  "PROCESSING",
  "INITIATION_UNKNOWN",
  "RECONCILIATION_REQUIRED",
  "REFUND_PENDING",
]);

function formatShortBnDate(dateVal) {
  if (!dateVal) return "—";
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("bn-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatBdt(amount) {
  return `৳${Number(amount || 0).toLocaleString("bn-BD")}`;
}

function getTitle(payment) {
  if (payment.packageTitle) return payment.packageTitle;
  if (payment.purchaseType === "Class" && payment.classNames?.length > 0) {
    return `শ্রেণি (${payment.classNames.join(", ")})`;
  }
  if (payment.subjectCount > 0) {
    return `বিষয় প্যাক (${payment.subjectCount.toLocaleString("bn-BD")}টি)`;
  }
  return "সাবস্ক্রিপশন প্যাকেজ";
}

export default function ProfilePaymentsSection({ userProfile }) {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [selectedPayment, setSelectedPayment] = useState(null);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["myPayments", statusFilter, page],
    queryFn: async () => {
      const res = await apiClient.get("/payments/my-payments", {
        params: {
          page,
          limit: 10,
          status: statusFilter,
        },
      });
      return res.data;
    },
    staleTime: 30 * 1000,
  });

  const payments = data?.payments || [];
  const total = data?.total || 0;
  const totalPages = data?.totalPages || 1;

  const handleFilterChange = (nextStatus) => {
    setStatusFilter(nextStatus);
    setPage(1);
  };

  const handleCopyTrx = async (value) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      toast.success("TrxID কপি করা হয়েছে!");
    } catch {
      toast.error("কপি করা যায়নি।");
    }
  };

  const renderAction = (payment) => {
    if (INVOICE_ELIGIBLE.has(payment.status)) {
      return (
        <button
          type="button"
          onClick={() => setSelectedPayment(payment)}
          className="inline-flex h-8 items-center gap-1.5 px-3 rounded-lg bg-primary text-white text-xs sm:text-sm font-normal cursor-pointer whitespace-nowrap"
        >
          <FileText className="size-3.5" />
          <span>ইনভয়েস</span>
        </button>
      );
    }

    if (CHECK_STATUS_ELIGIBLE.has(payment.status)) {
      const isReview =
        payment.status === "RECONCILIATION_REQUIRED" ||
        payment.status === "REFUND_PENDING";
      return (
        <button
          type="button"
          onClick={() =>
            navigate(`/dashboard/payment/status?paymentId=${payment.id}`)
          }
          className="inline-flex h-8 items-center gap-1.5 px-3 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs sm:text-sm font-normal cursor-pointer whitespace-nowrap"
        >
          <RefreshCw className="size-3.5" />
          <span>{isReview ? "বিস্তারিত" : "যাচাই করুন"}</span>
        </button>
      );
    }

    return (
      <button
        type="button"
        onClick={() => navigate("/dashboard/subscription")}
        className="inline-flex h-8 items-center gap-1.5 px-3 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs font-normal cursor-pointer whitespace-nowrap"
      >
        <RotateCcw className="size-3.5" />
        <span>আবার চেষ্টা</span>
      </button>
    );
  };

  return (
    <div className="bg-white p-4 sm:p-6 md:p-8 rounded-2xl border border-slate-200/80 shadow-sm space-y-5 font-bengali">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm sm:text-lg font-medium text-slate-800 flex items-center gap-2">
            <span className="p-2 bg-purple-50 text-primary rounded-xl shrink-0 border border-purple-200/60">
              <Receipt className="size-4 sm:size-5" />
            </span>
            <span>লেনদেন ও ইনভয়েস ইতিহাস</span>
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            আপনার সকল সফল, অপেক্ষমান ও ব্যর্থ পেমেন্টের বিবরণ এবং রসিদ ডাউনলোড
          </p>
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          className="self-start sm:self-auto inline-flex h-9 items-center gap-1.5 px-3.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs sm:text-sm font-normal cursor-pointer"
        >
          <RefreshCw className="size-3.5" />
          <span>রিফ্রেশ</span>
        </button>
      </div>

      {/* Status Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => handleFilterChange(tab.id)}
            className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-normal font-bengali transition-colors cursor-pointer whitespace-nowrap ${
              statusFilter === tab.id
                ? "bg-primary text-white shadow-xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Body */}
      {isLoading ? (
        <div className="space-y-3 py-2">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-14 rounded-xl bg-slate-100 border border-slate-200/60"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="p-8 text-center rounded-xl border border-rose-200 bg-rose-50/40 space-y-3">
          <p className="text-sm text-rose-700">
            লেনদেনের তালিকা লোড করা সম্ভব হয়নি।
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="h-9 px-4 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-normal cursor-pointer"
          >
            আবার চেষ্টা করুন
          </button>
        </div>
      ) : payments.length === 0 ? (
        <div className="p-10 text-center rounded-xl border border-slate-200/70 bg-slate-50/60 space-y-1.5">
          <Receipt className="size-8 text-slate-300 mx-auto" />
          <p className="text-sm font-medium text-slate-700">
            কোনো লেনদেন পাওয়া যায়নি
          </p>
          <p className="text-xs text-slate-500">
            এই ফিল্টারে এখনো কোনো পেমেন্ট রেকর্ড নেই।
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto border border-slate-200/80 rounded-xl">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 border-b border-slate-200/80 text-xs sm:text-sm font-normal text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-normal">তারিখ</th>
                  <th className="px-4 py-3 font-normal">প্যাকেজ ও অর্ডার</th>
                  <th className="px-4 py-3 font-normal">মাধ্যম ও TrxID</th>
                  <th className="px-4 py-3 font-normal">মূল্য</th>
                  <th className="px-4 py-3 font-normal">স্ট্যাটাস</th>
                  <th className="px-4 py-3 font-normal text-right">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {payments.map((payment) => {
                  const badge = STATUS_BADGE[payment.status] || {
                    label: payment.status,
                    cls: "bg-slate-100 text-slate-600 border-slate-200",
                  };
                  return (
                    <tr key={payment.id} className="bg-white">
                      <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                        {formatShortBnDate(payment.paidAt || payment.createdAt)}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-slate-800">
                          {getTitle(payment)}
                        </p>
                        <p className="text-xs text-slate-500 font-mono mt-0.5">
                          {payment.orderNumber || payment.invoiceNumber || "—"}
                        </p>
                        {payment.failureMessage &&
                          !INVOICE_ELIGIBLE.has(payment.status) && (
                            <p className="text-xs text-rose-600 mt-0.5 line-clamp-1">
                              {payment.failureMessage}
                            </p>
                          )}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-slate-700 text-xs">
                          {payment.paymentMethod ||
                            payment.gateway ||
                            "অনলাইন পেমেন্ট"}
                        </p>
                        {payment.trxId ? (
                          <button
                            type="button"
                            onClick={() => handleCopyTrx(payment.trxId)}
                            className="inline-flex items-center gap-1 text-xs text-slate-500 font-mono mt-0.5 cursor-pointer"
                            title="TrxID কপি করুন"
                          >
                            <span className="truncate max-w-[160px]">
                              {payment.trxId}
                            </span>
                            <Copy className="size-3 shrink-0" />
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400 font-mono">
                            —
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-slate-800 font-medium whitespace-nowrap">
                        {formatBdt(payment.amount)}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full border text-xs font-normal ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        {renderAction(payment)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <div className="md:hidden space-y-3">
            {payments.map((payment) => {
              const badge = STATUS_BADGE[payment.status] || {
                label: payment.status,
                cls: "bg-slate-100 text-slate-600 border-slate-200",
              };
              return (
                <div
                  key={payment.id}
                  className="p-4 rounded-xl border border-slate-200 bg-white space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">
                        {getTitle(payment)}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {formatShortBnDate(payment.paidAt || payment.createdAt)}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full border text-xs font-normal shrink-0 ${badge.cls}`}
                    >
                      {badge.label}
                    </span>
                  </div>

                  <div className="text-xs space-y-1 border-t border-slate-100 pt-2.5">
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">মূল্য:</span>
                      <span className="text-slate-800 font-medium">
                        {formatBdt(payment.amount)}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">মাধ্যম:</span>
                      <span className="text-slate-700">
                        {payment.paymentMethod ||
                          payment.gateway ||
                          "অনলাইন পেমেন্ট"}
                      </span>
                    </div>
                    {payment.trxId && (
                      <div className="flex justify-between items-center gap-2">
                        <span className="text-slate-500">TrxID:</span>
                        <button
                          type="button"
                          onClick={() => handleCopyTrx(payment.trxId)}
                          className="inline-flex items-center gap-1 text-slate-700 font-mono cursor-pointer"
                        >
                          <span className="truncate max-w-[160px]">
                            {payment.trxId}
                          </span>
                          <Copy className="size-3 shrink-0" />
                        </button>
                      </div>
                    )}
                    {payment.failureMessage &&
                      !INVOICE_ELIGIBLE.has(payment.status) && (
                        <p className="text-rose-600 pt-1">
                          {payment.failureMessage}
                        </p>
                      )}
                  </div>

                  <div className="flex justify-end pt-1">
                    {renderAction(payment)}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs text-slate-500">
              <span>
                মোট {total.toLocaleString("bn-BD")}টি লেনদেন — পৃষ্ঠা{" "}
                {page.toLocaleString("bn-BD")} /{" "}
                {totalPages.toLocaleString("bn-BD")}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex h-8 items-center gap-1 px-3 rounded-lg border border-slate-200 bg-white text-slate-700 font-normal disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="size-3.5" />
                  <span>পূর্ববর্তী</span>
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex h-8 items-center gap-1 px-3 rounded-lg border border-slate-200 bg-white text-slate-700 font-normal disabled:opacity-40 cursor-pointer"
                >
                  <span>পরবর্তী</span>
                  <ChevronRight className="size-3.5" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      <PaymentInvoiceModal
        open={Boolean(selectedPayment)}
        onClose={() => setSelectedPayment(null)}
        payment={selectedPayment}
        subscriber={userProfile}
      />
    </div>
  );
}
