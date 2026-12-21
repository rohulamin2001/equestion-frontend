import apiClient from "@/lib/apiClient";
import { useQuery } from "@tanstack/react-query";
import { useRef } from "react";
import {
  formatShortBanglaDate,
  toBanglaDigits,
} from "./useSubscriberDashboard";

export { formatShortBanglaDate, toBanglaDigits };

/**
 * Formats an integer/number currency value in Bangladeshi Taka using Bangla digits.
 */
export function formatBanglaCurrency(amount) {
  const num = Math.round(Number(amount) || 0);
  const formatted = num.toLocaleString("en-IN");
  return `৳ ${toBanglaDigits(formatted)}`;
}

/**
 * Fetches aggregated platform telemetry for Super Admin & Admin Dashboard (`/dashboard`).
 */
export function useAdminDashboard({ enabled = true } = {}) {
  const forceRefreshRef = useRef(false);

  const query = useQuery({
    queryKey: ["adminDashboard"],
    queryFn: async () => {
      const bypass = forceRefreshRef.current;
      forceRefreshRef.current = false;
      const res = await apiClient.get(
        bypass ? "/users/admin-dashboard?refresh=1" : "/users/admin-dashboard",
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
