import { Skeleton } from "@/components/ui/skeleton";
import DashboardSkeleton from "@/pages/Overview/components/subscriber/DashboardSkeleton";

/**
 * Full dashboard shell skeleton shown while initial auth/session restores,
 * matching the sidebar + top header + workspace layout without spinners or blur.
 */
export default function DashboardShellSkeleton() {
  return (
    <div className="flex h-screen w-full bg-[#F5F5F7] text-[#1E293B] overflow-hidden">
      {/* Desktop Sidebar Placeholder */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-slate-200/80 bg-white p-4 gap-5">
        <div className="flex items-center gap-3 px-1">
          <Skeleton className="size-9 rounded-xl shrink-0" />
          <div className="space-y-1.5 flex-1">
            <Skeleton className="h-4 w-32 rounded-md" />
            <Skeleton className="h-2.5 w-20 rounded-md" />
          </div>
        </div>

        <div className="space-y-2 flex-1">
          <Skeleton className="h-3 w-16 rounded-md mx-2" />
          {Array.from({ length: 7 }).map((_, idx) => (
            <div key={idx} className="flex items-center gap-3 px-2 py-1.5">
              <Skeleton className="size-4 rounded-md shrink-0" />
              <Skeleton className="h-3.5 flex-1 rounded-md" />
            </div>
          ))}
          <Skeleton className="h-3 w-20 rounded-md mx-2 mt-4" />
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={`sub-${idx}`} className="flex items-center gap-3 px-2 py-1.5">
              <Skeleton className="size-4 rounded-md shrink-0" />
              <Skeleton className="h-3.5 w-3/4 rounded-md" />
            </div>
          ))}
        </div>

        <div className="flex items-center gap-3 border-t border-slate-100 pt-3 px-1">
          <Skeleton className="size-9 rounded-full shrink-0" />
          <div className="space-y-1.5 flex-1">
            <Skeleton className="h-3.5 w-28 rounded-md" />
            <Skeleton className="h-2.5 w-20 rounded-md" />
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header Placeholder */}
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200/70 bg-white px-6">
          <div className="flex items-center gap-3">
            <Skeleton className="lg:hidden size-8 rounded-lg" />
            <Skeleton className="h-4 w-36 rounded-md" />
          </div>
          <Skeleton className="h-8 w-24 rounded-xl" />
        </header>

        {/* Workspace Content Skeleton */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          <div className="max-w-[1440px] mx-auto w-full">
            <DashboardSkeleton />
          </div>
        </main>
      </div>
    </div>
  );
}
