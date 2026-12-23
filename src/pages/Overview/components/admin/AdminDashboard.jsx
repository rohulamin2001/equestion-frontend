import { AlertTriangle, RotateCcw } from "lucide-react";
import { useAdminDashboard } from "../../hook/useAdminDashboard";
import DashboardSkeleton from "../subscriber/DashboardSkeleton";
import AdminHeroBanner from "./AdminHeroBanner";
import AdminKpiGrid from "./AdminKpiGrid";
import AdminQuickActions from "./AdminQuickActions";
import ContentAndPipelineCard from "./ContentAndPipelineCard";
import DailyQuestionSubmissionsCard from "./DailyQuestionSubmissionsCard";
import PlatformOperationsRow from "./PlatformOperationsRow";
import RevenueAndGrowthCard from "./RevenueAndGrowthCard";
import SuperAdminPaymentAlerts from "./SuperAdminPaymentAlerts";

/**
 * Executive & Operational Dashboard for Super Admin and Admin roles (`/dashboard`).
 */
export default function AdminDashboard() {
  const { dashboard, isLoading, isError, isFetching, refetch } =
    useAdminDashboard();

  if (isLoading) {
    return <DashboardSkeleton variant="admin" />;
  }

  if (isError || !dashboard) {
    return (
      <div className="bg-white/90 border border-rose-200 rounded-3xl p-8 text-center space-y-3 max-w-lg mx-auto mt-10 font-bengali shadow-sm">
        <AlertTriangle className="size-10 text-rose-500 mx-auto" />
        <h2 className="text-base font-bold text-slate-800">
          অ্যাডমিন ড্যাশবোর্ডের তথ্য লোড করা যায়নি
        </h2>
        <p className="text-xs text-slate-500">
          দয়া করে ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#900EB0] hover:bg-[#720A7B] text-white text-xs font-bold cursor-pointer transition"
        >
          <RotateCcw className="size-3.5" />
          আবার চেষ্টা করুন
        </button>
      </div>
    );
  }

  const isSuperAdmin = dashboard?.profile?.role === "Super Admin";

  return (
    <div className="space-y-6 pb-10 max-w-[1440px] mx-auto w-full">
      <AdminHeroBanner
        profile={dashboard.profile}
        alerts={dashboard.alerts}
        onRefresh={() => refetch()}
        isRefreshing={isFetching}
      />

      <AdminQuickActions isSuperAdmin={isSuperAdmin} />

      {isSuperAdmin && dashboard.superAdminPaymentAlerts && (
        <SuperAdminPaymentAlerts alerts={dashboard.superAdminPaymentAlerts} />
      )}

      <AdminKpiGrid kpis={dashboard.kpis} />

      <DailyQuestionSubmissionsCard data={dashboard.dailySubmissions} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <RevenueAndGrowthCard
          revenueTrend={dashboard.revenueTrend}
          recentOrders={dashboard.recentOrders}
          subscribers={dashboard.subscribers}
        />

        <ContentAndPipelineCard
          questions={dashboard.questions}
          creatorLeaderboard={dashboard.creatorLeaderboard}
        />
      </div>

      <PlatformOperationsRow
        operations={dashboard.operations}
        isSuperAdmin={isSuperAdmin}
      />
    </div>
  );
}
