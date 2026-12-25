import apiClient from "@/lib/apiClient";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";

const VALID_TABS = ["summary", "ledger", "settings"];

export function useAdminRewards() {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get("tab");
  const initialTab = VALID_TABS.includes(tabParam) ? tabParam : "summary";
  const userIdParam = searchParams.get("userId") || "";

  const [activeTab, setActiveTabState] = useState(initialTab);
  const [ledgerPage, setLedgerPage] = useState(1);
  const [ledgerFilters, setLedgerFilters] = useState({
    userId: userIdParam,
    direction: "all",
    eventType: "",
    search: "",
    startDate: "",
    endDate: "",
  });

  const setActiveTab = (tab) => {
    setActiveTabState(tab);
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (tab === "summary") next.delete("tab");
        else next.set("tab", tab);
        return next;
      },
      { replace: true },
    );
  };

  const updateLedgerFilter = (key, value) => {
    setLedgerFilters((prev) => ({ ...prev, [key]: value }));
    setLedgerPage(1);
    if (key === "userId") {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (value) next.set("userId", value);
          else next.delete("userId");
          return next;
        },
        { replace: true },
      );
    }
  };

  const resetLedgerFilters = () => {
    setLedgerFilters({
      userId: "",
      direction: "all",
      eventType: "",
      search: "",
      startDate: "",
      endDate: "",
    });
    setLedgerPage(1);
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.delete("userId");
        return next;
      },
      { replace: true },
    );
  };

  const summaryQuery = useQuery({
    queryKey: ["adminRewardsSummary"],
    queryFn: async () => {
      const res = await apiClient.get("/rewards/admin/summary");
      return res.data;
    },
    staleTime: 20_000,
  });

  const ledgerQuery = useQuery({
    queryKey: ["adminRewardsLedger", ledgerPage, ledgerFilters],
    queryFn: async () => {
      const params = { page: ledgerPage, limit: 20 };
      if (ledgerFilters.userId) params.userId = ledgerFilters.userId;
      if (ledgerFilters.direction !== "all") {
        params.direction = ledgerFilters.direction;
      }
      if (ledgerFilters.eventType) params.eventType = ledgerFilters.eventType;
      if (ledgerFilters.search.trim()) {
        params.search = ledgerFilters.search.trim();
      }
      if (ledgerFilters.startDate) params.startDate = ledgerFilters.startDate;
      if (ledgerFilters.endDate) params.endDate = ledgerFilters.endDate;
      const res = await apiClient.get("/rewards/admin/ledger", { params });
      return res.data;
    },
    enabled: activeTab === "ledger",
    staleTime: 15_000,
  });

  const settingsQuery = useQuery({
    queryKey: ["adminRewardsSettings"],
    queryFn: async () => {
      const res = await apiClient.get("/rewards/settings");
      return res.data?.settings || null;
    },
    enabled: activeTab === "settings",
    staleTime: 20_000,
  });

  const auditLogsQuery = useQuery({
    queryKey: ["adminRewardsAuditLogs"],
    queryFn: async () => {
      const res = await apiClient.get("/rewards/admin/audit-logs", {
        params: { page: 1, limit: 15 },
      });
      return res.data?.logs || [];
    },
    enabled: activeTab === "settings",
    staleTime: 15_000,
  });

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ["adminRewardsSummary"] });
    queryClient.invalidateQueries({ queryKey: ["adminRewardsLedger"] });
    queryClient.invalidateQueries({ queryKey: ["adminRewardsSettings"] });
    queryClient.invalidateQueries({ queryKey: ["adminRewardsAuditLogs"] });
    queryClient.invalidateQueries({ queryKey: ["myRewardsSummary"] });
    queryClient.invalidateQueries({ queryKey: ["myRewardsHistory"] });
  };

  const adjustMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await apiClient.post("/rewards/admin/adjust", payload);
      return res.data;
    },
    onSuccess: (data) => {
      toast.success(data?.message || "পয়েন্ট সফলভাবে সমন্বয় হয়েছে।");
      invalidateAll();
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.error || "পয়েন্ট সমন্বয় করতে ব্যর্থ হয়েছে।",
      );
    },
  });

  const reverseMutation = useMutation({
    mutationFn: async ({ ledgerEntryId, reason }) => {
      const res = await apiClient.post(
        `/rewards/admin/ledger/${ledgerEntryId}/reverse`,
        { reason },
      );
      return res.data;
    },
    onSuccess: (data) => {
      toast.success(data?.message || "এন্ট্রি সফলভাবে রিভার্স হয়েছে।");
      invalidateAll();
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.error || "এন্ট্রি রিভার্স করতে ব্যর্থ হয়েছে।",
      );
    },
  });

  const updateSettingsMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await apiClient.put("/rewards/settings", payload);
      return res.data;
    },
    onSuccess: (data) => {
      toast.success(data?.message || "রিওয়ার্ড সেটিংস সংরক্ষণ হয়েছে।");
      invalidateAll();
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.error || "সেটিংস সংরক্ষণ করতে ব্যর্থ হয়েছে।",
      );
    },
  });

  const reconcileMutation = useMutation({
    mutationFn: async () => {
      const res = await apiClient.post("/rewards/admin/reconcile", {
        limit: 200,
      });
      return res.data;
    },
    onSuccess: (data) => {
      if (data?.mismatchCount === 0) {
        toast.success(
          `${Number(data.checkedCount || 0).toLocaleString("bn-BD")} জন ইউজারের হিসাব সম্পূর্ণ মিলে গেছে।`,
        );
      } else {
        toast.warning(
          `${Number(data.mismatchCount || 0).toLocaleString("bn-BD")} জন ইউজারের হিসাবে অমিল পাওয়া গেছে।`,
        );
      }
      invalidateAll();
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.error || "রিকনসাইল যাচাই করতে ব্যর্থ হয়েছে।",
      );
    },
  });

  return {
    activeTab,
    setActiveTab,
    summaryData: summaryQuery.data || null,
    isLoadingSummary: summaryQuery.isLoading,
    isErrorSummary: summaryQuery.isError,
    refetchSummary: summaryQuery.refetch,
    ledgerEntries: ledgerQuery.data?.entries || [],
    ledgerPagination: ledgerQuery.data?.pagination || {
      page: 1,
      pages: 1,
      total: 0,
      limit: 20,
    },
    isLoadingLedger: ledgerQuery.isLoading,
    isErrorLedger: ledgerQuery.isError,
    refetchLedger: ledgerQuery.refetch,
    ledgerPage,
    setLedgerPage,
    ledgerFilters,
    updateLedgerFilter,
    resetLedgerFilters,
    settings: settingsQuery.data || null,
    isLoadingSettings: settingsQuery.isLoading,
    auditLogs: auditLogsQuery.data || [],
    adjustMutation,
    reverseMutation,
    updateSettingsMutation,
    reconcileMutation,
  };
}
