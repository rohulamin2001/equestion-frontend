import { Skeleton } from "@/components/ui/skeleton";

/**
 * Prevents layout shift while subscriber dashboard metrics load.
 */
export default function DashboardSkeleton() {
  return (
    <div className="space-y-6 pb-10 font-bengali">
      {/* Hero Banner Skeleton */}
      <div className="bg-white/80 border border-purple-100 rounded-3xl p-6 shadow-xs flex flex-col lg:flex-row justify-between gap-4">
        <div className="flex items-center gap-4">
          <Skeleton className="size-14 rounded-2xl shrink-0" />
          <div className="space-y-2">
            <Skeleton className="h-5 w-52 rounded-lg" />
            <Skeleton className="h-3.5 w-72 rounded-lg" />
          </div>
        </div>
        <Skeleton className="h-14 w-full lg:w-80 rounded-2xl" />
      </div>

      {/* Quick Actions Skeleton */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <Skeleton key={idx} className="h-20 rounded-2xl" />
        ))}
      </div>

      {/* KPI Grid Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <Skeleton key={idx} className="h-28 rounded-2xl" />
        ))}
      </div>

      {/* Main Split Grid Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Skeleton className="lg:col-span-8 h-80 rounded-3xl" />
        <Skeleton className="lg:col-span-4 h-80 rounded-3xl" />
      </div>

      {/* Bottom 2-Col Activity Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Skeleton className="h-60 rounded-3xl" />
        <Skeleton className="h-60 rounded-3xl" />
      </div>
    </div>
  );
}
