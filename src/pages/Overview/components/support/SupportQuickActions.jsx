import {
  Clock3,
  Headphones,
  HelpCircle,
  Mail,
  ShieldAlert,
} from "lucide-react";
import { Link } from "react-router-dom";

const SUPPORT_ACTIONS = [
  {
    title: "সাপোর্ট হেল্পডেস্ক",
    subtitle: "সকল টিকিট ও রিপ্লাই",
    to: "/dashboard/support-management",
    icon: ShieldAlert,
    accent: "text-[#900EB0] bg-purple-50 border-purple-200/70",
  },
  {
    title: "খোলা টিকিট কিউ",
    subtitle: "অপেক্ষমাণ গ্রাহক সহায়তা",
    to: "/dashboard/support-management?status=Open",
    icon: Clock3,
    accent: "text-rose-600 bg-rose-50 border-rose-200/70",
  },
  {
    title: "কন্টাক্ট মেসেজ",
    subtitle: "ওয়েবসাইট ইনকোয়ারি",
    to: "/dashboard/support-management?tab=contacts",
    icon: Mail,
    accent: "text-amber-600 bg-amber-50 border-amber-200/70",
  },
  {
    title: "লাইভ চ্যাট",
    subtitle: "তাৎক্ষণিক রিয়েল-টাইম চ্যাট",
    to: "/dashboard/live-chat",
    icon: Headphones,
    accent: "text-indigo-600 bg-indigo-50 border-indigo-200/70",
  },
  {
    title: "সাপোর্ট সেন্টার",
    subtitle: "টিকিট ওভারভিউ",
    to: "/dashboard/support",
    icon: HelpCircle,
    accent: "text-emerald-600 bg-emerald-50 border-emerald-200/70",
  },
];

/**
 * Five 1-click workflow launcher tiles for Support Team agents.
 */
export default function SupportQuickActions() {
  return (
    <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 font-bengali">
      {SUPPORT_ACTIONS.map((action) => {
        const IconComp = action.icon;
        return (
          <Link
            key={action.to}
            to={action.to}
            className="group rounded-2xl p-3.5 bg-white/85 hover:bg-white border border-slate-200/80 hover:border-purple-300/80 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-2.5"
          >
            <span
              className={`size-9 rounded-xl border flex items-center justify-center ${action.accent}`}
            >
              <IconComp className="size-4" />
            </span>
            <div>
              <p className="text-[13px] font-normal text-slate-800 group-hover:text-[#720A7B] leading-relaxed transition-colors">
                {action.title}
              </p>
              <p className="text-[11px] font-normal text-slate-500 leading-normal mt-0.5">
                {action.subtitle}
              </p>
            </div>
          </Link>
        );
      })}
    </section>
  );
}
