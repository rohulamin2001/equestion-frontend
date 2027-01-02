export default function PricingCardSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="প্যাকেজ লোড হচ্ছে"
      className="flex h-full animate-pulse flex-col rounded-2xl border border-slate-200/80 bg-[var(--primary-foreground)] p-6 shadow-soft"
    >
      <div className="mb-5 flex items-start gap-3">
        <div className="size-10 rounded-xl bg-purple-100/85" />
        <div className="flex-1 space-y-2">
          <div className="h-5 w-3/4 rounded-md bg-purple-200/55" />
          <div className="h-4 w-16 rounded-md bg-slate-200/85" />
        </div>
      </div>

      <div className="mb-5 space-y-2">
        <div className="h-10 w-1/2 rounded-md bg-purple-200/65" />
        <div className="h-5 w-24 rounded-full bg-slate-200/85" />
      </div>

      <div className="mb-5 h-px bg-slate-200/80" />

      <div className="mb-6 flex-1 space-y-2.5">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="flex items-center gap-2.5">
            <div className="size-4 rounded-full bg-purple-200/70" />
            <div className="h-3 flex-1 rounded-md bg-slate-200/85" />
          </div>
        ))}
      </div>

      <div className="h-11 w-full rounded-xl border border-purple-200/70 bg-purple-100/80" />
    </div>
  );
}
