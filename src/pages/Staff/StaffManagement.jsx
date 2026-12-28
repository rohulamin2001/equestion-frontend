import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Button,
  ModalCancelButton,
  ModalSubmitButton,
} from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import {
  RippleButton,
  RippleButtonRipples,
} from "@/components/ui/ripple-button";
import {
  AlertCircle,
  Ban,
  BarChart3,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  Laptop,
  Loader2,
  Lock,
  MoreVertical,
  RotateCcw,
  Search,
  Shield,
  ShieldCheck,
  ShieldOff,
  Trash2,
  UserCheck,
  UserPlus,
} from "lucide-react";
import apiClient from "@/lib/apiClient";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useUserContext } from "@/context/UserContext";
import { useNavigate } from "react-router-dom";
import { formatRelativeTime } from "../Subscribers/constants/subscriberConstants";
import CreatorQuestionHistoryModal from "./components/CreatorQuestionHistoryModal";
import RoleChangeConfirmDialog from "./components/RoleChangeConfirmDialog";
import RolePermissionsModal from "./components/RolePermissionsModal";
import StaffSuspendModal from "./components/StaffSuspendModal";
import { useStaffManagement } from "./hook/useStaffManagement";

const ROLE_COLORS = {
  "Super Admin": "bg-red-50 text-red-700 border-red-200",
  Admin: "bg-orange-50 text-orange-700 border-orange-200",
  "Content Manager": "bg-blue-50 text-blue-700 border-blue-200",
  "Question Creator": "bg-emerald-50 text-emerald-700 border-emerald-200",
  "Support Team": "bg-purple-50 text-purple-700 border-purple-200",
  Subscriber: "bg-slate-50 text-slate-700 border-slate-200",
};

const BENGALI_ROLES = {
  "Super Admin": "সুপার এডমিন",
  Admin: "এডমিন",
  "Content Manager": "কন্টেন্ট ম্যানেজার",
  "Question Creator": "প্রশ্ন ক্রিয়েটর",
  "Support Team": "সাপোর্ট টিম",
  Subscriber: "সাবস্ক্রাইবার",
};

const STAFF_ROLE_KEYS = [
  "Admin",
  "Content Manager",
  "Question Creator",
  "Support Team",
];

