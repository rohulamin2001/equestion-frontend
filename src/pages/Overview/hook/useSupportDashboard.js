import apiClient from "@/lib/apiClient";
import { useQuery } from "@tanstack/react-query";
import {
  formatShortBanglaDate,
  toBanglaDigits,
} from "./useSubscriberDashboard";

export { formatShortBanglaDate, toBanglaDigits };

/**
 * Fetches aggregated ticket SLA, assignment, contact inquiry, and CSAT metrics
 * for the Support Team Dashboard (`/dashboard`).
 */
export function useSupportDashboard({ enabled = true } = {}) {
  const query = useQuery({
    queryKey: ["supportDashboard"],
    queryFn: async () => {
      const res = await apiClient.get("/users/support-dashboard");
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
