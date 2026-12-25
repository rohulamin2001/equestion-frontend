import apiClient from "@/lib/apiClient";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

export function useMyRewardsSummary(enabled = true) {
  return useQuery({
    queryKey: ["myRewardsSummary"],
    queryFn: async () => {
      const res = await apiClient.get("/rewards/me");
      return res.data;
    },
    enabled,
    staleTime: 30_000,
  });
}

export function useMyRewards() {
  const [page, setPage] = useState(1);
  const [direction, setDirection] = useState("all");

  const summaryQuery = useMyRewardsSummary(true);

  const historyQuery = useQuery({
    queryKey: ["myRewardsHistory", page, direction],
    queryFn: async () => {
      const params = { page, limit: 15 };
      if (direction !== "all") params.direction = direction;
      const res = await apiClient.get("/rewards/me/history", { params });
      return res.data;
    },
    staleTime: 20_000,
  });

  const handleDirectionChange = (next) => {
    setDirection(next);
    setPage(1);
  };

  return {
    summary: summaryQuery.data || null,
    isLoadingSummary: summaryQuery.isLoading,
    isErrorSummary: summaryQuery.isError,
    refetchSummary: summaryQuery.refetch,
    entries: historyQuery.data?.entries || [],
    pagination: historyQuery.data?.pagination || {
      page: 1,
      pages: 1,
      total: 0,
      limit: 15,
    },
    isLoadingHistory: historyQuery.isLoading,
    isErrorHistory: historyQuery.isError,
    refetchHistory: historyQuery.refetch,
    page,
    setPage,
    direction,
    handleDirectionChange,
  };
}
