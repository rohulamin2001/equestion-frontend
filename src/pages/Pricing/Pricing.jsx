import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useUserContext } from "../../context/UserContext";
import { useAcademicConfig } from "../../hooks/useAcademicConfig";
import apiClient from "../../lib/apiClient";
import LandingFooter from "../Home/components/LandingFooter";
import LandingNavbar from "../Home/components/LandingNavbar";
import PricingExperience from "../Subscription/components/PricingExperience";
import { getAvailableVersions } from "../Subscription/constants/pricingConstants";

export default function Pricing() {
  const { userProfile, openAuthDrawer } = useUserContext();
  const { config } = useAcademicConfig();
  const navigate = useNavigate();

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
      </main>

      <LandingFooter />
    </div>
  );
}
