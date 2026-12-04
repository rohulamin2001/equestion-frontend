import apiClient from "@/lib/apiClient";
import { useQuery } from "@tanstack/react-query";

const BANGLA_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function toBanglaDigits(val) {
  return String(val ?? "").replace(/\d/g, (d) => BANGLA_DIGITS[Number(d)]);
}

export function formatShortBanglaDate(dateInput) {
  if (!dateInput) return "";
  const dt = new Date(dateInput);
  if (Number.isNaN(dt.getTime())) return "";
  return dt.toLocaleDateString("bn-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/**
 * Fetches aggregated telemetry for the Subscriber Dashboard (`/dashboard`).
 */
export function useSubscriberDashboard({ enabled = true } = {}) {
  const query = useQuery({
    queryKey: ["subscriberDashboard"],
    queryFn: async () => {
      const res = await apiClient.get("/users/subscriber-dashboard");
      return res.data.dashboard;
    },
    enabled,
    staleTime: 60 * 1000,
  });

  return {
    dashboard: query.data || null,
    isLoading: query.isLoading,
    isError: query.isError,
    isFetching: query.isFetching,
    refetch: query.refetch,
  };
}
