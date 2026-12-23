import {
  CreditCard,
  FolderOpen,
  Library,
  Presentation,
  Printer,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";

const QUICK_ACTIONS = [
  {
    title: "১ ক্লিকে প্রশ্ন তৈরি",
    subtitle: "দ্রুত নতুন প্রশ্নসেট",
    to: "/dashboard/generate",
    icon: Sparkles,
    accent: "text-[#900EB0] bg-purple-50 border-purple-200/70",
  },
  {
    title: "নতুন স্মার্টবোর্ড",
    subtitle: "লাইভ ক্লাস ও স্লাইড",
    to: "/dashboard/smartboard",
    icon: Presentation,
    accent: "text-indigo-600 bg-indigo-50 border-indigo-200/70",
  },
  {
    title: "ওএমআর তৈরি ও স্ক্যান",
    subtitle: "উত্তরপত্র মূল্যায়ন",
    to: "/dashboard/omr/evaluator",
    icon: Printer,
    accent: "text-emerald-600 bg-emerald-50 border-emerald-200/70",
  },
  {
    title: "তৈরিকৃত প্রশ্ন",
    subtitle: "সংগ্রহশালা ও প্রিন্ট",
    to: "/dashboard/created-questions",
    icon: FolderOpen,
    accent: "text-purple-700 bg-purple-50 border-purple-200/70",
  },
  {
    title: "বোর্ড প্রশ্ন ব্যাংক",
    subtitle: "বোর্ড প্রশ্ন আর্কাইভ",
    to: "/dashboard/board-question-bank",
    icon: Library,
    accent: "text-amber-600 bg-amber-50 border-amber-200/70",
  },
  {
    title: "সাবস্ক্রিপশন ও প্যাকেজ",
    subtitle: "প্যাকেজ ও মেয়াদ",
    to: "/dashboard/subscription",
    icon: CreditCard,
    accent: "text-sky-600 bg-sky-50 border-sky-200/70",
  },
];

/**
 * Six 1-click workflow launcher tiles tailored for Subscriber daily tasks.
 */
export default function SubscriberQuickActions() {
  return (
    <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 font-bengali">
      {QUICK_ACTIONS.map((action) => {
        const IconComp = action.icon;
        return (
          <Link
            key={action.to}
            to={action.to}
            className="group rounded-2xl p-3.5 bg-white/85 hover:bg-white border border-slate-200/80 hover:border-purple-300/80 shadow-2xs hover:shadow-sm hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-2.5"
          >
            <span
              className={`size-9 rounded-xl border flex items-center justify-center ${action.accent}`}
            >
              <IconComp className="size-4.5" />
            </span>
            <div>
              <p className="text-sm sm:text-[15px] font-normal text-slate-800 group-hover:text-[#720A7B] leading-relaxed transition-colors">
                {action.title}
              </p>
              <p className="text-xs sm:text-[13px] font-normal text-slate-500 leading-normal mt-0.5">
                {action.subtitle}
              </p>
            </div>
          </Link>
        );
      })}
    </section>
  );
}
