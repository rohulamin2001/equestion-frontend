import SubscriberRewardBanner from "@/pages/Rewards/components/SubscriberRewardBanner";
import {
  GraduationCap,
  KeyRound,
  Landmark,
  ShieldCheck,
  UserCog,
} from "lucide-react";
import ProfileInfoTab from "./components/ProfileInfoTab";
import ProfileSecurityTab from "./components/ProfileSecurityTab";
import ProfileSubscriptionsTab from "./components/ProfileSubscriptionsTab";
import { useProfile } from "./hook/useProfile";

export default function Profile() {
  const profile = useProfile();
  const {
    activeTab,
    setActiveTab,
    isSubscriber,
    canViewSubscriptionsTab,
    isTeacher,
  } = profile;

  const tabs = [
    {
      id: "info",
      label: "প্রোফাইল",
      shortLabel: "প্রোফাইল",
      icon: !isSubscriber || isTeacher ? GraduationCap : Landmark,
    },
    {
      id: "security",
      label: "নিরাপত্তা ও অ্যাকাউন্ট",
      shortLabel: "নিরাপত্তা",
      icon: KeyRound,
    },
    ...(canViewSubscriptionsTab
      ? [
          {
            id: "subscriptions",
            label: "সাবস্ক্রিপশন",
            shortLabel: "সাবস্ক্রিপশন",
            icon: ShieldCheck,
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-4 sm:space-y-6 w-full max-w-6xl mx-auto pb-10">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-3.5 bg-glass-elevated backdrop-blur-xl p-4 sm:p-5 rounded-2xl border border-slate-200/50 shadow-soft">
        <div className="flex items-center gap-3 sm:gap-3.5 min-w-0">
          <div className="p-2.5 sm:p-3 bg-gradient-to-br from-[var(--purple-700)] to-[var(--purple-600)] text-white rounded-xl shadow-md shadow-purple-600/20 shrink-0">
            <UserCog className="size-5 sm:size-6" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base sm:text-2xl font-semibold text-slate-900 tracking-tight font-sans">
              প্রোফাইল সেটিংস
            </h1>
            <p className="text-[11px] sm:text-sm text-slate-500 font-bengali mt-0.5 font-normal">
              আপনার ব্যক্তিগত ও প্রাতিষ্ঠানিক তথ্য এবং অ্যাকাউন্ট নিরাপত্তা
              পরিচালনা করুন
            </p>
          </div>
        </div>
        {isSubscriber && <SubscriberRewardBanner compact />}
      </div>

      {/* Tab Selector */}
      <div
        role="tablist"
        aria-label="প্রোফাইল সেটিংস ট্যাব"
        className={`bg-white px-1.5 sm:px-4 pt-1.5 sm:pt-2 rounded-2xl grid gap-1 sm:gap-2 border border-slate-200 ${
          tabs.length === 3 ? "grid-cols-3" : "grid-cols-2"
        }`}
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`relative w-full min-w-0 py-2 sm:py-3 px-1.5 sm:px-5 rounded-t-xl text-[11px] sm:text-[15px] leading-tight flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2.5 font-bengali cursor-pointer text-center ${
                isActive
                  ? "bg-purple-50/70 text-[var(--purple-800)] font-medium"
                  : "bg-transparent text-slate-600 font-normal hover:bg-slate-50 hover:text-[var(--purple-800)]"
              }`}
            >
              <span
                className={`size-6 sm:size-8 rounded-lg flex items-center justify-center shrink-0 ${
                  isActive
                    ? "bg-[var(--purple-700)] text-white"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                <Icon className="size-3.5 sm:size-4" />
              </span>
              <span className="sm:hidden truncate max-w-full">
                {tab.shortLabel}
              </span>
              <span className="hidden sm:inline whitespace-nowrap">
                {tab.label}
              </span>
              {isActive && (
                <span className="absolute bottom-0 inset-x-2 sm:inset-x-3 h-[3px] rounded-t-full bg-[var(--purple-700)]" />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Contents (instant switch, no animation) */}
      {activeTab === "info" && <ProfileInfoTab profile={profile} />}

      {activeTab === "security" && <ProfileSecurityTab profile={profile} />}

      {canViewSubscriptionsTab && activeTab === "subscriptions" && (
        <ProfileSubscriptionsTab profile={profile} />
      )}
    </div>
  );
}
