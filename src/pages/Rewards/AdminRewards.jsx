import { useUserContext } from "@/context/UserContext";
import { Award, BarChart3, History, Settings2 } from "lucide-react";
import AdminRewardsLedgerTab from "./components/AdminRewardsLedgerTab";
import AdminRewardsSettingsTab from "./components/AdminRewardsSettingsTab";
import AdminRewardsSummaryTab from "./components/AdminRewardsSummaryTab";
import { useAdminRewards } from "./hook/useAdminRewards";

const TABS = [
  { id: "summary", label: "সারসংক্ষেপ", icon: BarChart3 },
  { id: "ledger", label: "লেজার ও অ্যাডজাস্টমেন্ট", icon: History },
  { id: "settings", label: "সেটিংস ও অডিট লগ", icon: Settings2 },
];

export default function AdminRewards() {
  const { userProfile, role } = useUserContext();
  const isSuperAdmin = (role || userProfile?.role) === "Super Admin";
  const rewards = useAdminRewards();

  return (
    <div className="space-y-6 w-full max-w-6xl mx-auto pb-10 font-bengali">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex items-center gap-3.5">
        <span className="size-10 sm:size-11 rounded-xl bg-purple-50 text-primary border border-purple-200/70 flex items-center justify-center shrink-0">
          <Award className="size-5" />
        </span>
        <div>
          <h1 className="text-lg sm:text-2xl font-semibold text-slate-900">
            রিওয়ার্ড ব্যবস্থাপনা
          </h1>
          <p className="text-xs sm:text-sm font-normal text-slate-500 mt-0.5">
            পয়েন্টের হার, দৈনিক সীমা, লেজার অডিট এবং ম্যানুয়াল পয়েন্ট সমন্বয়
            পরিচালনা করুন
          </p>
        </div>
      </div>

      {/* Flat Underline Tabs (matching Profile.jsx) */}
      <div
        role="tablist"
        aria-label="রিওয়ার্ড ব্যবস্থাপনা ট্যাব"
        className="bg-white px-2 sm:px-4 pt-2 rounded-2xl flex items-stretch gap-1 sm:gap-2 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden border border-slate-200"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = rewards.activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => rewards.setActiveTab(tab.id)}
              className={`relative flex-1 min-w-max py-2.5 sm:py-3 px-3.5 sm:px-5 rounded-t-xl text-xs sm:text-[15px] flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
                isActive
                  ? "bg-purple-50/70 text-[var(--purple-800)] font-medium"
                  : "bg-transparent text-slate-600 font-normal hover:bg-slate-50 hover:text-[var(--purple-800)]"
              }`}
            >
              <span
                className={`size-7 rounded-lg flex items-center justify-center shrink-0 ${
                  isActive
                    ? "bg-[var(--purple-700)] text-white"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                <Icon className="size-3.5 sm:size-4" />
              </span>
              <span>{tab.label}</span>
              {isActive && (
                <span className="absolute bottom-0 inset-x-3 h-[3px] rounded-t-full bg-[var(--purple-700)]" />
              )}
            </button>
          );
        })}
      </div>

      {rewards.activeTab === "summary" && (
        <AdminRewardsSummaryTab
          data={rewards.summaryData}
          isLoading={rewards.isLoadingSummary}
          isError={rewards.isErrorSummary}
          onRefetch={rewards.refetchSummary}
          isSuperAdmin={isSuperAdmin}
          reconcileMutation={rewards.reconcileMutation}
        />
      )}

      {rewards.activeTab === "ledger" && (
        <AdminRewardsLedgerTab
          entries={rewards.ledgerEntries}
          pagination={rewards.ledgerPagination}
          isLoading={rewards.isLoadingLedger}
          isError={rewards.isErrorLedger}
          onRefetch={rewards.refetchLedger}
          page={rewards.ledgerPage}
          setPage={rewards.setLedgerPage}
          filters={rewards.ledgerFilters}
          updateFilter={rewards.updateLedgerFilter}
          resetFilters={rewards.resetLedgerFilters}
          isSuperAdmin={isSuperAdmin}
          adjustMutation={rewards.adjustMutation}
          reverseMutation={rewards.reverseMutation}
        />
      )}

      {rewards.activeTab === "settings" && (
        <AdminRewardsSettingsTab
          settings={rewards.settings}
          isLoading={rewards.isLoadingSettings}
          auditLogs={rewards.auditLogs}
          updateSettingsMutation={rewards.updateSettingsMutation}
        />
      )}
    </div>
  );
}
