import { Skeleton } from "@/components/ui/skeleton";

/**
 * Clean table/management-page skeleton minimizing layout shift for list views
 * (Subscribers, Staff, Syllabus, Subject Setup, etc.).
 */
export default function TablePageSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="পেজ লোড হচ্ছে"
      className="space-y-5 w-full font-bengali"
    >
      {/* Header */}
      <div className="bg-white border border-slate-200/70 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <Skeleton className="size-11 rounded-2xl shrink-0" />
          <div className="space-y-2">
            <Skeleton className="h-5 w-48 max-w-[60vw] rounded-lg" />
            <Skeleton className="h-3.5 w-72 max-w-[70vw] rounded-lg" />
          </div>
        </div>
        <Skeleton className="h-10 w-32 rounded-xl shrink-0" />
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-white border border-slate-200/70 rounded-2xl p-4 flex flex-wrap gap-3 items-center">
        <Skeleton className="h-10 flex-1 min-w-[200px] rounded-xl" />
        <Skeleton className="h-10 w-36 rounded-xl" />
        <Skeleton className="h-10 w-36 rounded-xl" />
      </div>

      {/* Table / List Rows */}
      <div className="bg-white border border-slate-200/70 rounded-2xl overflow-hidden divide-y divide-slate-100">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className="p-4 flex items-center gap-4">
            <Skeleton className="size-10 rounded-xl shrink-0" />
            <div className="flex-1 space-y-2 min-w-0">
              <Skeleton className="h-4 w-1/3 rounded-md" />
              <Skeleton className="h-3 w-1/2 rounded-md" />
            </div>
            <Skeleton className="h-7 w-20 rounded-full shrink-0 hidden sm:block" />
            <Skeleton className="h-8 w-16 rounded-lg shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
}
