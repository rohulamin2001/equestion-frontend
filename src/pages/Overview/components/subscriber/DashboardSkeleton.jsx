import { Skeleton } from "@/components/ui/skeleton";

/**
 * Clean, flat role-aware skeleton loader preventing layout shift while dashboard metrics load.
 */
export default function DashboardSkeleton({ variant = "default" }) {
  const showDailySubmissionsCard =
    variant === "admin" || variant === "creator";

  return (
    <div className="space-y-6 pb-10 max-w-[1440px] mx-auto w-full font-bengali">
      {/* Hero Banner Skeleton */}
      <div className="bg-white border border-purple-100 rounded-3xl p-6 flex flex-col lg:flex-row justify-between gap-4">
        <div className="flex items-center gap-4">
          <Skeleton className="size-14 rounded-2xl shrink-0" />
          <div className="space-y-2">
            <Skeleton className="h-5 w-52 max-w-[55vw] rounded-lg" />
            <Skeleton className="h-3.5 w-72 max-w-[65vw] rounded-lg" />
          </div>
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <Skeleton className="h-9 w-28 rounded-xl" />
          <Skeleton className="h-9 w-24 rounded-xl" />
        </div>
      </div>

      {/* Quick Actions Skeleton */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="bg-white border border-slate-200/70 rounded-2xl p-4 space-y-2.5"
          >
            <Skeleton className="size-9 rounded-xl" />
            <Skeleton className="h-3.5 w-20 rounded-md" />
            <Skeleton className="h-2.5 w-24 rounded-md" />
          </div>
        ))}
      </div>

      {/* KPI Grid Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="bg-white border border-slate-200/70 rounded-2xl p-5 flex items-center gap-4"
          >
            <Skeleton className="size-11 rounded-2xl shrink-0" />
            <div className="space-y-2 flex-1">
              <Skeleton className="h-3 w-24 rounded-md" />
              <Skeleton className="h-6 w-20 rounded-md" />
              <Skeleton className="h-2.5 w-32 rounded-md" />
            </div>
          </div>
        ))}
      </div>

      {/* Daily Submissions Chart Slot (Admin & Question Creator) */}
      {showDailySubmissionsCard && (
        <div className="bg-white border border-slate-200/70 rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-52 rounded-md" />
              <Skeleton className="h-3 w-64 rounded-md" />
            </div>
            <Skeleton className="h-9 w-48 rounded-xl" />
          </div>
          <div className="grid grid-cols-7 sm:grid-cols-[repeat(14,minmax(0,1fr))] gap-2 items-end h-32 pt-4">
            {Array.from({ length: 14 }).map((_, idx) => (
              <Skeleton
                key={idx}
                className="w-full rounded-t-lg"
                style={{ height: `${28 + ((idx * 17) % 68)}%` }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Main Split Grid Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 xl:col-span-8 bg-white border border-slate-200/70 rounded-3xl p-5 sm:p-6 space-y-4">
          <Skeleton className="h-5 w-48 rounded-md" />
          <Skeleton className="h-40 w-full rounded-2xl" />
          <div className="space-y-2.5">
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
        </div>
        <div className="lg:col-span-5 xl:col-span-4 bg-white border border-slate-200/70 rounded-3xl p-5 sm:p-6 space-y-4">
          <Skeleton className="h-5 w-40 rounded-md" />
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-20 w-full rounded-2xl" />
        </div>
      </div>

      {/* Bottom 2-Col Activity Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-slate-200/70 rounded-3xl p-5 sm:p-6 space-y-3">
          <Skeleton className="h-5 w-44 rounded-md" />
          <Skeleton className="h-14 w-full rounded-xl" />
          <Skeleton className="h-14 w-full rounded-xl" />
          <Skeleton className="h-14 w-full rounded-xl" />
        </div>
        <div className="bg-white border border-slate-200/70 rounded-3xl p-5 sm:p-6 space-y-3">
          <Skeleton className="h-5 w-44 rounded-md" />
          <Skeleton className="h-14 w-full rounded-xl" />
          <Skeleton className="h-14 w-full rounded-xl" />
          <Skeleton className="h-14 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}
