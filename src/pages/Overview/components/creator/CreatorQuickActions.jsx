import {
  CheckCircle2,
  CircleX,
  FolderOpen,
  Headphones,
  PlusCircle,
} from "lucide-react";
import { Link } from "react-router-dom";

const CREATOR_ACTIONS = [
  {
    title: "নতুন প্রশ্ন যোগ",
    subtitle: "MCQ, সৃজনশীল ও সাধারণ",
    to: "/dashboard/add-question",
    icon: PlusCircle,
    accent: "text-[#900EB0] bg-purple-50 border-purple-200/70",
  },
  {
    title: "আমার তৈরি প্রশ্ন",
    subtitle: "সব প্রশ্ন ও ফোল্ডার ভিউ",
    to: "/dashboard/my-questions",
    icon: FolderOpen,
    accent: "text-indigo-600 bg-indigo-50 border-indigo-200/70",
  },
  {
    title: "সংশোধনযোগ্য প্রশ্ন",
    subtitle: "বাতিল হওয়া প্রশ্ন এডিট",
    to: "/dashboard/my-questions?status=Rejected",
    icon: CircleX,
    accent: "text-rose-600 bg-rose-50 border-rose-200/70",
  },
  {
    title: "অনুমোদিত প্রশ্ন",
    subtitle: "ব্যাংকে যুক্ত হওয়া প্রশ্ন",
    to: "/dashboard/my-questions?status=Approved",
    icon: CheckCircle2,
    accent: "text-emerald-600 bg-emerald-50 border-emerald-200/70",
  },
  {
    title: "সাপোর্ট ও লাইভ চ্যাট",
    subtitle: "টিমের সাথে যোগাযোগ",
    to: "/dashboard/support",
    icon: Headphones,
    accent: "text-amber-600 bg-amber-50 border-amber-200/70",
  },
];

/**
 * Five 1-click workflow launcher tiles for Question Creator daily tasks.
 */
export default function CreatorQuickActions() {
  return (
    <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 font-bengali">
      {CREATOR_ACTIONS.map((action) => {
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
