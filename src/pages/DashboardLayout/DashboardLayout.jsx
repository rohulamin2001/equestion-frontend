import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/animate-ui/components/radix/sidebar";
import { Suspense } from "react";
import ImpersonationBanner from "@/components/ImpersonationBanner";
import OnboardingModal from "@/components/OnboardingModal";
import { RadixSidebar } from "@/components/RadixSidebar";
import DashboardShellSkeleton from "@/components/skeletons/DashboardShellSkeleton";
import QuestionListSkeleton from "@/components/skeletons/QuestionListSkeleton";
import DashboardSkeleton from "@/pages/Overview/components/subscriber/DashboardSkeleton";
import { QUESTION_LIST_ROUTES } from "@/utils/routePreloaders";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useUserContext } from "@/context/UserContext";
import { Headphones } from "lucide-react";
import { Link, Navigate, Outlet, useLocation } from "react-router-dom";

const ROUTE_TITLES = {
  "/dashboard": "ড্যাশবোর্ড ওভারভিউ",
  "/dashboard/create-question": "প্রশ্ন তৈরি করুন",
  "/dashboard/generate": "১ ক্লিকে প্রশ্ন তৈরি",
  "/dashboard/smartboard": "স্মার্টবোর্ড",
  "/dashboard/board-question-bank": "বোর্ড প্রশ্ন ব্যাংক",
  "/dashboard/created-questions": "তৈরিকৃত প্রশ্ন",
  "/dashboard/class-routine": "ক্লাস রুটিন",
  "/dashboard/bank": "প্রশ্ন",
  "/dashboard/question-approval": "প্রশ্ন অনুমোদন",
  "/dashboard/my-questions": "আমার তৈরি প্রশ্ন",
  "/dashboard/add-question": "নতুন প্রশ্ন যোগ",
  "/dashboard/exams": "অনলাইন পরীক্ষা",
  "/dashboard/omr/generate": "ওএমআর তৈরি ও প্রিন্ট",
  "/dashboard/omr/tokens": "ওএমআর টোকেন ও উত্তরমালা",
  "/dashboard/omr/evaluator": "ওএমআর মূল্যায়ন ও ফলাফল",
  "/dashboard/omr": "ওএমআর মূল্যায়ন ও ফলাফল",
  "/dashboard/staff": "স্টাফ ব্যবস্থাপনা",
  "/dashboard/subscribers": "সাবস্ক্রাইবার ব্যবস্থাপনা",
  "/dashboard/syllabus": "সিলেবাস ব্যবস্থাপনা",
  "/dashboard/subject-setup": "সাবজেক্ট সেটআপ",
  "/dashboard/metadata-setup": "মেটাডাটা সেটআপ",
  "/dashboard/academic-setup": "অ্যাকাডেমিক সেটআপ",
  "/dashboard/admin/pricing": "প্যাকেজ ও ডিসকাউন্ট",
  "/dashboard/affiliates": "অ্যাফিলিয়েট প্রোগ্রাম ব্যবস্থাপনা",
  "/dashboard/institution": "আমার প্রতিষ্ঠান",
  "/dashboard/subscription": "সাবস্ক্রিপশন ও প্যাকেজ",
  "/dashboard/support": "সহায়তা ও সাপোর্ট সেন্টার",
  "/dashboard/live-chat": "লাইভ চ্যাট",
  "/dashboard/support-management": "এডমিন সাপোর্ট হেল্পডেস্ক",
  "/dashboard/profile": "আমার প্রোফাইল",
  "/dashboard/questions": "প্রশ্ন নির্বাচন ও জেনারেট",
  "/dashboard/questions/select": "প্রশ্ন বাছাইকরণ",
  "/dashboard/questions/preview": "প্রশ্ন প্রিভিউ",
  "/dashboard/pdf-protect": "PDF Password Protect",
};

