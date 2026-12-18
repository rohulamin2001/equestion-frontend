import { useState } from "react";
import { MAIN_PRICING_TABS } from "../constants/pricingConstants";
import AcademicPackagesTab from "./AcademicPackagesTab";
import ClassPackagesTab from "./ClassPackagesTab";
import SubjectPackagesTab from "./SubjectPackagesTab";

const TAB_HEADER_COPY = {
  academic: {
    title: "আপনার প্রতিষ্ঠানের শ্রেণি অনুযায়ী সেরা প্যাকেজ বেছে নিন",
    subtitle:
      "প্রাইমারি থেকে উচ্চমাধ্যমিক — প্রতিটি স্তরের জন্য সাশ্রয়ী ও নমনীয় প্যাকেজ",
  },
  class: {
    title: "আপনার প্রতিষ্ঠানের শ্রেণি অনুযায়ী সেরা প্যাকেজ বেছে নিন",
    subtitle:
      "প্রাইমারি থেকে উচ্চমাধ্যমিক — প্রতিটি স্তরের জন্য সাশ্রয়ী ও নমনীয় প্যাকেজ",
  },
  subject: {
    title: "বিষয়ভিত্তিক প্যাকেজ ও কাস্টম বই বাছাই করুন",
    subtitle:
      "একক বিষয় নিন অথবা ভিন্ন ভিন্ন শ্রেণির পছন্দের বই টিক দিয়ে নিজের প্যাকেজ তৈরি করুন!",
  },
};

function getSectionBackgroundStyle(activeTab) {
  if (activeTab === "class") {
    return {
      background:
        "linear-gradient(90deg, var(--cls-grid-line) 1px, transparent 1px) 0 0 / 48px 48px, linear-gradient(var(--cls-grid-line) 1px, transparent 1px) 0 32px / 48px 48px, linear-gradient(120deg, var(--cls-bg-start), var(--primary-foreground) 45%, var(--cls-bg-end))",
    };
  }
  if (activeTab === "subject") {
    return {
      background:
        "linear-gradient(90deg, var(--prc-grid-line) 1px, transparent 1px) 0 0 / 48px 48px, linear-gradient(var(--prc-grid-line) 1px, transparent 1px) 0 0 / 48px 48px, linear-gradient(120deg, var(--subj-bg-start), var(--subj-bg-mid) 40%, var(--subj-bg-end))",
    };
  }
  return {
    background:
      "radial-gradient(ellipse 30% 45% at 0 0, var(--prc-glow-left), transparent), radial-gradient(ellipse 30% 40% at 100% 0, var(--prc-glow-right), transparent), linear-gradient(90deg, var(--prc-bg) 40%, transparent), repeating-linear-gradient(0deg, transparent 0 78px, var(--prc-grid-line) 0 80px), repeating-linear-gradient(90deg, transparent 0 78px, var(--prc-grid-line) 0 80px), var(--prc-bg)",
  };
}

