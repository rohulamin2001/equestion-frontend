// Shared dynamic route importers for lazyWithRetry() (Strict Zero-Prefetch: click-only loading).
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

export const QUESTION_LIST_ROUTES = new Set([
  "/dashboard/bank",
  "/dashboard/question-approval",
  "/dashboard/my-questions",
]);

export const TABLE_PAGE_ROUTES = new Set([
  "/dashboard/subscribers",
  "/dashboard/staff",
  "/dashboard/syllabus",
  "/dashboard/subject-setup",
  "/dashboard/metadata-setup",
  "/dashboard/admin/payments",
  "/dashboard/admin/rewards",
  "/dashboard/affiliates",
  "/dashboard/question-reports",
  "/dashboard/support-management",
  "/dashboard/created-questions",
  "/dashboard/class-routine",
]);
