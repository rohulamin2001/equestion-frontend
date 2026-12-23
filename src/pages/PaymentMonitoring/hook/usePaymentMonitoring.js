import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import apiClient from "../../../lib/apiClient";

export function useMonitoringSummary(range = "7d") {
  return useQuery({
    queryKey: ["paymentMonitoring", "summary", range],
    queryFn: async () => {
      const res = await apiClient.get("/payments/monitoring/summary", {
        params: { range },
      });
      return res.data;
    },
    staleTime: 20_000,
  });
}

export function useMonitoringPayments(params, enabled = true) {
  return useQuery({
    queryKey: ["paymentMonitoring", "payments", params],
    queryFn: async () => {
      const res = await apiClient.get("/payments/monitoring/payments", {
        params,
      });
      return res.data;
    },
    enabled,
    placeholderData: (prev) => prev,
  });
}

export function useMonitoringWebhooks(params, enabled = true) {
  return useQuery({
    queryKey: ["paymentMonitoring", "webhooks", params],
    queryFn: async () => {
      const res = await apiClient.get("/payments/monitoring/webhooks", {
        params,
      });
      return res.data;
    },
    enabled,
    placeholderData: (prev) => prev,
  });
}

export function useMonitoringEvents(params, enabled = true) {
  return useQuery({
    queryKey: ["paymentMonitoring", "events", params],
    queryFn: async () => {
      const res = await apiClient.get("/payments/monitoring/events", {
        params,
      });
      return res.data;
    },
    enabled,
    placeholderData: (prev) => prev,
  });
}

export function usePaymentTimeline(paymentId, enabled = true) {
  return useQuery({
    queryKey: ["paymentMonitoring", "timeline", paymentId],
    queryFn: async () => {
      const res = await apiClient.get(
        `/payments/monitoring/payments/${paymentId}/timeline`,
      );
      return res.data;
    },
    enabled: Boolean(paymentId) && enabled,
  });
}

export function useReconcilePayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (paymentId) => {
      const res = await apiClient.post(
        `/payments/monitoring/payments/${paymentId}/reconcile`,
      );
      return res.data;
    },
    onSuccess: (data) => {
      const outcome = data?.result?.outcome;
      if (outcome === "processed" || outcome === "already_processed") {
        toast.success("পেমেন্ট যাচাই সম্পন্ন হয়েছে।");
      } else if (outcome === "failed") {
        toast.info("গেটওয়ে অনুযায়ী পেমেন্টটি ব্যর্থ বা বাতিল।");
      } else {
        toast.info("যাচাই সম্পন্ন: পেমেন্টের অবস্থা আপডেট করা হয়েছে।");
      }
      queryClient.invalidateQueries({ queryKey: ["paymentMonitoring"] });
      queryClient.invalidateQueries({ queryKey: ["adminDashboard"] });
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.error || "পেমেন্ট পুনরায় যাচাই করতে ব্যর্থ হয়েছে।",
      );
    },
  });
}

export function useRetryWebhook() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (eventId) => {
      const res = await apiClient.post(
        `/payments/monitoring/webhooks/${eventId}/retry`,
      );
      return res.data;
    },
    onSuccess: () => {
      toast.success(
        "ওয়েবহুক ইভেন্ট পুনরায় কিউতে যুক্ত হয়েছে (ওয়ার্কার শীঘ্রই যাচাই করবে)।",
      );
      queryClient.invalidateQueries({ queryKey: ["paymentMonitoring"] });
      queryClient.invalidateQueries({ queryKey: ["adminDashboard"] });
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.error || "ওয়েবহুক রিট্রাই করতে ব্যর্থ হয়েছে।",
      );
    },
  });
}

export function toBnDigits(value) {
  return Number(value || 0).toLocaleString("bn-BD");
}

export function formatBnBdt(amount) {
  return `৳${Number(amount || 0).toLocaleString("bn-BD")}`;
}

export function formatBnDateTime(dateVal) {
  if (!dateVal) return "—";
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("bn-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
