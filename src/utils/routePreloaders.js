// Shared dynamic route importers so lazyWithRetry() and sidebar prefetching reuse the exact same chunks.
export const loadQuestionBank = () =>
  import("@/pages/QuestionBank/QuestionBank");
export const loadQuestionApproval = () =>
  import("@/pages/QuestionApproval/QuestionApproval");
export const loadMyQuestions = () =>
  import("@/pages/MyQuestions/MyQuestions");
export const loadAddQuestion = () =>
  import("@/pages/AddQuestion/AddQuestion");
export const loadClassRoutineList = () =>
  import("@/pages/ClassRoutine/ClassRoutineList");
export const loadClassRoutineBuilder = () =>
  import("@/pages/ClassRoutine/ClassRoutineBuilder");

const ROUTE_PRELOADERS = {
  "/dashboard/bank": loadQuestionBank,
  "/dashboard/question-approval": loadQuestionApproval,
  "/dashboard/my-questions": loadMyQuestions,
  "/dashboard/add-question": loadAddQuestion,
  "/dashboard/class-routine": loadClassRoutineList,
};

const ROLE_PREFETCH_ROUTES = {
  "Super Admin": ["/dashboard/bank", "/dashboard/question-approval"],
  Admin: ["/dashboard/bank", "/dashboard/question-approval"],
  "Content Manager": ["/dashboard/question-approval", "/dashboard/bank"],
  "Question Creator": ["/dashboard/my-questions", "/dashboard/add-question"],
};

const prefetchedPaths = new Set();

export const QUESTION_LIST_ROUTES = new Set([
  "/dashboard/bank",
  "/dashboard/question-approval",
  "/dashboard/my-questions",
]);

/**
 * Prefetches a route chunk at most once and silently ignores transient network failures.
 * Real navigation still goes through lazyWithRetry() for safe deployment-reload recovery.
 */
export function prefetchRoute(pathname) {
  const loader = ROUTE_PRELOADERS[pathname];
  if (!loader || prefetchedPaths.has(pathname)) return;
  prefetchedPaths.add(pathname);
  Promise.resolve()
    .then(() => loader())
    .catch(() => {
      prefetchedPaths.delete(pathname);
    });
}

/**
 * Prefetches only the question-management routes permitted for the current user's role.
 */
export function prefetchQuestionRoutesForRole(role) {
  const paths = ROLE_PREFETCH_ROUTES[role];
  if (!paths) return;
  for (const pathname of paths) {
    prefetchRoute(pathname);
  }
}