export default function DashboardLayout() {
  const {
    userProfile,
    role,
    loading: profileLoading,
  } = useUserContext();
  const location = useLocation();

  if (profileLoading) {
    return <DashboardShellSkeleton />;
  }

  // Redirect to home if not authenticated
  if (!userProfile) {
    return <Navigate to="/" replace />;
  }

  // Strict Portal Separation: Affiliates should never access Subscriber / Teacher Dashboard
  if (role === "Affiliate") {
    return <Navigate to="/affiliate/dashboard" replace />;
  }

  const isSmartboardRoute = location.pathname.startsWith(
    "/dashboard/smartboard",
  );
  const isQuestionSelectRoute =
    location.pathname === "/dashboard/questions/select";
  const isClassRoutineBuilderRoute =
    location.pathname.startsWith("/dashboard/class-routine/") &&
    location.pathname !== "/dashboard/class-routine/";
  const currentTitle = isSmartboardRoute
    ? "স্মার্টবোর্ড"
    : isClassRoutineBuilderRoute
      ? "ক্লাস রুটিন বিল্ডার"
      : ROUTE_TITLES[location.pathname] || "ড্যাশবোর্ড";

  return (
    <TooltipProvider>
      <SidebarProvider>
        <div className="flex h-screen w-full bg-[#F5F5F7] text-[#1E293B] relative overflow-hidden print:block print:h-auto print:overflow-visible print:bg-white">
          {/* Compulsory Onboarding Modal overlay - only for Subscribers */}
          {userProfile && role === "Subscriber" && !userProfile.isOnboarded && (
            <OnboardingModal />
          )}
          <RadixSidebar className="relative z-10 print:hidden" />
          <SidebarInset className="flex-1 flex flex-col min-w-0 bg-transparent relative z-10 print:block print:overflow-visible">
            <ImpersonationBanner />
            {/* Top Header */}
            <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200/70 bg-white px-6 sticky top-0 z-50 transition-[width,height] ease-linear print:hidden">
              <div className="flex items-center gap-2">
                <SidebarTrigger className="lg:hidden -ml-1 text-slate-500 hover:text-slate-800" />
                <Separator
                  orientation="vertical"
                  className="lg:hidden mx-2 h-4 bg-slate-200"
                />
                <Breadcrumb>
                  <BreadcrumbList>
                    <BreadcrumbItem className="hidden lg:block">
                      <BreadcrumbLink className="text-slate-500 hover:text-[#4F46E5] transition font-sans">
                        স্মার্ট প্রশ্নব্যাংক
                      </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator className="hidden lg:block text-slate-400" />
                    <BreadcrumbItem>
                      <BreadcrumbPage className="font-semibold text-slate-800 font-bengali">
                        {currentTitle}
                      </BreadcrumbPage>
                    </BreadcrumbItem>
                  </BreadcrumbList>
                </Breadcrumb>
              </div>

              {!isSmartboardRoute && !isQuestionSelectRoute && (
                <Link
                  to="/dashboard/live-chat"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-purple-200/80 bg-purple-50/90 hover:bg-[#900EB0] text-[#720A7B] hover:text-white text-xs font-normal font-bengali transition shrink-0"
                >
                  <Headphones className="size-3.5" />
                  <span>লাইভ চ্যাট</span>
                </Link>
              )}
            </header>

            {/* Dashboard Content Workspace */}
            <main
              className={
                isSmartboardRoute
                  ? "flex-1 overflow-hidden p-0 w-full relative z-10 print:overflow-visible print:p-0"
                  : isQuestionSelectRoute
                    ? "flex-1 overflow-y-auto lg:overflow-hidden p-0 w-full relative z-10 print:overflow-visible print:p-0"
                    : "flex-1 overflow-y-auto p-6 lg:p-8 w-full relative z-10 print:overflow-visible print:p-0"
              }
            >
              <Suspense
                fallback={
                  QUESTION_LIST_ROUTES.has(location.pathname) ? (
                    <QuestionListSkeleton />
                  ) : (
                    <DashboardSkeleton />
                  )
                }
              >
                <Outlet />
              </Suspense>
            </main>
          </SidebarInset>
        </div>
      </SidebarProvider>
    </TooltipProvider>
  );
}
