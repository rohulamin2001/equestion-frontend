import SubscriberRewardBanner from "@/pages/Rewards/components/SubscriberRewardBanner";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { useSubscriberDashboard } from "../../hook/useSubscriberDashboard";
import DashboardSkeleton from "./DashboardSkeleton";
import RecentQuestionSetsCard from "./RecentQuestionSetsCard";
import SmartboardOmrActivity from "./SmartboardOmrActivity";
import SubscriberHeroBanner from "./SubscriberHeroBanner";
import SubscriberKpiGrid from "./SubscriberKpiGrid";
import SubscriberQuickActions from "./SubscriberQuickActions";
import SubscriptionCoverageCard from "./SubscriptionCoverageCard";

/**
 * Full-featured Subscriber Dashboard orchestrating subscription state, KPIs,
 * quick actions, recent question sets, coverage analytics, Smartboard & OMR activity.
 */
export default function SubscriberDashboard() {
  const { dashboard, isLoading, isError, isFetching, refetch } =
    useSubscriberDashboard();

  if (isLoading) {
    return <DashboardSkeleton variant="subscriber" />;
  }

  if (isError || !dashboard) {
    return (
      <div className="bg-white/90 border border-rose-200 rounded-3xl p-8 text-center space-y-3 max-w-lg mx-auto mt-10 font-bengali shadow-sm">
        <AlertTriangle className="size-10 text-rose-500 mx-auto" />
        <h2 className="text-lg font-medium text-slate-800">
          ড্যাশবোর্ডের তথ্য লোড করা যায়নি
        </h2>
        <p className="text-sm text-slate-500">
          দয়া করে ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#900EB0] hover:bg-[#720A7B] text-white text-sm font-normal cursor-pointer transition"
        >
          <RotateCcw className="size-3.5" />
          আবার চেষ্টা করুন
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10 max-w-[1440px] mx-auto w-full">
      <SubscriberHeroBanner
        profile={dashboard.profile}
        subscription={dashboard.subscription}
        onRefresh={() => refetch()}
        isRefreshing={isFetching}
      />

      <SubscriberQuickActions />

      <SubscriberRewardBanner />

      <SubscriberKpiGrid
        kpis={dashboard.kpis}
        subscription={dashboard.subscription}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <RecentQuestionSetsCard
          recentQuestionSets={dashboard.recentQuestionSets}
          monthlyActivity={dashboard.monthlyActivity}
        />

        <SubscriptionCoverageCard
          subscription={dashboard.subscription}
          classBreakdown={dashboard.classBreakdown}
          categoryBreakdown={dashboard.categoryBreakdown}
          totalQuestionSets={dashboard.kpis?.totalQuestionSets || 0}
        />
      </div>

      <SmartboardOmrActivity
        smartboard={dashboard.smartboard}
        omr={dashboard.omr}
        support={dashboard.support}
      />
    </div>
  );
}
