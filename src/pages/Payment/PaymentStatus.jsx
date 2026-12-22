import { useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  Package,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { useUserContext } from "../../context/UserContext";
import apiClient from "../../lib/apiClient";

const MAX_AUTO_POLLS = 6;
const POLL_INTERVAL_MS = 5000;
const UNSETTLED_STATUSES = new Set([
  "PENDING",
  "PROCESSING",
  "INITIATION_UNKNOWN",
]);

const CALLBACK_ERROR_MESSAGES = {
  missing_invoice: "পেমেন্ট ইনভয়েস নম্বর পাওয়া যায়নি।",
  not_found: "এই ইনভয়েসের কোনো পেমেন্ট রেকর্ড পাওয়া যায়নি।",
  server_error: "পেমেন্ট যাচাই করার সময় সাময়িক ত্রুটি হয়েছে। অনুগ্রহ করে পরে আবার চেষ্টা করুন।",
};

const STATUS_LABELS = {
  PAID: "পরিশোধিত (PAID)",
  PENDING: "অপেক্ষমান (PENDING)",
  PROCESSING: "প্রক্রিয়াধীন (PROCESSING)",
  INITIATION_UNKNOWN: "যাচাইয়ের অপেক্ষায়",
  INITIATION_FAILED: "শুরু করা যায়নি",
  RECONCILIATION_REQUIRED: "পর্যালোচনা আবশ্যক",
  REFUND_PENDING: "রিফান্ড প্রক্রিয়াধীন",
  FAILED: "ব্যর্থ (FAILED)",
  CANCELLED: "বাতিল (CANCELLED)",
  EXPIRED: "মেয়াদোত্তীর্ণ",
  GATEWAY_ERROR: "গেটওয়ে ত্রুটি",
};

export default function PaymentStatus() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { refreshProfile } = useUserContext();

  const paymentId = searchParams.get("paymentId");
  const callbackError = searchParams.get("error");
  const pollCountRef = useRef(0);

  const {
    data: paymentData,
    isLoading: loading,
    isFetching: checking,
    error: queryError,
    refetch,
  } = useQuery({
    queryKey: ["paymentStatus", paymentId],
    queryFn: async () => {
      const res = await apiClient.get(`/payments/${paymentId}/status`);
      return res.data?.payment;
    },
    enabled: !!paymentId,
    retry: 1,
    refetchInterval: (query) => {
      const currentStatus = query.state.data?.status;
      if (!UNSETTLED_STATUSES.has(currentStatus)) return false;
      if (pollCountRef.current >= MAX_AUTO_POLLS) return false;
      pollCountRef.current += 1;
      return POLL_INTERVAL_MS;
    },
  });

  const hasRefreshedRef = useRef(false);
  useEffect(() => {
    if (paymentData?.status === "PAID" && !hasRefreshedRef.current) {
      hasRefreshedRef.current = true;
      refreshProfile();
    }
  }, [paymentData?.status, refreshProfile]);

  const handleRefresh = async () => {
    try {
      const result = await refetch();
      const status = result.data?.status;
      if (status === "PAID") {
        refreshProfile();
        toast.success("পেমেন্ট সফলভাবে যাচাই করা হয়েছে!");
      } else {
        toast.info(
          `বর্তমান স্ট্যাটাস: ${STATUS_LABELS[status] || status || "যাচাই করা হচ্ছে"}`,
        );
      }
    } catch {
      toast.error("পেমেন্ট স্ট্যাটাস যাচাই করতে সমস্যা হয়েছে।");
    }
  };

  const errorMessage = callbackError
    ? CALLBACK_ERROR_MESSAGES[callbackError] ||
      "পেমেন্ট তথ্য যাচাই করা সম্ভব হয়নি।"
    : !paymentId
      ? "কোনো পেমেন্ট আইডি পাওয়া যায়নি।"
      : queryError
        ? queryError.response?.data?.error ||
          "পেমেন্ট স্ট্যাটাস যাচাই করতে সমস্যা হয়েছে।"
        : null;

  if (paymentId && !callbackError && loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="size-14 border-4 border-purple-200 border-t-primary rounded-full animate-spin mb-4" />
        <h2 className="text-lg font-semibold text-slate-800">
          পেমেন্ট তথ্য যাচাই করা হচ্ছে...
        </h2>
        <p className="text-sm text-slate-500 mt-2 max-w-sm">
          অনুগ্রহ করে অপেক্ষা করুন, পেমেন্ট গেটওয়ে থেকে আপনার পেমেন্টের নিশ্চয়তা
          নেওয়া হচ্ছে।
        </p>
      </div>
    );
  }

  if (errorMessage || !paymentData) {
    return (
      <div className="max-w-md mx-auto my-12 p-8 bg-white border border-rose-200 rounded-2xl shadow-sm text-center space-y-6">
        <div className="size-16 bg-rose-50 text-rose-600 border border-rose-100 rounded-2xl flex items-center justify-center mx-auto">
          <AlertCircle className="size-8" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-semibold text-slate-800">
            পেমেন্ট তথ্য পাওয়া যায়নি
          </h2>
          <p className="text-sm text-slate-500">
            {errorMessage ||
              "অনুরোধকৃত পেমেন্ট রেকর্ডের তথ্য লোড করা সম্ভব হয়নি।"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate("/dashboard/subscription")}
          className="w-full h-10 bg-primary text-white font-normal rounded-xl text-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>সাবস্ক্রিপশন পেজে ফিরুন</span>
          <ArrowRight className="size-4" />
        </button>
      </div>
    );
  }

  const status = paymentData.status;
  const isUnsettled = UNSETTLED_STATUSES.has(status);
  const isReviewOrRefund =
    status === "RECONCILIATION_REQUIRED" || status === "REFUND_PENDING";

  return (
    <div className="max-w-xl mx-auto my-8 p-6 sm:p-8 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-7 font-bengali">
      {/* Top Banner based on Status */}
      {status === "PAID" && (
        <div className="text-center space-y-4">
          <div className="size-16 bg-emerald-50 text-emerald-600 border border-emerald-200 rounded-2xl flex items-center justify-center mx-auto">
            <CheckCircle2 className="size-9" />
          </div>
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-normal rounded-full">
              <ShieldCheck className="size-3.5" />
              <span>পেমেন্ট সফল ও ভেরিফাইড</span>
            </span>
            <h1 className="text-2xl font-semibold text-slate-800 mt-2">
              অভিনন্দন! আপনার ক্রয় সফল হয়েছে
            </h1>
            <p className="text-sm text-slate-500">
              আপনার সাবস্ক্রিপশন লাইসেন্স সক্রিয় করা হয়েছে। এখন আপনি সম্পূর্ণ
              ফিচার ব্যবহার করতে পারবেন।
            </p>
          </div>
        </div>
      )}

      {isUnsettled && (
        <div className="text-center space-y-4">
          <div className="size-16 bg-amber-50 text-amber-600 border border-amber-200 rounded-2xl flex items-center justify-center mx-auto">
            <Clock className="size-9" />
          </div>
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-700 border border-amber-200 text-xs font-normal rounded-full">
              <RefreshCw className="size-3.5 animate-spin" />
              <span>{STATUS_LABELS[status] || "পেমেন্ট প্রক্রিয়াধীন"}</span>
            </span>
            <h1 className="text-2xl font-semibold text-slate-800 mt-2">
              পেমেন্ট যাচাই করা হচ্ছে
            </h1>
            <p className="text-sm text-slate-500">
              পেমেন্ট গেটওয়ে থেকে নিশ্চয়তা রিসিভ হতে কিছু সময় লাগতে পারে। নতুন
              করে পেমেন্ট করার আগে অনুগ্রহ করে স্ট্যাটাস রিফ্রেশ করুন।
            </p>
          </div>
        </div>
      )}

      {isReviewOrRefund && (
        <div className="text-center space-y-4">
          <div className="size-16 bg-orange-50 text-orange-600 border border-orange-200 rounded-2xl flex items-center justify-center mx-auto">
            <AlertTriangle className="size-9" />
          </div>
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-orange-50 text-orange-700 border border-orange-200 text-xs font-normal rounded-full">
              {STATUS_LABELS[status]}
            </span>
            <h1 className="text-2xl font-semibold text-slate-800 mt-2">
              {status === "REFUND_PENDING"
                ? "পেমেন্টটি রিফান্ড পর্যায়ে রয়েছে"
                : "পেমেন্ট যাচাইয়ের অপেক্ষায় রয়েছে"}
            </h1>
            <p className="text-sm text-slate-500">
              আপনার অর্থ কেটে থাকলে চিন্তা করবেন না। আমাদের টিম ও অডিট সিস্টেম
              এটি যাচাই করছে; প্রয়োজনে সাপোর্ট টিমের সাথে যোগাযোগ করুন।
            </p>
          </div>
        </div>
      )}

      {!isUnsettled && !isReviewOrRefund && status !== "PAID" && (
        <div className="text-center space-y-4">
          <div className="size-16 bg-rose-50 text-rose-600 border border-rose-200 rounded-2xl flex items-center justify-center mx-auto">
            <XCircle className="size-9" />
          </div>
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-rose-50 text-rose-700 border border-rose-200 text-xs font-normal rounded-full">
              পেমেন্ট নিশ্চিত করা যায়নি
            </span>
            <h1 className="text-2xl font-semibold text-slate-800 mt-2">
              পেমেন্ট সম্পন্ন হতে পারেনি
            </h1>
            <p className="text-sm text-slate-500">
              {paymentData.failureMessage ||
                "লেনদেনটি বাতিল বা ব্যর্থ হয়েছে। আপনি চাইলে পুনরায় চেষ্টা করতে পারেন।"}
            </p>
          </div>
        </div>
      )}

      {/* Invoice Details Card */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3 text-left">
        <div className="flex items-center justify-between text-xs sm:text-sm pb-2.5 border-b border-slate-200/80 gap-3">
          <span className="text-slate-500 font-normal">অর্ডার নম্বর:</span>
          <span className="font-medium text-slate-800 font-mono">
            {paymentData.orderNumber || "N/A"}
          </span>
        </div>

        {paymentData.invoiceNumber && (
          <div className="flex items-center justify-between text-xs sm:text-sm pb-2.5 border-b border-slate-200/80 gap-3">
            <span className="text-slate-500 font-normal">ইনভয়েস নম্বর:</span>
            <span className="font-normal text-slate-700 font-mono break-all text-right">
              {paymentData.invoiceNumber}
            </span>
          </div>
        )}

        {paymentData.trxId && (
          <div className="flex items-center justify-between text-xs sm:text-sm pb-2.5 border-b border-slate-200/80 gap-3">
            <span className="text-slate-500 font-normal">ট্রানজেকশন আইডি:</span>
            <span className="font-normal text-slate-700 font-mono break-all text-right">
              {paymentData.trxId}
            </span>
          </div>
        )}

        {paymentData.paymentMethod && (
          <div className="flex items-center justify-between text-xs sm:text-sm pb-2.5 border-b border-slate-200/80 gap-3">
            <span className="text-slate-500 font-normal">পেমেন্ট মাধ্যম:</span>
            <span className="font-normal text-slate-700">
              {paymentData.paymentMethod}
            </span>
          </div>
        )}

        {paymentData.packageTitle && (
          <div className="flex items-center justify-between text-xs sm:text-sm pb-2.5 border-b border-slate-200/80 gap-3">
            <span className="text-slate-500 font-normal">প্যাকেজ:</span>
            <span className="font-medium text-slate-800 flex items-center gap-1.5 flex-wrap justify-end">
              <Package className="size-4 text-primary shrink-0" />
              <span>{paymentData.packageTitle}</span>
              {paymentData.version && (
                <span className="text-xs px-2 py-0.5 bg-slate-200 text-slate-700 rounded-full font-normal">
                  {paymentData.version}
                </span>
              )}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between text-xs sm:text-sm pb-2.5 border-b border-slate-200/80 gap-3">
          <span className="text-slate-500 font-normal">পরিশোধিত মূল্য:</span>
          <span className="font-medium text-slate-900 text-sm">
            ৳{paymentData.amount} {paymentData.currency}
          </span>
        </div>

        <div className="flex items-center justify-between text-xs sm:text-sm gap-3">
          <span className="text-slate-500 font-normal">লেনদেনের স্থিতি:</span>
          <span
            className={`font-normal px-2.5 py-0.5 rounded-full text-xs border ${
              status === "PAID"
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : isUnsettled
                  ? "bg-amber-50 text-amber-700 border-amber-200"
                  : isReviewOrRefund
                    ? "bg-orange-50 text-orange-700 border-orange-200"
                    : "bg-rose-50 text-rose-700 border-rose-200"
            }`}
          >
            {STATUS_LABELS[status] || status}
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-3 pt-1">
        {status === "PAID" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => navigate("/dashboard/generate")}
              className="h-10 px-4 bg-primary text-white font-normal rounded-xl text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>প্রশ্ন তৈরি শুরু করুন</span>
              <ArrowRight className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate("/dashboard/subscription")}
              className="h-10 px-4 bg-white border border-slate-200 text-slate-700 font-normal rounded-xl text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>লাইসেন্স তালিকা দেখুন</span>
              <ExternalLink className="size-4" />
            </button>
          </div>
        ) : isUnsettled ? (
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={checking}
              className="w-full h-10 bg-primary disabled:opacity-60 text-white font-normal rounded-xl text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <RefreshCw
                className={`size-4 ${checking ? "animate-spin" : ""}`}
              />
              <span>স্ট্যাটাস রিফ্রেশ করুন</span>
            </button>
            <button
              type="button"
              onClick={() => navigate("/dashboard/subscription")}
              className="w-full h-10 bg-white border border-slate-200 text-slate-700 text-sm font-normal rounded-xl cursor-pointer"
            >
              পরে চেক করুন / সাবস্ক্রিপশন পেজে যান
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => navigate("/dashboard/subscription")}
            className="w-full h-10 bg-primary text-white font-normal rounded-xl text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="size-4" />
            <span>সাবস্ক্রিপশন পেজে ফিরুন</span>
          </button>
        )}
      </div>
    </div>
  );
}
