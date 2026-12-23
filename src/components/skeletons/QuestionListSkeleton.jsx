/**
 * Lightweight flat skeleton loader shared between DashboardLayout <Suspense>
 * and in-page `isLoading` states for QuestionBank, QuestionApproval, and MyQuestions.
 */
export default function QuestionListSkeleton({
  embedded = false,
  cardCount = 4,
}) {
  const cards = Array.from({ length: cardCount }, (_, i) => i);

  if (embedded) {
    return (
      <div className="space-y-4" aria-busy="true" aria-label="প্রশ্নসমূহ লোড হচ্ছে">
        {cards.map((n) => (
          <div
            key={n}
            className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 space-y-4"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <div className="h-6 w-20 bg-slate-200/70 rounded-lg" />
                <div className="h-6 w-24 bg-slate-200/70 rounded-lg" />
                <div className="h-6 w-16 bg-slate-200/70 rounded-lg hidden sm:block" />
              </div>
              <div className="h-5 w-20 bg-slate-200/70 rounded-full" />
            </div>
            <div className="space-y-2.5">
              <div className="h-4 w-5/6 bg-slate-200/70 rounded" />
              <div className="h-4 w-2/3 bg-slate-200/70 rounded" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <div className="h-9 bg-slate-100 border border-slate-200/70 rounded-xl" />
              <div className="h-9 bg-slate-100 border border-slate-200/70 rounded-xl" />
            </div>
            <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
              <div className="h-8 w-20 bg-slate-200/70 rounded-lg" />
              <div className="h-8 w-20 bg-slate-200/70 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      className="space-y-5 w-full max-w-[1440px] mx-auto"
      aria-busy="true"
      aria-label="পৃষ্ঠা লোড হচ্ছে"
    >
      {/* Header placeholder */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-xl bg-slate-200/70 shrink-0" />
          <div className="space-y-2">
            <div className="h-5 w-40 bg-slate-200/70 rounded" />
            <div className="h-3.5 w-60 max-w-[55vw] bg-slate-100 rounded" />
          </div>
        </div>
        <div className="h-9 w-28 bg-slate-200/70 rounded-xl hidden sm:block" />
      </div>

      {/* Filter / search bar placeholder */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-wrap items-center gap-3">
        <div className="h-10 flex-1 min-w-[200px] bg-slate-100 rounded-xl" />
        <div className="h-10 w-28 bg-slate-100 rounded-xl" />
        <div className="h-10 w-24 bg-slate-100 rounded-xl" />
        <div className="h-10 w-24 bg-slate-100 rounded-xl hidden sm:block" />
      </div>

      {/* Question card placeholders */}
      <QuestionListSkeleton embedded cardCount={cardCount} />
    </div>
  );
}