export default function PricingExperience({
  packages = [],
  loadingPackages = false,
  availableVersions = [],
  effectiveVersion = "Bangla",
  onChangeVersion,
  activeSubs = [],
  allSubjects = [],
  subjectsLoading = false,
  subjectsError = false,
  selectedSubjectClass = "Class 6",
  onChangeSubjectClass,
  selectedSubjects = [],
  onToggleSubject,
  onRemoveSelectedSubject,
  isSubjectSubscribed,
  onSelectPackage,
  onCheckoutSubjectPacks,
  onCheckoutCustomSubjects,
  isPurchasing = false,
  activeTab: controlledActiveTab,
  onChangeTab,
}) {
  const [internalActiveTab, setInternalActiveTab] = useState("academic"); // 'academic' | 'class' | 'subject'
  const activeTab = controlledActiveTab || internalActiveTab;
  const setActiveTab = onChangeTab || setInternalActiveTab;

  const headerCopy = TAB_HEADER_COPY[activeTab] || TAB_HEADER_COPY.academic;

  const academicPackages = packages.filter(
    (pkg) =>
      pkg.category === "academic" &&
      (pkg.version || "Bangla") === effectiveVersion,
  );

  const classPackages = packages.filter(
    (pkg) =>
      pkg.category === "class" &&
      (pkg.version || "Bangla") === effectiveVersion,
  );

  const subjectPackages = packages.filter(
    (pkg) =>
      (pkg.category === "subject-pack" ||
        pkg.category === "teacher-subject") &&
      (pkg.version || "Bangla") === effectiveVersion,
  );

  return (
    <section
      className="relative overflow-hidden py-8 sm:py-11 text-center isolate"
      style={getSectionBackgroundStyle(activeTab)}
    >
      {/* Subtle Top-Left Warm Blob for Class Tab */}
      {activeTab === "class" && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-4 -z-10 size-[200px] rounded-full bg-[var(--cls-circle-bg)] blur-md opacity-55"
        />
      )}

      {/* Header */}
      <header className="mx-auto max-w-4xl px-1.5 min-[360px]:px-2 sm:px-4 pb-7">
        <div
          className="inline-block rounded-full border-2 border-transparent px-5 py-1.5 text-[14px] sm:text-[15px] font-bold text-[var(--prc-purple)]"
          style={{
            background:
              "linear-gradient(var(--prc-badge-bg), var(--prc-badge-bg)) padding-box, linear-gradient(90deg, var(--prc-badge-grad-start), var(--prc-badge-grad-end)) border-box",
          }}
        >
          ✨ NCTB ২০২৭–২০২৮ প্যাকেজ ও সাবস্ক্রিপশন
        </div>

        <h1 className="mt-4 text-2xl sm:text-3xl lg:text-[34px] font-extrabold leading-snug text-[var(--prc-purple)]">
          {headerCopy.title}
        </h1>

        <p className="mt-1.5 text-sm sm:text-[17px] text-[var(--prc-subtitle)]">
          {headerCopy.subtitle}
        </p>

        {/* Version Switcher (when multiple versions active in AcademicConfig) */}
        {availableVersions.length > 1 && (
          <div className="mt-5 flex justify-center">
            <div className="inline-flex flex-wrap gap-1.5 rounded-xl border border-[var(--landing-border-soft)] bg-[var(--primary-foreground)]/90 p-1 shadow-xs">
              {availableVersions.map((ver) => {
                const isActive = effectiveVersion === ver.id;
                return (
                  <button
                    key={ver.id}
                    type="button"
                    onClick={() => onChangeVersion(ver.id)}
                    className={`rounded-lg px-4 py-2 sm:px-5 text-sm sm:text-[15px] font-bold transition cursor-pointer ${
                      isActive
                        ? "bg-[var(--cls-purple)] text-[var(--primary-foreground)] shadow-xs"
                        : "text-[var(--cls-muted)] hover:text-[var(--cls-purple)]"
                    }`}
                  >
                    {ver.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 3 Main Tabs */}
        <div className="mt-6 flex justify-center">
          <nav
            role="tablist"
            aria-label="প্যাকেজ ধরন"
            className="inline-flex flex-nowrap items-center justify-center gap-0.5 sm:gap-1 max-w-full rounded-full border border-[var(--landing-border-soft)] bg-[var(--primary-foreground)] p-0.5 min-[360px]:p-1 sm:p-1.5 shadow-xs"
          >
            {MAIN_PRICING_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center justify-center whitespace-nowrap rounded-full px-2 py-2 text-[11px] min-[360px]:text-[12px] min-[380px]:px-2.5 min-[410px]:px-3 min-[410px]:text-[13px] sm:px-5 sm:py-2.5 sm:text-[14px] font-normal leading-none transition-colors cursor-pointer ${
                    isActive
                      ? "bg-[var(--landing-orange)] text-[var(--primary-foreground)]"
                      : "bg-transparent text-[var(--prc-tab-text)] hover:text-[var(--prc-purple)]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Tab Content */}
      {activeTab === "academic" && (
        <AcademicPackagesTab
          packages={academicPackages}
          loading={loadingPackages}
          activeSubs={activeSubs}
          isPurchasing={isPurchasing}
          onSelectPackage={onSelectPackage}
        />
      )}

      {activeTab === "class" && (
        <ClassPackagesTab
          packages={classPackages}
          loading={loadingPackages}
          activeSubs={activeSubs}
          isPurchasing={isPurchasing}
          onSelectPackage={onSelectPackage}
        />
      )}

      {activeTab === "subject" && (
        <SubjectPackagesTab
          subjectPackages={subjectPackages}
          loadingPackages={loadingPackages}
          activeSubs={activeSubs}
          allSubjects={allSubjects}
          subjectsLoading={subjectsLoading}
          subjectsError={subjectsError}
          selectedSubjectClass={selectedSubjectClass}
          onChangeSubjectClass={onChangeSubjectClass}
          selectedSubjects={selectedSubjects}
          onToggleSubject={onToggleSubject}
          onRemoveSelectedSubject={onRemoveSelectedSubject}
          isSubjectSubscribed={isSubjectSubscribed}
          onCheckoutSubjectPacks={onCheckoutSubjectPacks}
          onCheckoutCustomSubjects={onCheckoutCustomSubjects}
          isPurchasing={isPurchasing}
        />
      )}
    </section>
  );
}
