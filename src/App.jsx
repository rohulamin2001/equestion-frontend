import { Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";
import AffiliateCouponListener from "./components/AffiliateCouponListener";
import RouteErrorBoundary from "./components/loading/RouteErrorBoundary";
import RoleRouteGuard from "./components/RoleRouteGuard";
import { Skeleton } from "./components/ui/skeleton";
import DashboardLayout from "./pages/DashboardLayout/DashboardLayout";
import Home from "./pages/Home/Home";
import AuthDrawer from "./pages/Login/AuthDrawer";
import Overview from "./pages/Overview/Overview";
import { lazyWithRetry } from "./utils/lazyWithRetry";
import {
  loadAddQuestion,
  loadClassRoutineBuilder,
  loadClassRoutineList,
  loadMyQuestions,
  loadQuestionApproval,
  loadQuestionBank,
} from "./utils/routePreloaders";

const AcademicSetup = lazyWithRetry(() => import("./pages/AcademicSetup/AcademicSetup"), "academic-setup");
const AffiliateLanding = lazyWithRetry(() => import("./pages/Affiliate/AffiliateLanding"), "affiliate-landing");
const AffiliateRegister = lazyWithRetry(() => import("./pages/Affiliate/AffiliateRegister"), "affiliate-register");
const AffiliateLogin = lazyWithRetry(() => import("./pages/Affiliate/AffiliateLogin"), "affiliate-login");
const AffiliateDashboard = lazyWithRetry(() => import("./pages/Affiliate/AffiliateDashboard"), "affiliate-dashboard");
const AdminAffiliates = lazyWithRetry(() => import("./pages/Affiliate/AdminAffiliates"), "admin-affiliates");
const AddQuestion = lazyWithRetry(loadAddQuestion, "add-question");
const BoardQuestionBank = lazyWithRetry(() => import("./pages/BoardQuestionBank/BoardQuestionBank"), "board-question-bank");
const Books = lazyWithRetry(() => import("./pages/Books/Books"), "books");
const About = lazyWithRetry(() => import("./pages/Company/About"), "company-about");
const Career = lazyWithRetry(() => import("./pages/Company/Career"), "company-career");
const MediaPress = lazyWithRetry(() => import("./pages/Company/MediaPress"), "company-media-press");
const Partnership = lazyWithRetry(() => import("./pages/Company/Partnership"), "company-partnership");
const CampaignSettings = lazyWithRetry(() => import("./pages/Campaign/CampaignSettings"), "campaign-settings");
const ClassRoutineList = lazyWithRetry(loadClassRoutineList, "class-routine-list");
const ClassRoutineBuilder = lazyWithRetry(loadClassRoutineBuilder, "class-routine-builder");
const Contact = lazyWithRetry(() => import("./pages/Contact/Contact"), "contact");
const CreatedQuestions = lazyWithRetry(() => import("./pages/CreatedQuestions/CreatedQuestions"), "created-questions");
const Exams = lazyWithRetry(() => import("./pages/Exams/Exams"), "exams");
const Generator = lazyWithRetry(() => import("./pages/Generator/Generator"), "generator");
const Institution = lazyWithRetry(() => import("./pages/Institution/Institution"), "institution");
const Terms = lazyWithRetry(() => import("./pages/Legal/Terms"), "legal-terms");
const PrivacyPolicy = lazyWithRetry(() => import("./pages/Legal/PrivacyPolicy"), "legal-privacy");
const UsagePolicy = lazyWithRetry(() => import("./pages/Legal/UsagePolicy"), "legal-usage");
const Login = lazyWithRetry(() => import("./pages/Login/Login"), "login");
const MetadataSetup = lazyWithRetry(() => import("./pages/MetadataSetup/MetadataSetup"), "metadata-setup");
const MyQuestions = lazyWithRetry(loadMyQuestions, "my-questions");
const NotFound = lazyWithRetry(() => import("./pages/NotFound/NotFound"), "not-found");
const OMREvaluatorPage = lazyWithRetry(() => import("./pages/OMREvaluation/OMREvaluatorPage"), "omr-evaluator");
const OMRGeneratorPage = lazyWithRetry(() => import("./pages/OMREvaluation/OMRGeneratorPage"), "omr-generator");
const OMRTokenPage = lazyWithRetry(() => import("./pages/OMREvaluation/OMRTokenPage"), "omr-token");
const PaymentMethods = lazyWithRetry(() => import("./pages/Payment/PaymentMethods"), "payment-methods");
const PaymentMonitoring = lazyWithRetry(() => import("./pages/PaymentMonitoring/PaymentMonitoring"), "payment-monitoring");
const AdminRewards = lazyWithRetry(() => import("./pages/Rewards/AdminRewards"), "admin-rewards");
const MyRewards = lazyWithRetry(() => import("./pages/Rewards/MyRewards"), "my-rewards");
const PaymentStatus = lazyWithRetry(() => import("./pages/Payment/PaymentStatus"), "payment-status");
const Pricing = lazyWithRetry(() => import("./pages/Pricing/Pricing"), "pricing");
const PricingManagement = lazyWithRetry(() => import("./pages/PricingManagement/PricingManagement"), "pricing-management");
const Profile = lazyWithRetry(() => import("./pages/Profile/Profile"), "profile");
const PdfProtect = lazyWithRetry(() => import("./pages/PdfProtect/PdfProtect"), "pdf-protect");
const QuestionApproval = lazyWithRetry(loadQuestionApproval, "question-approval");
const QuestionBank = lazyWithRetry(loadQuestionBank, "question-bank");
const QuestionPreview = lazyWithRetry(() => import("./pages/Questions/QuestionPreview"), "question-preview");
const QuestionReports = lazyWithRetry(() => import("./pages/QuestionReports/QuestionReports"), "question-reports");
const Questions = lazyWithRetry(() => import("./pages/Questions/Questions"), "questions");
const QuestionSelect = lazyWithRetry(() => import("./pages/Questions/QuestionSelect"), "question-select");
const Signup = lazyWithRetry(() => import("./pages/Signup/Signup"), "signup");
const Smartboard = lazyWithRetry(() => import("./pages/Smartboard/Smartboard"), "smartboard");
const SmartboardPublicNote = lazyWithRetry(() => import("./pages/Smartboard/SmartboardPublicNote"), "smartboard-public-note");
const StaffManagement = lazyWithRetry(() => import("./pages/Staff/StaffManagement"), "staff-management");
const SubjectSetup = lazyWithRetry(() => import("./pages/SubjectSetup/SubjectSetup"), "subject-setup");
const SubscriberManagement = lazyWithRetry(() => import("./pages/Subscribers/SubscriberManagement"), "subscriber-management");
const Subscription = lazyWithRetry(() => import("./pages/Subscription/Subscription"), "subscription");
const AdminSupportCenter = lazyWithRetry(() => import("./pages/Support/AdminSupportCenter"), "admin-support-center");
const LiveChat = lazyWithRetry(() => import("./pages/Support/LiveChat"), "live-chat");
const SupportDesk = lazyWithRetry(() => import("./pages/Support/SupportDesk"), "support-desk");
const SyllabusManagement = lazyWithRetry(() => import("./pages/Syllabus/SyllabusManagement"), "syllabus-management");

function PublicRouteFallback() {
  return (
    <div className="min-h-screen bg-[#F6F4F9] p-6 sm:p-10">
      <div className="max-w-6xl mx-auto space-y-6">
        <Skeleton className="h-12 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-3xl" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Skeleton className="h-44 rounded-2xl" />
          <Skeleton className="h-44 rounded-2xl" />
          <Skeleton className="h-44 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Toaster richColors position="top-center" />
      <AffiliateCouponListener />
      <AuthDrawer />
      <RouteErrorBoundary>
        <Suspense fallback={<PublicRouteFallback />}>
          <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/books" element={<Books />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/about" element={<About />} />
        <Route path="/media-press" element={<MediaPress />} />
        <Route path="/career" element={<Career />} />
        <Route path="/partnership" element={<Partnership />} />
        <Route path="/usage-policy" element={<UsagePolicy />} />
        <Route path="/payment-methods" element={<PaymentMethods />} />
        <Route path="/board-notes/:shareToken" element={<SmartboardPublicNote />} />
        <Route path="/termsandcondition" element={<Terms />} />
        <Route path="/terms" element={<Navigate to="/termsandcondition" replace />} />
        <Route path="/privacypolicy" element={<PrivacyPolicy />} />
        <Route path="/privacy-policy" element={<Navigate to="/privacypolicy" replace />} />
        <Route path="/privacy" element={<Navigate to="/privacypolicy" replace />} />
        <Route path="/affiliate" element={<AffiliateLanding />} />
        <Route path="/affiliate/register" element={<AffiliateRegister />} />
        <Route path="/affiliate/login" element={<AffiliateLogin />} />
        <Route
          path="/affiliate/dashboard"
          element={
            <RoleRouteGuard allowedRoles={["Affiliate"]}>
              <AffiliateDashboard />
            </RoleRouteGuard>
          }
        />
        <Route path="/login/*" element={<Login />} />
        <Route path="/signup/*" element={<Signup />} />

        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<Overview />} />

          <Route
            path="metadata-setup"
            element={
              <RoleRouteGuard
                allowedRoles={["Super Admin", "Admin", "Content Manager"]}
              >
                <MetadataSetup />
              </RoleRouteGuard>
            }
          />

          <Route
            path="staff"
            element={
              <RoleRouteGuard allowedRoles={["Super Admin", "Admin"]}>
                <StaffManagement />
              </RoleRouteGuard>
            }
          />

          <Route
            path="subscribers"
            element={
              <RoleRouteGuard allowedRoles={["Super Admin", "Admin"]}>
                <SubscriberManagement />
              </RoleRouteGuard>
            }
          />

          <Route
            path="syllabus"
            element={
              <RoleRouteGuard
                allowedRoles={["Super Admin", "Admin", "Content Manager"]}
              >
                <SyllabusManagement />
              </RoleRouteGuard>
            }
          />

          <Route
            path="academic-setup"
            element={
              <RoleRouteGuard allowedRoles={["Super Admin"]}>
                <AcademicSetup />
              </RoleRouteGuard>
            }
          />

          <Route
            path="subject-setup"
            element={
              <RoleRouteGuard allowedRoles={["Super Admin", "Admin"]}>
                <SubjectSetup />
              </RoleRouteGuard>
            }
          />

          <Route
            path="generate"
            element={
              <RoleRouteGuard allowedRoles={["Subscriber"]}>
                <Generator mode="auto" />
              </RoleRouteGuard>
            }
          />

          <Route
            path="create-question"
            element={
              <RoleRouteGuard allowedRoles={["Subscriber"]}>
                <Generator mode="manual" />
              </RoleRouteGuard>
            }
          />

          <Route
            path="smartboard"
            element={
              <RoleRouteGuard allowedRoles={["Super Admin", "Admin", "Subscriber"]}>
                <Smartboard />
              </RoleRouteGuard>
            }
          />

          <Route
            path="smartboard/:lessonId"
            element={
              <RoleRouteGuard allowedRoles={["Super Admin", "Admin", "Subscriber"]}>
                <Smartboard />
              </RoleRouteGuard>
            }
          />

          <Route
            path="board-question-bank"
            element={
              <RoleRouteGuard allowedRoles={["Subscriber"]}>
                <BoardQuestionBank />
              </RoleRouteGuard>
            }
          />

          <Route
            path="created-questions"
            element={
              <RoleRouteGuard
                allowedRoles={["Super Admin", "Admin", "Subscriber"]}
              >
                <CreatedQuestions />
              </RoleRouteGuard>
            }
          />

          <Route
            path="bank"
            element={
              <RoleRouteGuard
                allowedRoles={["Super Admin", "Admin", "Content Manager"]}
              >
                <QuestionBank />
              </RoleRouteGuard>
            }
          />

          <Route
            path="question-approval"
            element={
              <RoleRouteGuard
                allowedRoles={["Super Admin", "Admin", "Content Manager"]}
              >
                <QuestionApproval />
              </RoleRouteGuard>
            }
          />

          <Route
            path="question-reports"
            element={
              <RoleRouteGuard
                allowedRoles={["Super Admin", "Admin", "Content Manager"]}
              >
                <QuestionReports />
              </RoleRouteGuard>
            }
          />

          <Route
            path="my-questions"
            element={
              <RoleRouteGuard allowedRoles={["Question Creator"]}>
                <MyQuestions />
              </RoleRouteGuard>
            }
          />

          <Route
            path="add-question"
            element={
              <RoleRouteGuard allowedRoles={["Question Creator"]}>
                <AddQuestion />
              </RoleRouteGuard>
            }
          />

          <Route
            path="exams"
            element={
              <RoleRouteGuard allowedRoles={["Subscriber"]}>
                <Exams />
              </RoleRouteGuard>
            }
          />

          <Route
            path="class-routine"
            element={
              <RoleRouteGuard
                allowedRoles={["Subscriber", "Admin", "Super Admin"]}
              >
                <ClassRoutineList />
              </RoleRouteGuard>
            }
          />

          <Route
            path="class-routine/:routineId"
            element={
              <RoleRouteGuard
                allowedRoles={["Subscriber", "Admin", "Super Admin"]}
              >
                <ClassRoutineBuilder />
              </RoleRouteGuard>
            }
          />

          <Route
            path="omr/generate"
            element={
              <RoleRouteGuard allowedRoles={["Subscriber"]}>
                <OMRGeneratorPage />
              </RoleRouteGuard>
            }
          />

          <Route
            path="omr/tokens"
            element={
              <RoleRouteGuard allowedRoles={["Subscriber"]}>
                <OMRTokenPage />
              </RoleRouteGuard>
            }
          />

          <Route
            path="omr/evaluator"
            element={
              <RoleRouteGuard allowedRoles={["Subscriber"]}>
                <OMREvaluatorPage />
              </RoleRouteGuard>
            }
          />

          <Route
            path="omr"
            element={
              <RoleRouteGuard allowedRoles={["Subscriber"]}>
                <OMREvaluatorPage />
              </RoleRouteGuard>
            }
          />

          <Route
            path="institution"
            element={
              <RoleRouteGuard allowedRoles={["Subscriber"]}>
                <Institution />
              </RoleRouteGuard>
            }
          />

          <Route
            path="subscription"
            element={
              <RoleRouteGuard allowedRoles={["Subscriber"]}>
                <Subscription />
              </RoleRouteGuard>
            }
          />

          <Route path="payment/status" element={<PaymentStatus />} />

          <Route
            path="affiliates"
            element={
              <RoleRouteGuard allowedRoles={["Super Admin", "Admin"]}>
                <AdminAffiliates />
              </RoleRouteGuard>
            }
          />

          <Route
            path="campaign"
            element={
              <RoleRouteGuard allowedRoles={["Super Admin", "Admin"]}>
                <CampaignSettings />
              </RoleRouteGuard>
            }
          />

          <Route
            path="admin/pricing"
            element={
              <RoleRouteGuard allowedRoles={["Super Admin", "Admin"]}>
                <PricingManagement />
              </RoleRouteGuard>
            }
          />

          <Route
            path="admin/payments"
            element={
              <RoleRouteGuard allowedRoles={["Super Admin"]} strict>
                <PaymentMonitoring />
              </RoleRouteGuard>
            }
          />

          <Route
            path="questions"
            element={
              <RoleRouteGuard allowedRoles={["Subscriber"]}>
                <Questions />
              </RoleRouteGuard>
            }
          />

          <Route
            path="questions/select"
            element={
              <RoleRouteGuard allowedRoles={["Subscriber"]}>
                <QuestionSelect />
              </RoleRouteGuard>
            }
          />

          <Route
            path="questions/preview"
            element={
              <RoleRouteGuard allowedRoles={["Subscriber"]}>
                <QuestionPreview />
              </RoleRouteGuard>
            }
          />

          <Route
            path="pdf-protect"
            element={
              <RoleRouteGuard
                allowedRoles={["Super Admin", "Admin", "Subscriber"]}
              >
                <PdfProtect />
              </RoleRouteGuard>
            }
          />

          <Route
            path="live-chat"
            element={
              <RoleRouteGuard
                allowedRoles={[
                  "Super Admin",
                  "Admin",
                  "Content Manager",
                  "Question Creator",
                  "Support Team",
                  "Subscriber",
                ]}
              >
                <LiveChat />
              </RoleRouteGuard>
            }
          />

          <Route
            path="support"
            element={
              <RoleRouteGuard
                allowedRoles={[
                  "Super Admin",
                  "Admin",
                  "Content Manager",
                  "Question Creator",
                  "Support Team",
                  "Subscriber",
                ]}
              >
                <SupportDesk />
              </RoleRouteGuard>
            }
          />

          <Route
            path="support-management"
            element={
              <RoleRouteGuard
                allowedRoles={["Super Admin", "Admin", "Support Team"]}
              >
                <AdminSupportCenter />
              </RoleRouteGuard>
            }
          />

          <Route
            path="rewards"
            element={
              <RoleRouteGuard allowedRoles={["Subscriber"]}>
                <MyRewards />
              </RoleRouteGuard>
            }
          />

          <Route
            path="admin/rewards"
            element={
              <RoleRouteGuard allowedRoles={["Super Admin", "Admin"]}>
                <AdminRewards />
              </RoleRouteGuard>
            }
          />

          <Route path="profile" element={<Profile />} />

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
        </Suspense>
      </RouteErrorBoundary>
    </BrowserRouter>
  );
}
