import { useEffect, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useUserContext } from "../../context/UserContext";
import apiClient from "../../lib/apiClient";
import AffiliateCallout from "./components/AffiliateCallout";
import AllInOneEcosystemSection from "./components/AllInOneEcosystemSection";
import CampaignPopupModal from "./components/CampaignPopupModal";
import ComparisonSavingsSection from "./components/ComparisonSavingsSection";
import CTASection from "./components/CTASection";
import CurriculumCoverageSection from "./components/CurriculumCoverageSection";
import FAQSection from "./components/FAQSection";
import HeroSection from "./components/HeroSection";
import LandingFooter from "./components/LandingFooter";
import LandingNavbar from "./components/LandingNavbar";
import OMRSection from "./components/OMRSection";
import OnlineExamSection from "./components/OnlineExamSection";
import PartnersCoverageSection from "./components/PartnersCoverageSection";
import PlatformSection from "./components/PlatformSection";
import QuestionGeneratorSection from "./components/QuestionGeneratorSection";
import QuickWorkflowSection from "./components/QuickWorkflowSection";
import SmartFeaturesSection from "./components/SmartFeaturesSection";
import TargetUsers from "./components/TargetUsers";
import TemplateShowcaseSection from "./components/TemplateShowcaseSection";
import TopAnnouncementBanner from "./components/TopAnnouncementBanner";
import TrustSection from "./components/TrustSection";
import WorkflowSection from "./components/WorkflowSection";

export default function Home() {
  const { userProfile, openAuthDrawer } = useUserContext();
  const { hash } = useLocation();
  const navigate = useNavigate();
  const [campaignSettings, setCampaignSettings] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const fetchCampaigns = async () => {
      try {
        const res = await apiClient.get("/campaigns/public");
        if (isMounted && res.data?.success && res.data?.settings) {
          setCampaignSettings(res.data.settings);
        }
      } catch (e) {
        console.error("Public campaign fetch error:", e);
      }
    };
    fetchCampaigns();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!hash) return;
    if (hash === "#pricing") {
      navigate("/pricing", { replace: true });
      return;
    }
    const el = document.querySelector(hash);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [hash, navigate]);

  // Only redirect regular Subscribers, Admins, and Staff to their dashboard
  // Allow Affiliates and guests to view the Home landing page freely
  if (userProfile && userProfile.role !== "Affiliate") {
    return <Navigate to="/dashboard" replace />;
  }

  const scrollToFeatures = () => {
    document.querySelector("#platform")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const onSubscribe = () => openAuthDrawer("register");
  const onLogin = () => openAuthDrawer("login");

  return (
    <div className="relative min-h-screen bg-background text-foreground font-sans">
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden
      >
        <div
          className="absolute -top-32 left-1/2 size-[min(90vw,640px)] -translate-x-1/2 rounded-full blur-3xl opacity-80"
          style={{ background: "var(--landing-glow)" }}
        />
        <div
          className="absolute top-[28%] -left-24 size-[min(70vw,420px)] rounded-full blur-3xl opacity-70"
          style={{ background: "var(--landing-glow-soft)" }}
        />
        <div
          className="absolute top-[55%] -right-20 size-[min(75vw,480px)] rounded-full blur-3xl opacity-60"
          style={{ background: "var(--landing-glow)" }}
        />
        <div
          className="absolute bottom-[12%] left-1/3 size-[min(60vw,380px)] rounded-full blur-3xl opacity-50"
          style={{ background: "var(--landing-glow-soft)" }}
        />
        <div
          className="absolute inset-0 opacity-35"
          style={{
            backgroundImage:
              "linear-gradient(var(--landing-grid-color) 1px, transparent 1px), linear-gradient(90deg, var(--landing-grid-color) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
            maskImage:
              "radial-gradient(ellipse at center, black 25%, transparent 78%)",
          }}
        />
      </div>

      <div className="relative z-10">
        <TopAnnouncementBanner banner={campaignSettings?.topBanner} />
        <LandingNavbar onLogin={onLogin} />
        <main className="overflow-x-hidden">
          <HeroSection onDemo={scrollToFeatures} onSubscribe={onSubscribe} />
          <QuickWorkflowSection />
          <AllInOneEcosystemSection onSubscribe={onSubscribe} />
          <PartnersCoverageSection onDemo={scrollToFeatures} />
          <SmartFeaturesSection onSubscribe={onSubscribe} />
          <CurriculumCoverageSection />
          <PlatformSection onStart={onSubscribe} />
          <QuestionGeneratorSection onStart={onSubscribe} />
          <TemplateShowcaseSection onStart={onSubscribe} />
          <ComparisonSavingsSection onStart={onSubscribe} />
          <OMRSection />
          <OnlineExamSection />
          <WorkflowSection />
          <TargetUsers />
          <TrustSection />
          <FAQSection />
          <AffiliateCallout />
          <CTASection onDemo={scrollToFeatures} onSubscribe={onSubscribe} />
        </main>
        <LandingFooter />
      </div>
      <CampaignPopupModal modal={campaignSettings?.popupModal} />
    </div>
  );
}
