import apiClient from "@/lib/apiClient";
import { useQuery } from "@tanstack/react-query";
import { useRef } from "react";
import {
  formatShortBanglaDate,
  toBanglaDigits,
} from "./useSubscriberDashboard";

export { formatShortBanglaDate, toBanglaDigits };

/**
 * Fetches aggregated editorial queue, syllabus gap, creator workload, and metadata
 * telemetry for the Content Manager Dashboard (`/dashboard`).
 */
export function useContentManagerDashboard({ enabled = true } = {}) {
  const forceRefreshRef = useRef(false);

  const query = useQuery({
    queryKey: ["contentManagerDashboard"],
    queryFn: async () => {
      const bypass = forceRefreshRef.current;
      forceRefreshRef.current = false;
      const res = await apiClient.get(
        bypass
          ? "/users/content-manager-dashboard?refresh=1"
          : "/users/content-manager-dashboard",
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
