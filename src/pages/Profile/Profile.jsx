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
  const { activeTab, setActiveTab, isSubscriber, isTeacher } = profile;

  const tabs = [
    {
      id: "info",
      label: "প্রোফাইল",
      icon: !isSubscriber || isTeacher ? GraduationCap : Landmark,
    },
    {
      id: "security",
      label: "নিরাপত্তা ও অ্যাকাউন্ট",
      icon: KeyRound,
    },
    {
      id: "subscriptions",
      label: "সাবস্ক্রিপশন",
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="space-y-6 w-full max-w-6xl mx-auto pb-10">
      {/* Page Header */}
      <div className="flex items-center gap-3.5 bg-glass-elevated backdrop-blur-xl p-4 sm:p-5 rounded-2xl border border-slate-200/50 shadow-soft">
        <div className="p-2.5 sm:p-3 bg-gradient-to-br from-[var(--purple-700)] to-[var(--purple-600)] text-white rounded-xl shadow-md shadow-purple-600/20 shrink-0">
          <UserCog className="size-5 sm:size-6" />
        </div>
        <div>
          <h1 className="text-base sm:text-2xl font-semibold text-slate-900 tracking-tight font-sans">
            প্রোফাইল সেটিংস
          </h1>
          <p className="text-[11px] sm:text-sm text-slate-500 font-bengali mt-0.5 font-normal">
            আপনার ব্যক্তিগত ও প্রাতিষ্ঠানিক তথ্য এবং অ্যাকাউন্ট নিরাপত্তা
            পরিচালনা করুন
          </p>
        </div>
      </div>

      {/* Tab Selector */}
      <div className="bg-slate-100/80 p-1.5 sm:p-2 rounded-2xl flex overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden border border-slate-200/60 shadow-inner">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 min-w-max py-2 sm:py-2.5 px-4 sm:px-2 rounded-xl text-xs sm:text-[15px] font-normal flex items-center justify-center gap-1.5 sm:gap-2 font-bengali cursor-pointer whitespace-nowrap border ${
                isActive
                  ? "bg-white text-[var(--purple-800)] border-purple-200/60"
                  : "bg-transparent text-slate-500 border-transparent hover:text-slate-800"
              }`}
            >
              <Icon
                className={`size-3.5 sm:size-4 shrink-0 ${isActive ? "text-[var(--purple-700)]" : "text-slate-400"}`}
              />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Contents (instant switch, no animation) */}
      {activeTab === "info" && <ProfileInfoTab profile={profile} />}

      {activeTab === "security" && <ProfileSecurityTab profile={profile} />}

      {activeTab === "subscriptions" && (
        <ProfileSubscriptionsTab profile={profile} />
      )}
    </div>
  );
}
