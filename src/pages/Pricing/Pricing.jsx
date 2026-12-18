import { useQuery } from "@tanstack/react-query";
import { BookOpen } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { useUserContext } from "../../context/UserContext";
import { useAcademicConfig } from "../../hooks/useAcademicConfig";
import apiClient from "../../lib/apiClient";
import LandingFooter from "../Home/components/LandingFooter";
import LandingNavbar from "../Home/components/LandingNavbar";
import PricingExperience from "../Subscription/components/PricingExperience";
import {
  getAvailableVersions,
  MAIN_PRICING_TABS,
} from "../Subscription/constants/pricingConstants";

export default function Pricing() {
  const { userProfile, openAuthDrawer } = useUserContext();
  const { config } = useAcademicConfig();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const tabParam = searchParams.get("tab");
  const activeTab = MAIN_PRICING_TABS.some((t) => t.id === tabParam)
    ? tabParam
    : "academic";

  const handleTabChange = (nextTab) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set("tab", nextTab);
        return next;
      },
      { replace: true },
    );
  };

  const [selectedVersion, setSelectedVersion] = useState("Bangla");
  const [selectedSubjectClass, setSelectedSubjectClass] = useState("Class 6");
  const [selectedSubjects, setSelectedSubjects] = useState([]);

  const { data: packagesData, isLoading: loadingPackages } = useQuery({
    queryKey: ["publicPackages"],
    queryFn: async () => {
      const res = await apiClient.get("/subscriptions/packages");
      return {
        packages: res.data?.packages || [],
        activeVersions: res.data?.activeVersions || [],
      };
    },
    staleTime: 5 * 60 * 1000,
  });

  const packages = packagesData?.packages || [];
  const availableVersions = getAvailableVersions(
    config,
    packagesData?.activeVersions,
  );
  const effectiveVersion = availableVersions.some(
    (v) => v.id === selectedVersion,
  )
    ? selectedVersion
    : (availableVersions[0]?.id ?? "Bangla");

  const {
    data: allSubjects = [],
    isLoading: subjectsLoading,
    isError: subjectsError,
  } = useQuery({
    queryKey: ["publicSubjects", selectedSubjectClass, effectiveVersion],
    queryFn: async () => {
      const params = { version: effectiveVersion };
      if (selectedSubjectClass && selectedSubjectClass !== "all") {
        params.className = selectedSubjectClass;
      }
      const res = await apiClient.get("/subjects/public", { params });
      return res.data?.subjects || [];
    },
    staleTime: 5 * 60 * 1000,
  });

  const handleChangeVersion = (verId) => {
    setSelectedVersion(verId);
    setSelectedSubjects([]);
  };

  const handleToggleSubject = (subObj) => {
    setSelectedSubjects((prev) =>
      prev.some((s) => s._id === subObj._id)
        ? prev.filter((s) => s._id !== subObj._id)
        : [...prev, subObj],
    );
  };

  const handleRemoveSelectedSubject = (subId) => {
    setSelectedSubjects((prev) => prev.filter((s) => s._id !== subId));
  };

  const handlePurchaseAction = () => {
    if (userProfile) {
      navigate(
        userProfile.role === "Affiliate"
          ? "/affiliate/dashboard"
          : userProfile.role === "Subscriber"
            ? "/dashboard/subscription"
            : "/dashboard",
      );
      return;
    }
    toast.info("প্যাকেজটি ক্রয় করতে অনুগ্রহ করে রেজিস্টার অথবা লগইন করুন।", {
      duration: 3500,
    });
    openAuthDrawer("register");
  };

  return (
    <div className="landing-font-scope relative min-h-screen bg-background text-foreground font-bengali flex flex-col">
      <LandingNavbar onLogin={() => openAuthDrawer("login")} />

      <main className="flex-1">
        <PricingExperience
          activeTab={activeTab}
          onChangeTab={handleTabChange}
          packages={packages}
          loadingPackages={loadingPackages}
          availableVersions={availableVersions}
          effectiveVersion={effectiveVersion}
          onChangeVersion={handleChangeVersion}
          activeSubs={[]}
          allSubjects={allSubjects}
          subjectsLoading={subjectsLoading}
          subjectsError={subjectsError}
          selectedSubjectClass={selectedSubjectClass}
          onChangeSubjectClass={setSelectedSubjectClass}
          selectedSubjects={selectedSubjects}
          onToggleSubject={handleToggleSubject}
          onRemoveSelectedSubject={handleRemoveSelectedSubject}
          isSubjectSubscribed={() => false}
          onSelectPackage={handlePurchaseAction}
          onCheckoutSubjectPacks={handlePurchaseAction}
          onCheckoutCustomSubjects={handlePurchaseAction}
          isPurchasing={false}
        />

        <div className="bg-[var(--prc-bg)] border-t border-[var(--landing-card-border)] px-4 sm:px-6 py-6">
          <div className="mx-auto max-w-[1220px] flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-[var(--landing-border-soft)] bg-[var(--primary-foreground)] px-5 py-4 shadow-xs">
            <div className="flex items-center gap-3 text-center sm:text-left">
              <span className="hidden sm:grid size-10 shrink-0 place-items-center rounded-xl bg-[var(--subj-badge-bg)] text-[var(--prc-purple)]">
                <BookOpen className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm sm:text-base font-bold text-[var(--prc-purple)]">
                  এনসিটিবির সকল পাঠ্যবই অনলাইনে পড়ুন ও ডাউনলোড করুন
                </p>
                <p className="text-xs sm:text-sm text-[var(--prc-muted)]">
                  প্যাকেজ নেওয়ার আগে শ্রেণি ও বিভাগ অনুযায়ী সম্পূর্ণ এনসিটিবি বইয়ের তালিকা দেখে নিন।
                </p>
              </div>
            </div>

            <Link
              to="/books"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[var(--prc-purple)] px-5 py-2.5 text-sm font-bold text-[var(--primary-foreground)] transition hover:brightness-110"
            >
              <BookOpen className="size-4" aria-hidden="true" />
              <span>এনসিটিবির সকল বই →</span>
            </Link>
          </div>
        </div>
      </main>

      <LandingFooter />
    </div>
  );
}
