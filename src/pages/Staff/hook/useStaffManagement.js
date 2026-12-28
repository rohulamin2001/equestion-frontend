import { useUserContext } from "@/context/UserContext";
import apiClient from "@/lib/apiClient";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";

export function useStaffManagement() {
  const { userProfile } = useUserContext();
  const queryClient = useQueryClient();

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [staffToDelete, setStaffToDelete] = useState(null);
  const [activeDropdownMemberId, setActiveDropdownMemberId] = useState(null);
  const [pendingRoleChange, setPendingRoleChange] = useState(null);
  const [isPermissionsGuideOpen, setIsPermissionsGuideOpen] = useState(false);
  const [guideRoleKey, setGuideRoleKey] = useState("Content Manager");

  // Form fields
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Question Creator");
  const [showPassword, setShowPassword] = useState(false);
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);

  // Filter & Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [userToReset2FA, setUserToReset2FA] = useState(null);
  const [staffToSuspend, setStaffToSuspend] = useState(null);

  // Fetch staff members query
  const {
    data: staffList = [],
    isLoading: loading,
    error: fetchError,
    refetch: fetchStaff,
  } = useQuery({
    queryKey: ["staffList", searchQuery, roleFilter, statusFilter],
    queryFn: async () => {
      const params = {};
      if (searchQuery.trim()) {
        params.search = searchQuery.trim();
      }
      if (roleFilter && roleFilter !== "all") {
        params.role = roleFilter;
      }
      if (statusFilter && statusFilter !== "all") {
        params.status = statusFilter;
      }
      const response = await apiClient.get("/users/staff", { params });
      return response.data.staff;
    },
  });

  const error = fetchError
    ? fetchError.response?.data?.error ||
      fetchError.message ||
      "স্টাফ তালিকা লোড করতে ব্যর্থ হয়েছে"
    : null;

  // Handle staff registration mutation
  const addStaffMutation = useMutation({
    mutationFn: async (newStaff) => {
      const response = await apiClient.post("/users/staff", newStaff);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staffList"] });
      toast.success("নতুন স্টাফ সফলভাবে যুক্ত করা হয়েছে!");
      // Reset form
      setFirstName("");
      setLastName("");
      setPhoneNumber("");
      setPassword("");
      setRole("Question Creator");

      // Auto close modal after delay
      setIsModalOpen(false);
    },
    onError: (err) => {
      console.error(err);
      toast.error(
        err.response?.data?.error ||
          err.message ||
          "স্টাফ যুক্ত করতে ব্যর্থ হয়েছে",
      );
    },
  });

  const formLoading = addStaffMutation.isPending;

  const handleAddStaff = async (e) => {
    e.preventDefault();

    if (!phoneNumber || !/^(\+88)?01[3-9]\d{8}$/.test(phoneNumber.trim())) {
      toast.error("সঠিক বাংলাদেশি ফোন নম্বর দিন (যেমন: 017XXXXXXXX)।");
      return;
    }

    if (!password || password.length < 6) {
      toast.error("পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।");
      return;
    }

    addStaffMutation.mutate({
      firstName,
      lastName,
      phoneNumber: phoneNumber.trim(),
      password,
      role,
    });
  };

  // Handle role modification mutation
  const updateRoleMutation = useMutation({
    mutationFn: async ({ userId, newRole }) => {
      const response = await apiClient.put(`/users/staff/${userId}/role`, {
        role: newRole,
      });
      return { userId, newRole, data: response.data };
    },
    onSuccess: ({ userId, newRole }) => {
      queryClient.setQueryData(["staffList"], (oldList) => {
        if (!oldList) return [];
        return oldList.map((member) =>
          member._id === userId ? { ...member, role: newRole } : member,
        );
      });
      toast.success("স্টাফ মেম্বারের রোল সফলভাবে পরিবর্তন করা হয়েছে!");
      setPendingRoleChange(null);
    },
    onError: (err) => {
      toast.error(
        err.response?.data?.error ||
          err.message ||
          "রোল আপডেট করতে ব্যর্থ হয়েছে",
      );
    },
  });

  const initiateRoleChange = (member, newRole) => {
    if (member.role === newRole) {
      setActiveDropdownMemberId(null);
      return;
    }
    setActiveDropdownMemberId(null);
    setPendingRoleChange({
      userId: member._id,
      memberName: member.fullName || member.phoneNumber,
      oldRole: member.role,
      newRole,
    });
  };

  const confirmRoleChange = () => {
    if (!pendingRoleChange) return;
    updateRoleMutation.mutate({
      userId: pendingRoleChange.userId,
      newRole: pendingRoleChange.newRole,
    });
  };

  const cancelRoleChange = () => {
    if (updateRoleMutation.isPending) return;
    setPendingRoleChange(null);
  };

  const openPermissionsGuide = (roleKey) => {
    if (roleKey) {
      setGuideRoleKey(roleKey);
    }
    setIsPermissionsGuideOpen(true);
  };

  const handleRoleChange = async (userId, newRole) => {
    updateRoleMutation.mutate({ userId, newRole });
  };

  // Handle staff deletion mutation
  const deleteStaffMutation = useMutation({
    mutationFn: async (userId) => {
      await apiClient.delete(`/users/staff/${userId}`);
      return { userId };
    },
    onSuccess: ({ userId }) => {
      queryClient.setQueryData(["staffList"], (oldList) => {
        if (!oldList) return [];
        return oldList.filter((member) => member._id !== userId);
      });
      toast.success("স্টাফ মেম্বারকে সফলভাবে তালিকা থেকে মুছে ফেলা হয়েছে!");
    },
    onError: (err) => {
      toast.error(
        err.response?.data?.error || err.message || "স্টাফ মুছতে ব্যর্থ হয়েছে",
      );
    },
  });

  const handleDeleteStaff = async (userId) => {
    setStaffToDelete(userId);
  };

  // Handle 2FA Admin Reset mutation
  const reset2FAMutation = useMutation({
    mutationFn: async (userId) => {
      const response = await apiClient.post(`/auth/2fa/admin-reset/${userId}`);
      return { userId, message: response.data?.message };
    },
    onSuccess: ({ message }) => {
      queryClient.invalidateQueries({ queryKey: ["staffList"] });
      toast.success(
        message || "ব্যবহারকারীর ২-স্টেপ নিরাপত্তা সফলভাবে রিসেট করা হয়েছে!",
      );
      setUserToReset2FA(null);
    },
    onError: (err) => {
      toast.error(
        err.response?.data?.message ||
          err.response?.data?.error ||
          err.message ||
          "২FA রিসেট করতে ব্যর্থ হয়েছে",
      );
    },
  });

  const handleConfirmReset2FA = () => {
    if (userToReset2FA?._id) {
      reset2FAMutation.mutate(userToReset2FA._id);
    }
  };

  // Suspend or unsuspend a staff account (Super Admin only)
  const toggleStaffSuspensionMutation = useMutation({
    mutationFn: async ({ userId, isAccountSuspended, reason = "" }) => {
      const response = await apiClient.put(`/users/staff/${userId}/suspend`, {
        isAccountSuspended,
        reason,
      });
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["staffList"] });
      toast.success(
        data?.message || "স্টাফ অ্যাকাউন্ট স্ট্যাটাস পরিবর্তন করা হয়েছে!",
      );
      setStaffToSuspend(null);
    },
    onError: (err) => {
      toast.error(
        err.response?.data?.error ||
          err.message ||
          "স্টাফ অ্যাকাউন্ট স্ট্যাটাস পরিবর্তন করা যায়নি",
      );
    },
  });

  // Safe Read-Only account preview (Super Admin only)
  const impersonateStaffMutation = useMutation({
    mutationFn: async (userId) => {
      const response = await apiClient.post(`/users/staff/${userId}/impersonate`);
      return response.data;
    },
    onError: (err) => {
      toast.error(
        err.response?.data?.error ||
          err.message ||
          "অ্যাকাউন্ট প্রিভিউ সেশন চালু করা যায়নি",
      );
    },
  });

  return {
    userProfile,
    // Modal states
    isModalOpen,
    setIsModalOpen,
    staffToDelete,
    setStaffToDelete,
    activeDropdownMemberId,
    setActiveDropdownMemberId,
    userToReset2FA,
    setUserToReset2FA,
    staffToSuspend,
    setStaffToSuspend,
    pendingRoleChange,
    isPermissionsGuideOpen,
    setIsPermissionsGuideOpen,
    guideRoleKey,
    // Search & Filter
    searchQuery,
    setSearchQuery,
    roleFilter,
    setRoleFilter,
    statusFilter,
    setStatusFilter,
    // Form fields
    firstName,
    setFirstName,
    lastName,
    setLastName,
    phoneNumber,
    setPhoneNumber,
    password,
    setPassword,
    role,
    setRole,
    showPassword,
    setShowPassword,
    isRoleDropdownOpen,
    setIsRoleDropdownOpen,
    // Queries / mutations data
    staffList,
    loading,
    error,
    fetchStaff,
    formLoading,
    deleteStaffPending: deleteStaffMutation.isPending,
    deleteStaffVariables: deleteStaffMutation.variables,
    reset2FAPending: reset2FAMutation.isPending,
    suspendStaffPending: toggleStaffSuspensionMutation.isPending,
    updateRolePending: updateRoleMutation.isPending,
    impersonatePending: impersonateStaffMutation.isPending,
    impersonatingUserId: impersonateStaffMutation.variables,
    // Handlers
    handleAddStaff,
    handleRoleChange,
    initiateRoleChange,
    confirmRoleChange,
    cancelRoleChange,
    openPermissionsGuide,
    handleDeleteStaff,
    handleConfirmReset2FA,
    deleteStaffMutation,
    impersonateStaffMutation,
    toggleStaffSuspensionMutation,
  };
}
