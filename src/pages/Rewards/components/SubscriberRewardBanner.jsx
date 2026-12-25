import { ArrowUpRight, Award, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { toBnNumber } from "../constants/rewardConstants";
import { useMyRewardsSummary } from "../hook/useMyRewards";

/**
 * Compact, flat reward points summary strip for SubscriberDashboard & Profile.
 */
export default function SubscriberRewardBanner({ compact = false }) {
  const { data, isLoading, isError } = useMyRewardsSummary(true);

  if (isError) return null;

  if (compact) {
    return (
      <Link
        to="/dashboard/rewards"
        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-purple-200 bg-purple-50/70 text-primary text-xs sm:text-sm font-normal whitespace-nowrap shrink-0"
      >
        <Award className="size-4 shrink-0" />
        <span>
          রিওয়ার্ড:{" "}
          {isLoading ? (
            <Loader2 className="inline size-3.5 animate-spin ml-0.5" />
          ) : (
            <span className="font-medium tabular-nums">
              {toBnNumber(data?.balance || 0)} পয়েন্ট
            </span>
          )}
        </span>
        <ArrowUpRight className="size-3.5 shrink-0" />
      </Link>
    );
  }

  return (
    <Link
      to="/dashboard/rewards"
      className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 rounded-2xl border border-purple-200/80 bg-white font-bengali"
    >
      <div className="flex items-center gap-3 min-w-0">
        <span className="size-10 rounded-xl bg-purple-50 text-primary border border-purple-200/70 flex items-center justify-center shrink-0">
          <Award className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-800">
            আমার রিওয়ার্ড পয়েন্ট
          </p>
          <p className="text-xs sm:text-sm font-normal text-slate-500">
            {data?.isSystemEnabled === false
              ? "নতুন রিওয়ার্ড প্রদান সাময়িকভাবে বন্ধ আছে — পূর্বের পয়েন্ট নিরাপদ রয়েছে"
              : "প্রশ্নে ভুল ধরিয়ে যাচাইকৃত রিপোর্টে পয়েন্ট অর্জন করুন"}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <div className="text-right">
          <p className="text-xl sm:text-2xl font-semibold text-primary leading-none tabular-nums">
            {isLoading ? "…" : toBnNumber(data?.balance || 0)}
          </p>
          <p className="text-xs font-normal text-slate-500 mt-0.5">পয়েন্ট</p>
        </div>
        <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-purple-50 text-primary border border-purple-200/70 text-xs sm:text-sm font-normal">
          বিস্তারিত
          <ArrowUpRight className="size-3.5" />
        </span>
      </div>
    </Link>
  );
}
