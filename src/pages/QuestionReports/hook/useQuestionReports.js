import apiClient from "@/lib/apiClient";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";

export function useQuestionReports() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    status: "Pending",
    issueType: "",
    rewardStatus: "",
    search: "",
  });

  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const resetFilters = () => {
    setFilters({ status: "", issueType: "", rewardStatus: "", search: "" });
    setPage(1);
  };

  const statsQuery = useQuery({
    queryKey: ["questionReportStats"],
    queryFn: async () => {
      const res = await apiClient.get("/question-reports/stats");
      return res.data?.stats || {};
    },
    staleTime: 15_000,
  });

  const reportsQuery = useQuery({
    queryKey: ["questionReportsList", page, filters],
    queryFn: async () => {
      const params = { page, limit: 15 };
      if (filters.status) params.status = filters.status;
      if (filters.issueType) params.issueType = filters.issueType;
      if (filters.rewardStatus) params.rewardStatus = filters.rewardStatus;
      if (filters.search.trim()) params.search = filters.search.trim();
      const res = await apiClient.get("/question-reports", { params });
      return res.data;
    },
    staleTime: 15_000,
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({
      id,
      status,
      adminNote,
      isDuplicate,
      duplicateOfReportId,
    }) => {
      const res = await apiClient.patch(`/question-reports/${id}/status`, {
        status,
        adminNote,
        isDuplicate,
        duplicateOfReportId,
      });
      return res.data;
    },
    onSuccess: (data) => {
      toast.success(data?.message || "রিপোর্ট স্ট্যাটাস আপডেট হয়েছে।");
      queryClient.invalidateQueries({ queryKey: ["questionReportStats"] });
      queryClient.invalidateQueries({ queryKey: ["questionReportsList"] });
      queryClient.invalidateQueries({ queryKey: ["adminRewardsSummary"] });
      queryClient.invalidateQueries({ queryKey: ["adminRewardsLedger"] });
      queryClient.invalidateQueries({ queryKey: ["myRewardsSummary"] });
      queryClient.invalidateQueries({ queryKey: ["myPendingReportIds"] });
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.error ||
          "রিপোর্ট স্ট্যাটাস আপডেট করতে ব্যর্থ হয়েছে।",
      );
    },
  });

  return {
    stats: statsQuery.data || {
      total: 0,
      pending: 0,
      reviewed: 0,
      resolved: 0,
      rejected: 0,
      awarded: 0,
      duplicate: 0,
      capRejected: 0,
    },
    reports: reportsQuery.data?.reports || [],
    pagination: reportsQuery.data?.pagination || {
      page: 1,
      pages: 1,
      total: 0,
      limit: 15,
    },
    rewardSettings: reportsQuery.data?.rewardSettings || null,
    isLoading: reportsQuery.isLoading,
    isError: reportsQuery.isError,
    refetch: reportsQuery.refetch,
    page,
    setPage,
    filters,
    updateFilter,
    resetFilters,
    updateStatusMutation,
  };
}
