import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";
import RoleRouteGuard from "./components/RoleRouteGuard";
import AffiliateCouponListener from "./components/AffiliateCouponListener";
import AcademicSetup from "./pages/AcademicSetup/AcademicSetup";
import AffiliateLanding from "./pages/Affiliate/AffiliateLanding";
import AffiliateRegister from "./pages/Affiliate/AffiliateRegister";
import AffiliateLogin from "./pages/Affiliate/AffiliateLogin";
import AffiliateDashboard from "./pages/Affiliate/AffiliateDashboard";
import AdminAffiliates from "./pages/Affiliate/AdminAffiliates";
import AddQuestion from "./pages/AddQuestion/AddQuestion";
import BoardQuestionBank from "./pages/BoardQuestionBank/BoardQuestionBank";
import Books from "./pages/Books/Books";
import About from "./pages/Company/About";
import Career from "./pages/Company/Career";
import MediaPress from "./pages/Company/MediaPress";
import Partnership from "./pages/Company/Partnership";
import CampaignSettings from "./pages/Campaign/CampaignSettings";
import Contact from "./pages/Contact/Contact";
import DashboardLayout from "./pages/DashboardLayout/DashboardLayout";
import Exams from "./pages/Exams/Exams";
import Generator from "./pages/Generator/Generator";
import Home from "./pages/Home/Home";
import Institution from "./pages/Institution/Institution";
//login file
import CreatedQuestions from "./pages/CreatedQuestions/CreatedQuestions";
import Terms from "./pages/Legal/Terms";
import PrivacyPolicy from "./pages/Legal/PrivacyPolicy";
import UsagePolicy from "./pages/Legal/UsagePolicy";
import AuthDrawer from "./pages/Login/AuthDrawer";
import Login from "./pages/Login/Login";
import MetadataSetup from "./pages/MetadataSetup/MetadataSetup";
import MyQuestions from "./pages/MyQuestions/MyQuestions";
import NotFound from "./pages/NotFound/NotFound";
import OMREvaluatorPage from "./pages/OMREvaluation/OMREvaluatorPage";
import OMRGeneratorPage from "./pages/OMREvaluation/OMRGeneratorPage";
import OMRTokenPage from "./pages/OMREvaluation/OMRTokenPage";
import Overview from "./pages/Overview/Overview";
import PaymentMethods from "./pages/Payment/PaymentMethods";
import PaymentStatus from "./pages/Payment/PaymentStatus";
import Pricing from "./pages/Pricing/Pricing";
import PricingManagement from "./pages/PricingManagement/PricingManagement";
import Profile from "./pages/Profile/Profile";
import PdfProtect from "./pages/PdfProtect/PdfProtect";
import QuestionApproval from "./pages/QuestionApproval/QuestionApproval";
import QuestionBank from "./pages/QuestionBank/QuestionBank";
import QuestionPreview from "./pages/Questions/QuestionPreview";
import Questions from "./pages/Questions/Questions";
import QuestionSelect from "./pages/Questions/QuestionSelect";
import Signup from "./pages/Signup/Signup";
import Smartboard from "./pages/Smartboard/Smartboard";
import SmartboardPublicNote from "./pages/Smartboard/SmartboardPublicNote";
import StaffManagement from "./pages/Staff/StaffManagement";
import SubjectSetup from "./pages/SubjectSetup/SubjectSetup";
import SubscriberManagement from "./pages/Subscribers/SubscriberManagement";
import Subscription from "./pages/Subscription/Subscription";
import AdminSupportCenter from "./pages/Support/AdminSupportCenter";
import LiveChat from "./pages/Support/LiveChat";
import SupportDesk from "./pages/Support/SupportDesk";
import SyllabusManagement from "./pages/Syllabus/SyllabusManagement";

export default function App() {
  return (
    <BrowserRouter>
      <Toaster richColors position="top-center" />
      <AffiliateCouponListener />
      <AuthDrawer />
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

          <Route path="profile" element={<Profile />} />

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
