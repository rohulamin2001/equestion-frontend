import { useUserContext } from "@/context/UserContext";
import { LayoutDashboard } from "lucide-react";
import AdminDashboard from "./components/admin/AdminDashboard";
import ContentManagerDashboard from "./components/content-manager/ContentManagerDashboard";
import CreatorDashboard from "./components/creator/CreatorDashboard";
import SubscriberDashboard from "./components/subscriber/SubscriberDashboard";
import SupportDashboard from "./components/support/SupportDashboard";

/**
 * Role-aware Dashboard entry point (`/dashboard`).
 * Renders dedicated dashboards for Subscriber, Admin/Super Admin, Question Creator,
 * Content Manager, and Support Team roles.
 */
export default function Overview() {
  const { role, userProfile } = useUserContext();
  const activeRole = role || userProfile?.role || "Subscriber";

  if (activeRole === "Subscriber") {
    return <SubscriberDashboard />;
  }

  if (activeRole === "Super Admin" || activeRole === "Admin") {
    return <AdminDashboard />;
  }

  if (activeRole === "Question Creator") {
    return <CreatorDashboard />;
  }

  if (activeRole === "Content Manager") {
    return <ContentManagerDashboard />;
  }

  if (activeRole === "Support Team") {
    return <SupportDashboard />;
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto font-bengali">
      <div className="bg-glass-elevated p-8 md:p-12 rounded-3xl border border-purple-200/50 text-center space-y-4">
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
