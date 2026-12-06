import apiClient from "@/lib/apiClient";
import { useQuery } from "@tanstack/react-query";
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
  const query = useQuery({
    queryKey: ["contentManagerDashboard"],
    queryFn: async () => {
      const res = await apiClient.get("/users/content-manager-dashboard");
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
