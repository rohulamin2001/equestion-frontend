import {
  BadgeCheck,
  CreditCard,
  Database,
  ShieldAlert,
  Sparkles,
  UserCheck,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";

/**
 * Six 1-click workflow launcher tiles tailored for Super Admin & Admin operations.
 */
export default function AdminQuickActions({ isSuperAdmin = false }) {
  const actions = [
    {
      title: "প্রশ্ন অনুমোদন",
      subtitle: "পেন্ডিং রিভিউ কিউ",
      to: "/dashboard/question-approval",
      icon: BadgeCheck,
      accent: "text-[#900EB0] bg-purple-50 border-purple-200/70",
    },
    {
      title: "সাবস্ক্রাইবার",
      subtitle: "প্ল্যান ও ইউজার নিয়ন্ত্রণ",
      to: "/dashboard/subscribers",
      icon: UserCheck,
      accent: "text-indigo-600 bg-indigo-50 border-indigo-200/70",
    },
    {
      title: "প্রশ্নব্যাংক",
      subtitle: "অনুমোদিত প্রশ্ন ভান্ডার",
      to: "/dashboard/bank",
      icon: Database,
      accent: "text-emerald-600 bg-emerald-50 border-emerald-200/70",
    },
    {
      title: "প্যাকেজ ও ডিসকাউন্ট",
      subtitle: "মূল্য ও কুপন সেটআপ",
      to: "/dashboard/admin/pricing",
      icon: CreditCard,
      accent: "text-sky-600 bg-sky-50 border-sky-200/70",
    },
    {
      title: "সাপোর্ট হেল্পডেস্ক",
      subtitle: "টিকিট ও সমাধান কেন্দ্র",
      to: "/dashboard/support-management",
      icon: ShieldAlert,
      accent: "text-rose-600 bg-rose-50 border-rose-200/70",
    },
    isSuperAdmin
      ? {
          title: "স্টাফ ব্যবস্থাপনা",
          subtitle: "টিম ও রোল নিয়ন্ত্রণ",
          to: "/dashboard/staff",
          icon: Users,
          accent: "text-amber-600 bg-amber-50 border-amber-200/70",
        }
      : {
          title: "অ্যাফিলিয়েট প্রোগ্রাম",
          subtitle: "পেআউট ও পার্টনার",
          to: "/dashboard/affiliates",
          icon: Sparkles,
          accent: "text-amber-600 bg-amber-50 border-amber-200/70",
        },
  ];

  return (
    <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 font-bengali">
      {actions.map((action) => {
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
              <p className="text-[13px] lg:text-[15px] font-normal text-slate-800 group-hover:text-[#720A7B] leading-relaxed transition-colors">
                {action.title}
              </p>
              <p className="text-[11px] lg:text-[13px] font-normal text-slate-500 leading-normal mt-0.5">
                {action.subtitle}
              </p>
            </div>
          </Link>
        );
      })}
    </section>
  );
}