export default function StaffManagement() {
  const { startImpersonation } = useUserContext();
  const navigate = useNavigate();
  const [reportMember, setReportMember] = useState(null);

  const { data: staffStatsData } = useQuery({
    queryKey: ["staffQuestionStats"],
    queryFn: async () => {
      const res = await apiClient.get("/users/staff/question-stats");
      return res.data?.stats || {};
    },
    staleTime: 30_000,
  });
  const staffStatsMap = staffStatsData || {};

  const {
    userProfile,
    isModalOpen,
    setIsModalOpen,
    staffToDelete,
    setStaffToDelete,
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
    staffList,
    loading,
    error,
    fetchStaff,
    formLoading,
    deleteStaffPending,
    deleteStaffVariables,
    handleAddStaff,
    initiateRoleChange,
    confirmRoleChange,
    cancelRoleChange,
    openPermissionsGuide,
    pendingRoleChange,
    isPermissionsGuideOpen,
    setIsPermissionsGuideOpen,
    guideRoleKey,
    updateRolePending,
    handleDeleteStaff,
    deleteStaffMutation,
    userToReset2FA,
    setUserToReset2FA,
    staffToSuspend,
    setStaffToSuspend,
    searchQuery,
    setSearchQuery,
    roleFilter,
    setRoleFilter,
    statusFilter,
    setStatusFilter,
    reset2FAPending,
    suspendStaffPending,
    handleConfirmReset2FA,
    impersonateStaffMutation,
    impersonatePending,
    impersonatingUserId,
    toggleStaffSuspensionMutation,
  } = useStaffManagement();

  const handlePreviewAccount = async (member) => {
    try {
      const res = await impersonateStaffMutation.mutateAsync(member._id);
      if (res?.accessToken) {
        await startImpersonation(res.accessToken, "/dashboard/staff");
        navigate("/dashboard", { replace: true });
      }
    } catch {
      // Error toast is handled by impersonateStaffMutation.onError
    }
  };

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div>
          <h1 className="text-2xl font-semibold text-slate-800 tracking-tight font-sans">
            স্টাফ ব্যবস্থাপনা
          </h1>
          <p className="text-slate-500 text-sm mt-1 font-bengali">
            প্যানেলের এডমিন ও স্টাফ মেম্বারদের সরাসরি এখানে যুক্ত, পরিচালনা ও
            ২-স্টেপ সিকিউরিটি রিসেট করুন।
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={() => openPermissionsGuide()}
            className="flex items-center gap-2 px-4 py-6 rounded-xl border-slate-200 text-slate-700 hover:text-primary hover:border-primary/40 hover:bg-primary/5 transition font-normal font-bengali shadow-xs cursor-pointer"
          >
            <ShieldCheck className="size-[18px] text-primary" />
            রোল ও পারমিশন গাইড
          </Button>

          <RippleButton
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-5 py-6 rounded-xl bg-primary text-white hover:bg-primary/95 transition font-normal font-bengali"
          >
            <UserPlus className="size-[18px]" />
            নতুন স্টাফ যোগ করুন
            <RippleButtonRipples color="rgba(255, 255, 255, 0.3)" />
          </RippleButton>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
          <input
            type="text"
            placeholder="ফোন নম্বর, নাম বা প্রতিষ্ঠান দিয়ে সার্চ করুন..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-sans focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
          />
        </div>
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {[
              { id: "all", label: "সকল" },
              { id: "Admin", label: "এডমিন" },
              { id: "Content Manager", label: "কন্টেন্ট ম্যানেজার" },
              { id: "Question Creator", label: "প্রশ্ন ক্রিয়েটর" },
              { id: "Support Team", label: "সাপোর্ট টিম" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setRoleFilter(item.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-normal font-bengali transition cursor-pointer whitespace-nowrap ${
                  roleFilter === item.id
                    ? "bg-primary text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <NativeSelect
            aria-label="অ্যাকাউন্ট অবস্থা ফিল্টার"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            wrapperClassName="w-auto min-w-[125px] shrink-0"
            className="h-9 rounded-lg text-xs sm:text-sm font-bengali"
          >
            <option value="all">সব অবস্থা</option>
            <option value="active">সক্রিয়</option>
            <option value="suspended">স্থগিত</option>
          </NativeSelect>
        </div>
      </div>

      {/* Main Content */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center p-16 space-y-3">
            <Loader2 className="size-8 text-primary animate-spin" />
            <p className="text-slate-500 text-sm">
              স্টাফ মেম্বারদের তালিকা লোড হচ্ছে...
            </p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center p-16 text-center max-w-md mx-auto">
            <AlertCircle className="size-10 text-red-500 mb-3" />
            <p className="text-slate-800 font-medium mb-1">
              তালিকা লোড করা যায়নি
            </p>
            <p className="text-slate-500 text-sm mb-4">{error}</p>
            <Button onClick={fetchStaff} variant="outline">
              আবার চেষ্টা করুন
            </Button>
          </div>
        ) : staffList.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-16 text-center max-w-md mx-auto">
            <UserCheck className="size-12 text-slate-400 mb-3" />
            <p className="text-slate-800 font-medium mb-1">
              কোনো স্টাফ পাওয়া যায়নি
            </p>
            <p className="text-slate-500 text-sm">
              আপনার সিস্টেমে এখন পর্যন্ত কোনো অতিরিক্ত স্টাফ মেম্বার যোগ করা
              হয়নি।
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100">
                  <th className="px-6 py-4 text-xs font-medium text-slate-500 uppercase tracking-wider font-sans">
                    নাম ও প্রোফাইল
                  </th>
                  <th className="px-6 py-4 text-xs font-medium text-slate-500 uppercase tracking-wider font-sans">
                    মোবাইল নাম্বার
                  </th>
                  <th className="px-6 py-4 text-xs font-medium text-slate-500 uppercase tracking-wider font-sans">
                    রোল (পদবি)
                  </th>
                  <th className="px-6 py-4 text-xs font-medium text-slate-500 uppercase tracking-wider font-sans">
                    প্রশ্ন সংখ্যা
                  </th>
                  <th className="px-6 py-4 text-xs font-medium text-slate-500 uppercase tracking-wider font-sans">
                    ২FA সিকিউরিটি
                  </th>
                  <th className="px-6 py-4 text-xs font-medium text-slate-500 uppercase tracking-wider font-sans">
                    অ্যাক্টিভিটি ও ডিভাইস
                  </th>
                  <th className="px-6 py-4 text-xs font-medium text-slate-500 uppercase tracking-wider font-sans text-right">
                    অ্যাকশন
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {staffList.map((member) => {
                  const initials = member.fullName
                    ? member.fullName
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .toUpperCase()
                    : "US";

                  const isSelf = member._id === userProfile?._id;
                  const isSuspended = Boolean(member.isAccountSuspended);
                  // Restrict updating roles to Super Admin only, and cannot modify oneself
                  const canModifyRole =
                    userProfile?.role === "Super Admin" && !isSelf;
                  // Only Super Admin can preview non-Super-Admin accounts (never self or another Super Admin)
                  const canPreview =
                    userProfile?.role === "Super Admin" &&
                    !isSelf &&
                    member.role !== "Super Admin";
                  // Only Super Admin can suspend/unsuspend non-Super-Admin staff accounts (never self)
                  const canSuspend =
                    userProfile?.role === "Super Admin" &&
                    !isSelf &&
                    member.role !== "Super Admin";
                  const canDelete =
                    !isSelf && userProfile?.role === "Super Admin";
                  const suspendedTooltip = member.accountSuspendedReason
                    ? `কারণ: ${member.accountSuspendedReason}`
                    : "এই অ্যাকাউন্টটি স্থগিত করা রয়েছে";
                  const qStats = staffStatsMap[member._id] || {
                    total: 0,
                    approved: 0,
                    pending: 0,
                    rejected: 0,
                    last7: 0,
                    last30: 0,
                  };
                  const showStats =
                    member.role === "Question Creator" || qStats.total > 0;
                  const sessions = Array.isArray(member.deviceSessions)
                    ? member.deviceSessions
                    : [];
                  const activeDevicesCount =
                    member.activeDevicesCount ?? sessions.length;
                  const lastSessionAt = member.lastSessionActiveAt || null;
                  const fallbackUpdatedAt =
                    member.updatedAt || member.createdAt || null;
                  const latestSession = sessions.reduce((latest, curr) => {
                    const currTime = new Date(
                      curr?.lastActiveAt || curr?.createdAt || 0,
                    ).getTime();
                    const latestTime = latest
                      ? new Date(
                          latest?.lastActiveAt || latest?.createdAt || 0,
                        ).getTime()
                      : -1;
                    return currTime > latestTime ? curr : latest;
                  }, null);
                  const deviceLabel =
                    latestSession &&
                    (latestSession.os || latestSession.browser)
                      ? [latestSession.os, latestSession.browser]
                          .filter((v) => v && v !== "Unknown")
                          .join(" • ")
                      : "";
                  const activityTooltip = lastSessionAt
                    ? `সর্বশেষ সক্রিয়: ${new Date(lastSessionAt).toLocaleString(
                        "bn-BD",
                        {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "numeric",
                          minute: "2-digit",
                        },
                      )}`
                    : fallbackUpdatedAt
                      ? `সক্রিয় সেশন নেই • সর্বশেষ আপডেট: ${new Date(
                          fallbackUpdatedAt,
                        ).toLocaleString("bn-BD", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "numeric",
                          minute: "2-digit",
                        })}`
                      : "সক্রিয় সেশন নেই";

                  return (
                    <tr
                      key={member._id}
                      className={`transition ${
                        isSuspended
                          ? "bg-rose-50/25 hover:bg-rose-50/40"
                          : "hover:bg-slate-50/50"
                      }`}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10 border border-slate-100">
                            <AvatarImage
                              src={member.imageUrl}
                              alt={member.fullName}
                            />
                            <AvatarFallback className="bg-slate-100 text-slate-700 font-medium text-sm">
                              {initials}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <span className="block font-medium text-slate-800 text-[15px]">
                              {member.fullName}
                            </span>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              {isSelf && (
                                <span className="inline-block bg-slate-100 text-slate-600 text-[10px] px-1.5 py-0.5 rounded font-normal">
                                  আপনি নিজে
                                </span>
                              )}
                              {isSuspended && (
                                <span
                                  title={suspendedTooltip}
                                  className="inline-flex items-center gap-1 bg-rose-50 text-rose-700 border border-rose-200/80 text-[11px] px-1.5 py-0.5 rounded font-normal font-bengali"
                                >
                                  <Ban className="size-2.5" /> স্থগিত
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-slate-600 text-[14px]">
                        {member.phoneNumber}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {canModifyRole ? (
                          <NativeSelect
                            aria-label={`${member.fullName || member.phoneNumber}-এর রোল পরিবর্তন`}
                            value={member.role}
                            disabled={updateRolePending}
                            onChange={(e) =>
                              initiateRoleChange(member, e.target.value)
                            }
                            wrapperClassName="w-auto min-w-[160px]"
                            className="h-9 rounded-lg text-xs sm:text-[13px] font-bengali"
                          >
                            {STAFF_ROLE_KEYS.map((roleKey) => (
                              <option key={roleKey} value={roleKey}>
                                {BENGALI_ROLES[roleKey]}
                              </option>
                            ))}
                          </NativeSelect>
                        ) : (
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-normal border font-bengali ${ROLE_COLORS[member.role] || ROLE_COLORS["Subscriber"]}`}
                          >
                            <Shield className="size-3" />
                            {BENGALI_ROLES[member.role] || member.role}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {showStats ? (
                          <div className="space-y-0.5 font-bengali">
                            <p className="text-sm font-medium text-slate-800 tabular-nums">
                              {qStats.total.toLocaleString("bn-BD")} টি
                            </p>
                            <p className="text-xs text-slate-500 tabular-nums">
                              <span className="text-emerald-700">
                                {qStats.approved.toLocaleString("bn-BD")} অনুমোদিত
                              </span>
                              {qStats.pending > 0 && (
                                <span className="text-amber-700">
                                  {" "}
                                  • {qStats.pending.toLocaleString("bn-BD")}{" "}
                                  পেন্ডিং
                                </span>
                              )}
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {member.twoFactorEnabled ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-normal bg-emerald-50 text-emerald-600 border border-emerald-200/60 font-bengali">
                            <ShieldCheck className="size-3.5" /> ২FA সক্রিয়
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-normal bg-slate-100 text-slate-500 border border-slate-200/60 font-bengali">
                            <ShieldOff className="size-3.5" /> ২FA নিষ্ক্রিয়
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div
                          className="space-y-0.5 font-bengali"
                          title={activityTooltip}
                        >
                          <p
                            className={`text-sm font-normal ${
                              lastSessionAt
                                ? "text-slate-800"
                                : "text-slate-400"
                            }`}
                          >
                            {lastSessionAt
                              ? formatRelativeTime(lastSessionAt)
                              : "সক্রিয় সেশন নেই"}
                          </p>
                          <div className="flex items-center gap-1.5 text-xs text-slate-500">
                            <Laptop className="size-3.5 shrink-0 text-slate-400" />
                            <span>
                              {activeDevicesCount.toLocaleString("bn-BD")} ডিভাইস
                            </span>
                            {deviceLabel && (
                              <>
                                <span>•</span>
                                <span
                                  className="truncate max-w-[140px]"
                                  title={deviceLabel}
                                >
                                  {deviceLabel}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        {(() => {
                          const hasTopActions =
                            showStats || canPreview || member.twoFactorEnabled;
                          const hasDangerActions = canSuspend || canDelete;

                          if (!hasTopActions && !hasDangerActions) {
                            return (
                              <span className="inline-flex items-center justify-end gap-1 text-slate-400 text-xs font-normal font-bengali">
                                <Lock className="size-3.5" /> অ্যাকশন লকড
                              </span>
                            );
                          }

                          return (
                            <div className="inline-flex items-center justify-end">
                              <DropdownMenu modal={false}>
                                <DropdownMenuTrigger asChild>
                                  <button
                                    type="button"
                                    className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-800 cursor-pointer transition"
                                    aria-label="আরও অ্যাকশন"
                                    title="অ্যাকশন মেনু"
                                  >
                                    <MoreVertical className="size-4" />
                                  </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent
                                  align="end"
                                  className="w-52 bg-white border border-slate-200 rounded-xl shadow-lg p-1.5 text-xs sm:text-[13px] font-normal font-bengali z-50"
                                >
                                  {showStats && (
                                    <DropdownMenuItem
                                      onSelect={() => setReportMember(member)}
                                      className="flex items-center gap-2 px-3 py-2 rounded-lg text-slate-700 hover:bg-slate-50 cursor-pointer"
                                    >
                                      <BarChart3 className="size-4 text-slate-600 shrink-0" />
                                      <span>রিপোর্ট</span>
                                    </DropdownMenuItem>
                                  )}

                                  {canPreview && (
                                    <DropdownMenuItem
                                      disabled={
                                        impersonatePending || isSuspended
                                      }
                                      onSelect={() =>
                                        handlePreviewAccount(member)
                                      }
                                      title={
                                        isSuspended
                                          ? "স্থগিত অ্যাকাউন্ট প্রিভিউ করা যাবে না"
                                          : "এই অ্যাকাউন্টটি Read-Only মোডে প্রিভিউ করুন"
                                      }
                                      className="flex items-center gap-2 px-3 py-2 rounded-lg text-purple-700 hover:bg-purple-50 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                                    >
                                      {impersonatePending &&
                                      impersonatingUserId === member._id ? (
                                        <Loader2 className="size-4 animate-spin shrink-0" />
                                      ) : (
                                        <Eye className="size-4 shrink-0" />
                                      )}
                                      <span>প্রিভিউ</span>
                                    </DropdownMenuItem>
                                  )}

                                  {member.twoFactorEnabled && (
                                    <DropdownMenuItem
                                      onSelect={() => setUserToReset2FA(member)}
                                      className="flex items-center gap-2 px-3 py-2 rounded-lg text-amber-700 hover:bg-amber-50 cursor-pointer"
                                    >
                                      <RotateCcw className="size-4 shrink-0" />
                                      <span>২FA রিসেট</span>
                                    </DropdownMenuItem>
                                  )}

                                  {hasTopActions && hasDangerActions && (
                                    <DropdownMenuSeparator className="my-1 bg-slate-100" />
                                  )}

                                  {canSuspend && (
                                    <DropdownMenuItem
                                      onSelect={() => setStaffToSuspend(member)}
                                      className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer ${
                                        isSuspended
                                          ? "text-emerald-700 hover:bg-emerald-50"
                                          : "text-rose-600 hover:bg-rose-50"
                                      }`}
                                    >
                                      {isSuspended ? (
                                        <>
                                          <CheckCircle2 className="size-4 shrink-0" />
                                          <span>সচল করুন</span>
                                        </>
                                      ) : (
                                        <>
                                          <Ban className="size-4 shrink-0" />
                                          <span>স্থগিত করুন</span>
                                        </>
                                      )}
                                    </DropdownMenuItem>
                                  )}

                                  {canDelete && (
                                    <DropdownMenuItem
                                      disabled={deleteStaffPending}
                                      onSelect={() =>
                                        handleDeleteStaff(member._id)
                                      }
                                      className="flex items-center gap-2 px-3 py-2 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                                    >
                                      {deleteStaffPending &&
                                      deleteStaffVariables === member._id ? (
                                        <Loader2 className="size-4 animate-spin shrink-0" />
                                      ) : (
                                        <Trash2 className="size-4 shrink-0" />
                                      )}
                                      <span>মুছে ফেলুন</span>
                                    </DropdownMenuItem>
                                  )}
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          );
                        })()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Staff Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent
          from="top"
          showCloseButton={!formLoading}
          onPointerDownOutside={(e) => {
            if (formLoading) e.preventDefault();
          }}
          onEscapeKeyDown={(e) => {
            if (formLoading) e.preventDefault();
          }}
          className="max-w-lg p-0 border border-slate-200/50 overflow-hidden bg-glass-elevated backdrop-blur-xl shadow-2xl rounded-2xl relative"
        >
          <form
            onSubmit={handleAddStaff}
            className="flex flex-col h-full max-h-[85vh]"
          >
            <DialogHeader className="bg-transparent px-6 pt-6 pb-5 border-b border-slate-200/50 relative flex flex-col space-y-0 mb-0 text-left">
              <div className="flex items-start gap-4 pr-8">
                <div className="p-2 bg-primary/10 border border-primary/20 text-primary rounded-xl shrink-0 mt-0.5 shadow-sm shadow-primary/5">
                  <UserPlus className="size-5" />
                </div>
                <div className="space-y-1">
                  <DialogTitle className="font-semibold text-slate-800 text-[17px] tracking-tight leading-snug">
                    নতুন স্টাফ মেম্বার যোগ করুন
                  </DialogTitle>
                  <DialogDescription className="text-slate-500 text-[13px] font-normal leading-relaxed">
                    নতুন স্টাফ রেজিস্টার করার ফর্ম
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <div className="px-6 py-5 space-y-4 overflow-y-auto flex-1 min-h-0 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                    First Name (নামের প্রথম অংশ)
                  </label>
                  <Input
                    required
                    placeholder="e.g. Rohul"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    disabled={formLoading}
                    className="px-4 py-3 rounded-xl border border-slate-200 bg-white/75 hover:border-indigo-400 hover:bg-white focus-visible:bg-white focus-visible:border-indigo-500 focus-visible:ring-4 focus-visible:ring-indigo-50/50 focus-visible:ring-offset-0 h-11 transition-all shadow-sm text-slate-700 text-xs sm:text-sm font-normal"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Last Name (নামের শেষ অংশ)
                  </label>
                  <Input
                    required
                    placeholder="e.g. Amin"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    disabled={formLoading}
                    className="px-4 py-3 rounded-xl border border-slate-200 bg-white/75 hover:border-indigo-400 hover:bg-white focus-visible:bg-white focus-visible:border-indigo-500 focus-visible:ring-4 focus-visible:ring-indigo-50/50 focus-visible:ring-offset-0 h-11 transition-all shadow-sm text-slate-700 text-xs sm:text-sm font-normal"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Mobile Number (মোবাইল নাম্বার)
                </label>
                <Input
                  required
                  type="tel"
                  placeholder="e.g. 01712345678"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  disabled={formLoading}
                  className="px-4 py-3 rounded-xl border border-slate-200 bg-white/75 hover:border-indigo-400 hover:bg-white focus-visible:bg-white focus-visible:border-indigo-500 focus-visible:ring-4 focus-visible:ring-indigo-50/50 focus-visible:ring-offset-0 h-11 transition-all shadow-sm text-slate-700 text-xs sm:text-sm font-normal"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Password (পাসওয়ার্ড)
                </label>
                <div className="relative">
                  <Input
                    required
                    type={showPassword ? "text" : "password"}
                    placeholder="কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={formLoading}
                    minLength={6}
                    className="pl-4 pr-11 py-3 rounded-xl border border-slate-200 bg-white/75 hover:border-indigo-400 hover:bg-white focus-visible:bg-white focus-visible:border-indigo-500 focus-visible:ring-4 focus-visible:ring-indigo-50/50 focus-visible:ring-offset-0 h-11 transition-all shadow-sm text-slate-700 text-xs sm:text-sm font-normal w-full"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition p-1 rounded-md"
                  >
                    {showPassword ? (
                      <EyeOff className="size-5" />
                    ) : (
                      <Eye className="size-5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="staff-role-select"
                    className="text-xs font-medium text-slate-500 uppercase tracking-wider block"
                  >
                    Staff Role (পদবি নির্বাচন)
                  </label>
                  <button
                    type="button"
                    onClick={() => openPermissionsGuide(role)}
                    className="text-[11px] font-normal text-primary hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Info className="size-3" />
                    পারমিশন বিবরণ
                  </button>
                </div>

                <NativeSelect
                  id="staff-role-select"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  disabled={formLoading}
                  size="lg"
                  leadingIcon={Shield}
                  iconClassName="text-indigo-500"
                  className="text-xs sm:text-sm font-bengali"
                >
                  {STAFF_ROLE_KEYS.map((roleKey) => (
                    <option key={roleKey} value={roleKey}>
                      {BENGALI_ROLES[roleKey]}
                    </option>
                  ))}
                </NativeSelect>
              </div>
            </div>

            <DialogFooter className="bg-transparent px-6 py-3.5 border-t border-slate-200/50 flex flex-col-reverse sm:flex-row justify-end gap-2.5 mt-0">
              <DialogClose asChild>
                <ModalCancelButton disabled={formLoading}>
                  বাতিল করুন
                </ModalCancelButton>
              </DialogClose>
              <ModalSubmitButton type="submit" disabled={formLoading}>
                {formLoading ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    যুক্ত হচ্ছে...
                  </>
                ) : (
                  "যুক্ত করুন"
                )}
              </ModalSubmitButton>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Alert Dialog */}
      <AlertDialog
        open={!!staffToDelete}
        onOpenChange={(open) => {
          if (!open && !deleteStaffPending) {
            setStaffToDelete(null);
          }
        }}
      >
        <AlertDialogPopup>
          <AlertDialogHeader>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 mb-3">
              <Trash2 className="h-6 w-6 text-red-600 animate-bounce" />
            </div>
            <AlertDialogTitle className="text-center font-semibold text-slate-900 text-lg">
              আপনি কি নিশ্চিত?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-center text-slate-500 text-sm mt-2">
              আপনি কি নিশ্চিত যে আপনি এই স্টাফ মেম্বারকে স্থায়ীভাবে মুছে ফেলতে
              চান? এটি আর ফেরত আনা যাবে না।
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              className="w-full sm:w-auto hover:bg-white hover:text-slate-700"
              disabled={deleteStaffPending}
              onClick={() => {
                if (!deleteStaffPending) {
                  setStaffToDelete(null);
                }
              }}
            >
              না, বাতিল করুন
            </AlertDialogCancel>
            <AlertDialogAction
              className="w-full sm:w-auto bg-red-600 hover:bg-red-600 text-white font-normal flex items-center justify-center gap-2"
              disabled={deleteStaffPending}
              onClick={async (e) => {
                e.preventDefault();
                if (staffToDelete) {
                  try {
                    await deleteStaffMutation.mutateAsync(staffToDelete);
                    setStaffToDelete(null);
                  } catch {
                    // Handled in onError of mutation
                  }
                }
              }}
            >
              {deleteStaffPending ? (
                <>
                  <Loader2 className="size-4 animate-spin text-white" />
                  মুছে ফেলা হচ্ছে...
                </>
              ) : (
                "হ্যাঁ, মুছে ফেলুন"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogPopup>
      </AlertDialog>

      {/* 2FA Admin Reset Confirmation Modal */}
      <AlertDialog
        open={!!userToReset2FA}
        onOpenChange={(open) => !open && setUserToReset2FA(null)}
      >
        <AlertDialogPopup className="max-w-md p-0 border border-slate-200/50 overflow-hidden bg-glass-elevated backdrop-blur-xl shadow-2xl rounded-2xl relative">
          <div className="p-6 space-y-4 text-left font-bengali">
            <AlertDialogHeader className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-amber-500/10 border border-amber-500/20 text-amber-600 rounded-xl shrink-0">
                  <ShieldOff className="size-5" />
                </div>
                <AlertDialogTitle className="font-semibold text-slate-800 text-lg">
                  ২-স্টেপ নিরাপত্তা (2FA) রিসেট করুন
                </AlertDialogTitle>
              </div>
              <AlertDialogDescription className="text-slate-600 text-xs leading-relaxed pt-1">
                আপনি কি নিশ্চিতভাবে{" "}
                <strong className="text-slate-900 font-semibold font-sans">
                  {userToReset2FA?.fullName || userToReset2FA?.phoneNumber}
                </strong>
                -এর ২-স্টেপ টু-ফ্যাক্টর সিকিউরিটি রিসেট করতে চান?
                <br />
                <span className="text-amber-700 block mt-2 font-medium">
                  ⚠️ রিসেট করার পর উক্ত ব্যবহারকারী তার ফোন নম্বর ও পাসওয়ার্ড
                  দিয়ে সরাসরি লগইন করতে পারবেন।
                </span>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="flex gap-2 pt-2">
              <AlertDialogCancel
                disabled={reset2FAPending}
                onClick={() => setUserToReset2FA(null)}
                className="flex-1 rounded-xl hover:bg-white hover:text-slate-700 cursor-pointer"
              >
                বাতিল করুন
              </AlertDialogCancel>
              <AlertDialogAction
                disabled={reset2FAPending}
                onClick={handleConfirmReset2FA}
                className="flex-1 rounded-xl bg-amber-600 hover:bg-amber-600 text-white font-normal cursor-pointer"
              >
                {reset2FAPending ? (
                  <Loader2 className="size-4 animate-spin mx-auto" />
                ) : (
                  "হ্যাঁ, রিসেট করুন"
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </div>
        </AlertDialogPopup>
      </AlertDialog>

      {/* Role Permissions Guide Modal */}
      <RolePermissionsModal
        isOpen={isPermissionsGuideOpen}
        onOpenChange={setIsPermissionsGuideOpen}
        initialRoleKey={guideRoleKey}
      />

      {/* Role Change Confirmation Dialog */}
      <RoleChangeConfirmDialog
        pendingChange={pendingRoleChange}
        isOpen={!!pendingRoleChange}
        onClose={cancelRoleChange}
        onConfirm={confirmRoleChange}
        isLoading={updateRolePending}
      />

      {/* Creator Question History & Stats Modal */}
      <CreatorQuestionHistoryModal
        member={reportMember}
        open={Boolean(reportMember)}
        onClose={() => setReportMember(null)}
      />

      {/* Staff Account Suspend / Reactivate Modal */}
      <StaffSuspendModal
        key={staffToSuspend?._id || "staff-suspend-modal"}
        member={staffToSuspend}
        open={Boolean(staffToSuspend)}
        onClose={() => setStaffToSuspend(null)}
        onSubmit={(payload) => toggleStaffSuspensionMutation.mutateAsync(payload)}
        isPending={suspendStaffPending}
      />
    </div>
  );
}
