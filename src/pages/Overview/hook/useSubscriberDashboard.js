import apiClient from "@/lib/apiClient";
import { useQuery } from "@tanstack/react-query";
import { useRef } from "react";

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
  const forceRefreshRef = useRef(false);

  const query = useQuery({
    queryKey: ["subscriberDashboard"],
    queryFn: async () => {
      const bypass = forceRefreshRef.current;
      forceRefreshRef.current = false;
      const res = await apiClient.get(
        bypass
          ? "/users/subscriber-dashboard?refresh=1"
          : "/users/subscriber-dashboard",
      );
      return res.data.dashboard;
    },
    enabled,
    staleTime: 60 * 1000,
  });

  const refreshDashboard = () => {
    forceRefreshRef.current = true;
    return query.refetch();
  };

  return {
    dashboard: query.data || null,
    isLoading: query.isLoading,
    isError: query.isError,
    isFetching: query.isFetching,
    refetch: refreshDashboard,
  };
}
