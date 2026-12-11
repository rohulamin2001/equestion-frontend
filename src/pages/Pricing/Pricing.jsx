import { useQuery } from "@tanstack/react-query";
import {
  BookOpen,
  ChevronRight,
  Grid,
  LayoutGrid,
  LayoutList,
  Loader2,
  Package,
  Sparkles,
  Tag,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { GENERATOR_CLASSES } from "../../constants/classes";
import { useUserContext } from "../../context/UserContext";
import { useAcademicConfig } from "../../hooks/useAcademicConfig";
import apiClient from "../../lib/apiClient";
import LandingFooter from "../Home/components/LandingFooter";
import LandingNavbar from "../Home/components/LandingNavbar";
import PricingCardGrid from "../Subscription/components/PricingCardGrid";
import {
  getAvailableVersions,
  getCategoryIcon,
  PACKAGE_CATEGORIES,
  SUBJECT_PRICE_BDT,
} from "../Subscription/constants/pricingConstants";

function LayoutModeToggle({ layoutMode, onChange }) {
  return (
    <div
      role="group"
      aria-label="লেআউট নির্বাচন করুন"
      className="inline-flex items-center gap-1 rounded-xl border border-slate-200/80 bg-slate-100/90 p-1 shadow-inner shrink-0"
    >
      <button
        type="button"
        onClick={() => onChange("card")}
        aria-label="কার্ড লেআউট"
        aria-pressed={layoutMode === "card"}
        title="কার্ড লেআউট"
        className={`inline-flex size-8 items-center justify-center rounded-lg transition-all cursor-pointer ${
          layoutMode === "card"
            ? "bg-[var(--purple-700)] text-white shadow-sm"
            : "text-slate-600 hover:bg-white/70 hover:text-slate-900"
        }`}
      >
        <LayoutGrid className="size-4" />
      </button>
      <button
        type="button"
        onClick={() => onChange("list")}
        aria-label="গ্রিড লেআউট"
        aria-pressed={layoutMode === "list"}
        title="গ্রিড লেআউট"
        className={`inline-flex size-8 items-center justify-center rounded-lg transition-all cursor-pointer ${
          layoutMode === "list"
            ? "bg-[var(--purple-700)] text-white shadow-sm"
            : "text-slate-600 hover:bg-white/70 hover:text-slate-900"
        }`}
      >
        <LayoutList className="size-4" />
      </button>
    </div>
  );
}

export default function Pricing() {
  const { userProfile, openAuthDrawer } = useUserContext();
  const { config } = useAcademicConfig();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("packages"); // 'packages' | 'subjects'
  const [layoutMode, setLayoutMode] = useState("card"); // 'card' | 'list'
  const [selectedCategory, setSelectedCategory] = useState("tutor");
  const [selectedVersion, setSelectedVersion] = useState("Bangla");
  const [selectedClass, setSelectedClass] = useState("Class 7");
  const [subjectVersionFilter, setSubjectVersionFilter] = useState("all");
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
    queryKey: ["publicSubjects", selectedClass],
    queryFn: async () => {
      const res = await apiClient.get("/subjects/public", {
        params: { className: selectedClass },
      });
      return res.data?.subjects || [];
    },
    enabled: activeTab === "subjects" && Boolean(selectedClass),
    staleTime: 5 * 60 * 1000,
  });

  const handleClassChange = (classValue) => {
    setSelectedClass(classValue);
    setSelectedSubjects([]);
  };

  const handleToggleSubject = (subId) => {
    setSelectedSubjects((prev) =>
      prev.includes(subId)
        ? prev.filter((id) => id !== subId)
        : [...prev, subId],
    );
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

  const activeSubjectVersionFilter =
    subjectVersionFilter === "all" ||
    availableVersions.some((v) => v.id === subjectVersionFilter)
      ? subjectVersionFilter
      : "all";

  const visibleSubjects =
    activeSubjectVersionFilter === "all"
      ? allSubjects
      : allSubjects.filter(
          (sub) => (sub.version || "Bangla") === activeSubjectVersionFilter,
        );

  const selectedClassLabel =
    GENERATOR_CLASSES.find((c) => c.value === selectedClass)?.label ||
    selectedClass;

  return (
    <div className="relative min-h-screen bg-background text-foreground font-bengali flex flex-col">
      {/* Subtle atmospheric glow & grid matching Home, Books & Contact */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden
      >
        <div
          className="absolute -top-32 left-1/2 size-[min(90vw,640px)] -translate-x-1/2 rounded-full blur-3xl opacity-75"
          style={{ background: "var(--landing-glow)" }}
        />
        <div
          className="absolute top-[35%] -right-24 size-[min(65vw,440px)] rounded-full blur-3xl opacity-55"
          style={{ background: "var(--landing-glow-soft)" }}
        />
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "linear-gradient(var(--landing-grid-color) 1px, transparent 1px), linear-gradient(90deg, var(--landing-grid-color) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
            maskImage:
              "radial-gradient(ellipse at top, black 25%, transparent 78%)",
          }}
        />
      </div>

      <div className="relative z-10 flex-1 flex flex-col">
        <LandingNavbar onLogin={() => openAuthDrawer("login")} />

        <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 pt-8 sm:pt-12 pb-16 space-y-8">
          {/* Hero Header */}
          <section className="text-center max-w-3xl mx-auto space-y-3.5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-50 border border-purple-200/80 text-purple-700 text-xs font-bold shadow-xs">
              <Sparkles className="size-3.5 text-purple-600" />
              <span>স্বচ্ছ ও সাশ্রয়ী প্রাইসিং</span>
            </div>

            <h1 className="text-2xl xs:text-3xl sm:text-4xl font-black text-slate-900 tracking-tight leading-snug">
              আপনার প্রয়োজন অনুযায়ী{" "}
              <span className="bg-gradient-to-r from-purple-700 via-fuchsia-600 to-indigo-600 bg-clip-text text-transparent">
                সেরা প্যাকেজ বেছে নিন
              </span>
            </h1>

            <p className="text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed">
              শিক্ষক, কোচিং সেন্টার ও শিক্ষা প্রতিষ্ঠানের জন্য রয়েছে বিভিন্ন
              আকর্ষণীয় প্যাকেজ এবং শ্রেণি ও বিষয়ভিত্তিক আলাদা সাবস্ক্রিপশন
              সুবিধা।
            </p>
          </section>

          {/* Main Switcher Tabs: Packages vs Subject-wise */}
          <div className="flex justify-center">
            <div
              role="tablist"
              aria-label="প্রাইসিং ধরন"
              className="bg-glass p-1.5 rounded-2xl border border-slate-200/80 shadow-sm flex gap-2 w-full max-w-md"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "packages"}
                onClick={() => setActiveTab("packages")}
                className={`flex-1 relative py-2.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  activeTab === "packages"
                    ? "bg-gradient-to-r from-purple-600 to-purple-800 text-white shadow-md shadow-purple-200"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Package className="size-4" />
                <span>প্যাকেজসমূহ</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "subjects"}
                onClick={() => setActiveTab("subjects")}
                className={`flex-1 relative py-2.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  activeTab === "subjects"
                    ? "bg-gradient-to-r from-purple-600 to-purple-800 text-white shadow-md shadow-purple-200"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Grid className="size-4" />
                <span>বিষয় বাছাই করুন</span>
              </button>
            </div>
          </div>

          {/* Tab 1: Packages List */}
          {activeTab === "packages" && (
            <div className="space-y-6">
              {/* Category Tabs */}
              <div className="flex flex-wrap items-center justify-center gap-2 max-w-4xl mx-auto">
                {PACKAGE_CATEGORIES.map((cat) => {
                  const Icon = getCategoryIcon(cat.id);
                  const isActive = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                        isActive
                          ? "bg-gradient-to-r from-purple-600 to-purple-800 text-white shadow-md shadow-purple-200"
                          : "text-slate-700 bg-white/75 border border-slate-200 hover:bg-white hover:border-purple-300 shadow-sm"
                      }`}
                    >
                      <Icon className="size-4" />
                      <span>{cat.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Version Switcher & Layout Mode Toggle */}
              <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
                {availableVersions.length > 0 ? (
                  <div className="flex gap-1.5 bg-slate-100/90 p-1.5 border border-slate-200/80 rounded-xl shadow-inner">
                    {availableVersions.map((ver) => {
                      const isActive = effectiveVersion === ver.id;
                      return (
                        <button
                          key={ver.id}
                          type="button"
                          onClick={() => setSelectedVersion(ver.id)}
                          className={`px-4 sm:px-6 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                            isActive
                              ? "bg-[var(--purple-700)] text-white shadow-sm"
                              : "text-slate-600 hover:text-slate-900"
                          }`}
                        >
                          <span>{ver.label}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div />
                )}

                <LayoutModeToggle
                  layoutMode={layoutMode}
                  onChange={setLayoutMode}
                />
              </div>

              {/* Filtered Packages Grid / List */}
              <div className="max-w-6xl mx-auto">
                <PricingCardGrid
                  packages={packages}
                  loading={loadingPackages}
                  selectedCategory={selectedCategory}
                  selectedVersion={effectiveVersion}
                  activeSubs={[]}
                  categoryIcon={getCategoryIcon(selectedCategory)}
                  isPurchasing={false}
                  onSelectPackage={handlePurchaseAction}
                  layoutMode={layoutMode}
                />
              </div>
            </div>
          )}

          {/* Tab 2: Subject-wise Selector Grid (matches Dashboard Subscription) */}
          {activeTab === "subjects" && (
            <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
              {/* Left: Class selection pane */}
              <div className="bg-glass p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-2 h-fit">
                <h2 className="text-sm font-semibold text-slate-800 pb-2.5 border-b border-slate-200/70 flex items-center gap-2">
                  <Tag className="size-4 text-primary" />
                  <span>শ্রেণি নির্বাচন করুন</span>
                </h2>
                {GENERATOR_CLASSES.map((cls) => (
                  <button
                    key={cls.value}
                    type="button"
                    onClick={() => handleClassChange(cls.value)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition flex items-center justify-between cursor-pointer ${
                      selectedClass === cls.value
                        ? "bg-purple-50 text-purple-700 border border-purple-200/60 shadow-sm"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span>{cls.label}</span>
                    <ChevronRight
                      className={`size-4 ${
                        selectedClass === cls.value
                          ? "text-primary"
                          : "text-slate-300"
                      }`}
                    />
                  </button>
                ))}
              </div>

              {/* Right: Subjects selection grid */}
              <div className="md:col-span-2 space-y-4">
                <div className="bg-glass p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 pb-3">
                    <h2 className="text-sm sm:text-base font-semibold text-slate-800 flex items-center gap-2">
                      <BookOpen className="size-4 text-primary" />
                      <span>{selectedClassLabel} - বিষয় তালিকা</span>
                    </h2>
                    <div className="flex items-center gap-3">
                      <p className="text-xs text-slate-500 font-medium">
                        প্রতিটি বিষয়ের মূল্য: {SUBJECT_PRICE_BDT}/- টাকা (১ বছর)
                      </p>
                      <LayoutModeToggle
                        layoutMode={layoutMode}
                        onChange={setLayoutMode}
                      />
                    </div>
                  </div>

                  {/* Version filter pills when multiple versions are active */}
                  {availableVersions.length > 1 && (
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSubjectVersionFilter("all")}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                          activeSubjectVersionFilter === "all"
                            ? "bg-[var(--purple-700)] text-white shadow-xs"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
                        }`}
                      >
                        সব ভার্সন
                      </button>
                      {availableVersions.map((ver) => (
                        <button
                          key={ver.id}
                          type="button"
                          onClick={() => setSubjectVersionFilter(ver.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                            activeSubjectVersionFilter === ver.id
                              ? "bg-[var(--purple-700)] text-white shadow-xs"
                              : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
                          }`}
                        >
                          {ver.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {subjectsLoading ? (
                    <div className="flex justify-center py-12">
                      <Loader2 className="size-7 animate-spin text-primary" />
                    </div>
                  ) : subjectsError ? (
                    <p className="text-xs sm:text-sm text-rose-500 py-8 text-center">
                      বিষয় তালিকা লোড করতে সমস্যা হয়েছে। অনুগ্রহ করে পরে আবার
                      চেষ্টা করুন।
                    </p>
                  ) : visibleSubjects.length === 0 ? (
                    <p className="text-xs sm:text-sm text-slate-400 py-8 text-center italic">
                      কোনো বিষয় পাওয়া যায়নি।
                    </p>
                  ) : (
                    <div
                      className={
                        layoutMode === "list"
                          ? "flex flex-col gap-2.5"
                          : "grid grid-cols-1 sm:grid-cols-2 gap-3"
                      }
                    >
                      {visibleSubjects.map((sub) => {
                        const isChecked = selectedSubjects.includes(sub._id);
                        return (
                          <button
                            key={sub._id}
                            type="button"
                            onClick={() => handleToggleSubject(sub._id)}
                            aria-pressed={isChecked}
                            className={`p-3.5 border rounded-xl flex items-center justify-between gap-3 text-left transition cursor-pointer select-none ${
                              isChecked
                                ? "border-purple-300 bg-purple-50/70 text-purple-800 shadow-sm"
                                : "border-slate-200 bg-white/75 hover:border-purple-200"
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                readOnly
                                tabIndex={-1}
                                aria-hidden="true"
                                className="size-4 rounded text-primary border-slate-300 accent-purple-600 shrink-0 pointer-events-none"
                              />
                              <div className="min-w-0">
                                <p className="text-xs sm:text-sm font-semibold text-slate-800 truncate">
                                  {sub.subjectName}
                                </p>
                                <p className="text-[11px] text-slate-400 mt-0.5 uppercase tracking-wider font-medium">
                                  {sub.version || "Bangla"} Version •{" "}
                                  {sub.subjectCode || "কোড নেই"}
                                </p>
                              </div>
                            </div>
                            <span className="shrink-0 rounded-lg bg-purple-50 border border-purple-200/60 px-2 py-1 text-[11px] font-bold text-purple-700">
                              ৳{SUBJECT_PRICE_BDT}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Selected Subjects Summary Bar */}
                {selectedSubjects.length > 0 && (
                  <div className="bg-gradient-to-r from-purple-600 to-purple-800 text-white p-5 rounded-2xl shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div>
                      <h3 className="text-xs font-semibold opacity-90">
                        নির্বাচনকৃত বিষয়: {selectedSubjects.length} টি
                      </h3>
                      <p className="text-xl font-bold mt-0.5">
                        মোট মূল্য: {selectedSubjects.length * SUBJECT_PRICE_BDT}{" "}
                        টাকা
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handlePurchaseAction}
                      className="bg-white text-purple-800 hover:bg-purple-50 transition px-6 py-2.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 shadow-md cursor-pointer"
                    >
                      <span>পেমেন্ট করুন ও সচল করুন</span>
                      <ChevronRight className="size-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>

        <LandingFooter />
      </div>
    </div>
  );
}
