import apiClient from "@/lib/apiClient";
import { useQuery } from "@tanstack/react-query";
import { useRef } from "react";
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
  const forceRefreshRef = useRef(false);

  const query = useQuery({
    queryKey: ["supportDashboard"],
    queryFn: async () => {
      const bypass = forceRefreshRef.current;
      forceRefreshRef.current = false;
      const res = await apiClient.get(
        bypass
          ? "/users/support-dashboard?refresh=1"
          : "/users/support-dashboard",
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
