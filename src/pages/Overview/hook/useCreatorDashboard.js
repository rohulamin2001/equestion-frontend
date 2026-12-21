import apiClient from "@/lib/apiClient";
import { useQuery } from "@tanstack/react-query";
import { useRef } from "react";
import {
  formatShortBanglaDate,
  toBanglaDigits,
} from "./useSubscriberDashboard";

export { formatShortBanglaDate, toBanglaDigits };

/**
 * Fetches aggregated production & review telemetry for the Question Creator Dashboard (`/dashboard`).
 */
export function useCreatorDashboard({ enabled = true } = {}) {
  const forceRefreshRef = useRef(false);

  const query = useQuery({
    queryKey: ["creatorDashboard"],
    queryFn: async () => {
      const bypass = forceRefreshRef.current;
      forceRefreshRef.current = false;
      const res = await apiClient.get(
        bypass
          ? "/users/creator-dashboard?refresh=1"
          : "/users/creator-dashboard",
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
