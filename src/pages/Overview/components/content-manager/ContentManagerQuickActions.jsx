import {
  BadgeCheck,
  BookOpen,
  Database,
  Headphones,
  Sliders,
} from "lucide-react";
import { Link } from "react-router-dom";

const CONTENT_MANAGER_ACTIONS = [
  {
    title: "প্রশ্ন অনুমোদন",
    subtitle: "পেন্ডিং ও রিভিউ কিউ",
    to: "/dashboard/question-approval",
    icon: BadgeCheck,
    accent: "text-[#900EB0] bg-purple-50 border-purple-200/70",
  },
  {
    title: "প্রশ্নব্যাংক",
    subtitle: "অনুমোদিত প্রশ্ন পরিদর্শন",
    to: "/dashboard/bank",
    icon: Database,
    accent: "text-emerald-600 bg-emerald-50 border-emerald-200/70",
  },
  {
    title: "সিলেবাস ব্যবস্থাপনা",
    subtitle: "বিষয়, অধ্যায় ও টপিক",
    to: "/dashboard/syllabus",
    icon: BookOpen,
    accent: "text-indigo-600 bg-indigo-50 border-indigo-200/70",
  },
  {
    title: "মেটাডাটা সেটআপ",
    subtitle: "বোর্ড, সাল, স্কুল ও ট্যাগ",
    to: "/dashboard/metadata-setup",
    icon: Sliders,
    accent: "text-sky-600 bg-sky-50 border-sky-200/70",
  },
  {
    title: "সাপোর্ট ও লাইভ চ্যাট",
    subtitle: "টিমের সাথে সমন্বয়",
    to: "/dashboard/support",
    icon: Headphones,
    accent: "text-amber-600 bg-amber-50 border-amber-200/70",
  },
];

/**
 * Five 1-click workflow launcher tiles tailored for Content Manager daily work.
 */
export default function ContentManagerQuickActions() {
  return (
    <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 font-bengali">
      {CONTENT_MANAGER_ACTIONS.map((action) => {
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
