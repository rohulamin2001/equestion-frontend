import QuestionListSkeleton from "@/components/skeletons/QuestionListSkeleton";
import DashboardSkeleton from "@/pages/Overview/components/subscriber/DashboardSkeleton";
import {
  QUESTION_LIST_ROUTES,
  TABLE_PAGE_ROUTES,
} from "@/utils/routePreloaders";
import TablePageSkeleton from "./TablePageSkeleton";

/**
 * Selects a layout-matched skeleton based on the active route category.
 */
export default function RouteLoadingFallback({ pathname = "" }) {
  if (QUESTION_LIST_ROUTES.has(pathname)) {
    return <QuestionListSkeleton />;
  }
  if (TABLE_PAGE_ROUTES.has(pathname)) {
    return <TablePageSkeleton />;
  }
  return <DashboardSkeleton />;
}
