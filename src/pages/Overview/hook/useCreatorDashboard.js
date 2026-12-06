import apiClient from "@/lib/apiClient";
import { useQuery } from "@tanstack/react-query";
import {
  formatShortBanglaDate,
  toBanglaDigits,
} from "./useSubscriberDashboard";

export { formatShortBanglaDate, toBanglaDigits };

/**
 * Fetches aggregated production & review telemetry for the Question Creator Dashboard (`/dashboard`).
 */
export function useCreatorDashboard({ enabled = true } = {}) {
  const query = useQuery({
    queryKey: ["creatorDashboard"],
    queryFn: async () => {
      const res = await apiClient.get("/users/creator-dashboard");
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
