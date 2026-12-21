import { AlertTriangle, RotateCcw } from "lucide-react";
import { useContentManagerDashboard } from "../../hook/useContentManagerDashboard";
import DashboardSkeleton from "../subscriber/DashboardSkeleton";
import ApprovalQueueAndTrendCard from "./ApprovalQueueAndTrendCard";
import ContentManagerBottomRow from "./ContentManagerBottomRow";
import ContentManagerHeroBanner from "./ContentManagerHeroBanner";
import ContentManagerKpiGrid from "./ContentManagerKpiGrid";
import ContentManagerQuickActions from "./ContentManagerQuickActions";
import SyllabusCoverageAndGapsCard from "./SyllabusCoverageAndGapsCard";

/**
 * Editorial & Quality-Gatekeeper Dashboard for Content Manager role (`/dashboard`).
 */
export default function ContentManagerDashboard() {
  const { dashboard, isLoading, isError, isFetching, refetch } =
    useContentManagerDashboard();

  if (isLoading) {
    return <DashboardSkeleton variant="content-manager" />;
  }

  if (isError || !dashboard) {
    return (
      <div className="bg-white/90 border border-rose-200 rounded-3xl p-8 text-center space-y-3 max-w-lg mx-auto mt-10 font-bengali shadow-sm">
        <AlertTriangle className="size-10 text-rose-500 mx-auto" />
        <h2 className="text-base font-bold text-slate-800">
          ড্যাশবোর্ডের তথ্য লোড করা যায়নি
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

  return (
    <div className="space-y-6 pb-10 max-w-[1440px] mx-auto w-full">
      <ContentManagerHeroBanner
        profile={dashboard.profile}
        kpis={dashboard.kpis}
        onRefresh={() => refetch()}
        isRefreshing={isFetching}
      />

      <ContentManagerQuickActions />

      <ContentManagerKpiGrid kpis={dashboard.kpis} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <ApprovalQueueAndTrendCard
          monthlyTrend={dashboard.monthlyTrend}
          priorityQueue={dashboard.priorityQueue}
        />

        <SyllabusCoverageAndGapsCard
          syllabusGaps={dashboard.syllabusGaps}
          categoryBreakdown={dashboard.categoryBreakdown}
          classBreakdown={dashboard.classBreakdown}
        />
      </div>

      <ContentManagerBottomRow
        creatorWorkload={dashboard.creatorWorkload}
        metadata={dashboard.metadata}
        support={dashboard.support}
      />
    </div>
  );
}
