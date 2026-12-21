import { useUserContext } from "@/context/UserContext";
import { lazyWithRetry } from "@/utils/lazyWithRetry";
import { LayoutDashboard } from "lucide-react";
import { Suspense } from "react";
import DashboardSkeleton from "./components/subscriber/DashboardSkeleton";

const AdminDashboard = lazyWithRetry(
  () => import("./components/admin/AdminDashboard"),
  "admin-dashboard",
);
const ContentManagerDashboard = lazyWithRetry(
  () => import("./components/content-manager/ContentManagerDashboard"),
  "content-manager-dashboard",
);
const CreatorDashboard = lazyWithRetry(
  () => import("./components/creator/CreatorDashboard"),
  "creator-dashboard",
);
const SubscriberDashboard = lazyWithRetry(
  () => import("./components/subscriber/SubscriberDashboard"),
  "subscriber-dashboard",
);
const SupportDashboard = lazyWithRetry(
  () => import("./components/support/SupportDashboard"),
  "support-dashboard",
);

/**
 * Role-aware Dashboard entry point (`/dashboard`).
 * Lazy-loads only the dashboard bundle needed for the signed-in role.
 */
export default function Overview() {
  const { role, userProfile } = useUserContext();
  const activeRole = role || userProfile?.role || "Subscriber";

  if (activeRole === "Subscriber") {
    return (
      <Suspense fallback={<DashboardSkeleton variant="subscriber" />}>
        <SubscriberDashboard />
      </Suspense>
    );
  }

  if (activeRole === "Super Admin" || activeRole === "Admin") {
    return (
      <Suspense fallback={<DashboardSkeleton variant="admin" />}>
        <AdminDashboard />
      </Suspense>
    );
  }

  if (activeRole === "Question Creator") {
    return (
      <Suspense fallback={<DashboardSkeleton variant="creator" />}>
        <CreatorDashboard />
      </Suspense>
    );
  }

  if (activeRole === "Content Manager") {
    return (
      <Suspense fallback={<DashboardSkeleton variant="content-manager" />}>
        <ContentManagerDashboard />
      </Suspense>
    );
  }

  if (activeRole === "Support Team") {
    return (
      <Suspense fallback={<DashboardSkeleton variant="support" />}>
        <SupportDashboard />
      </Suspense>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto font-bengali">
      <div className="bg-white p-8 md:p-12 rounded-3xl border border-purple-200/50 text-center space-y-4">
        <div className="mx-auto size-14 rounded-2xl bg-[#900EB0]/10 text-[#900EB0] flex items-center justify-center">
          <LayoutDashboard className="size-7" />
        </div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
          স্বাগতম, {userProfile?.fullName || activeRole}!
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed max-w-xl mx-auto">
          আপনার ভূমিকার ({activeRole}) জন্য নির্ধারিত কার্যক্রম পরিচালনা করতে বাম
          পাশের নেভিগেশন মেনু ব্যবহার করুন।
        </p>
      </div>
    </div>
  );
}
