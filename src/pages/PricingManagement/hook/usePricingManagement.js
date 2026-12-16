import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import apiClient from "../../../lib/apiClient";

export const usePricingManagement = () => {
  const queryClient = useQueryClient();

  const [subscribersPage, setSubscribersPage] = useState(1);
  const [subscribersSearch, setSubscribersSearch] = useState("");

  // Fetch packages
  const packagesQuery = useQuery({
    queryKey: ["packages"],
    queryFn: async () => {
      const res = await apiClient.get("/subscriptions/packages?all=true");
      return {
        packages: res.data.packages || [],
        coupons: res.data.coupons || [],
        activeVersions: res.data.activeVersions || [],
      };
    },
  });

  // Fetch admin discounts/coupons
  const discountsQuery = useQuery({
    queryKey: ["adminDiscounts"],
    queryFn: async () => {
      const res = await apiClient.get("/subscriptions/admin/discounts");
      return res.data.discounts || [];
    },
  });

  // Update Package (Title, Subtitle, Price, or Status)
  const updatePackageMutation = useMutation({
    mutationFn: async ({ id, title, subtitle, basePrice, isActive }) => {
      const payload = {};
      if (title !== undefined) payload.title = title;
      if (subtitle !== undefined) payload.subtitle = subtitle;
      if (basePrice !== undefined) payload.basePrice = basePrice;
      if (isActive !== undefined) payload.isActive = isActive;
      const res = await apiClient.put(
        `/subscriptions/admin/packages/${id}`,
        payload,
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["packages"] });
      queryClient.invalidateQueries({ queryKey: ["publicPackages"] });
    },
  });

  // Save (Create or Update) Discount
  const saveDiscountMutation = useMutation({
    mutationFn: async ({ id, payload }) => {
      if (id) {
        const res = await apiClient.put(
          `/subscriptions/admin/discounts/${id}`,
          payload,
        );
        return res.data;
      } else {
        const res = await apiClient.post(
          "/subscriptions/admin/discounts",
          payload,
        );
        return res.data;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminDiscounts"] });
      queryClient.invalidateQueries({ queryKey: ["packages"] });
    },
  });

  // Delete Discount
  const deleteDiscountMutation = useMutation({
    mutationFn: async (id) => {
      const res = await apiClient.delete(
        `/subscriptions/admin/discounts/${id}`,
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminDiscounts"] });
      queryClient.invalidateQueries({ queryKey: ["packages"] });
    },
  });

  // Fetch subscribers (for admin) - paginated and searchable
  const subscribersQuery = useQuery({
    queryKey: ["subscribers", subscribersPage, subscribersSearch],
    queryFn: async () => {
      const res = await apiClient.get("/subscriptions/subscribers", {
        params: {
          page: subscribersPage,
          limit: 10,
          search: subscribersSearch,
        },
      });
      return {
        subscribers: res.data.subscribers || [],
        total: res.data.total || 0,
        pages: res.data.pages || 1,
        currentPage: res.data.currentPage || 1,
      };
    },
  });

  // Toggle subscription suspension (for admin)
  const toggleSuspensionMutation = useMutation({
    mutationFn: async ({ userId, subscriptionId, isSuspended }) => {
      const res = await apiClient.put(
        `/subscriptions/subscribers/${userId}/suspend`,
        { subscriptionId, isSuspended },
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subscribers"] });
    },
  });

  // Remove subscription (for super admin)
  const removeSubscriptionMutation = useMutation({
    mutationFn: async ({ userId, subscriptionId }) => {
      const res = await apiClient.delete(
        `/subscriptions/subscribers/${userId}/remove/${subscriptionId}`,
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subscribers"] });
    },
  });

  return {
    packages:
      packagesQuery.data?.packages ||
      (Array.isArray(packagesQuery.data) ? packagesQuery.data : []),
    activeVersions: packagesQuery.data?.activeVersions || [],
    loadingPackages: packagesQuery.isLoading,
    refetchPackages: packagesQuery.refetch,

    discounts: discountsQuery.data || [],
    loadingDiscounts: discountsQuery.isLoading,
    refetchDiscounts: discountsQuery.refetch,

    subscribers: subscribersQuery.data?.subscribers || [],
    subscribersTotal: subscribersQuery.data?.total || 0,
    subscribersPages: subscribersQuery.data?.pages || 1,
    subscribersCurrentPage: subscribersQuery.data?.currentPage || 1,
    loadingSubscribers: subscribersQuery.isLoading,
    refetchSubscribers: subscribersQuery.refetch,

    subscribersPage,
    setSubscribersPage,
    subscribersSearch,
    setSubscribersSearch,

    updatePackage: updatePackageMutation,
    saveDiscount: saveDiscountMutation,
    deleteDiscount: deleteDiscountMutation,
    toggleSuspension: toggleSuspensionMutation,
    removeSubscription: removeSubscriptionMutation,
  };
};
