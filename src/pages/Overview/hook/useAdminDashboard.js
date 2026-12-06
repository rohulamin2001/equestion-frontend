import apiClient from "@/lib/apiClient";
import { useQuery } from "@tanstack/react-query";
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
  const query = useQuery({
    queryKey: ["adminDashboard"],
    queryFn: async () => {
      const res = await apiClient.get("/users/admin-dashboard");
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
