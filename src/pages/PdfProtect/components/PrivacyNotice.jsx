import { HelpCircle, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

export default function PrivacyNotice() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="bg-glass p-5 rounded-2xl border border-black/[0.05] backdrop-blur-md shadow-sm space-y-2">
        <div className="flex items-center gap-2 text-[#900EB0]">
          <ShieldCheck className="size-5 shrink-0" />
          <h3 className="text-sm sm:text-base font-bold text-slate-800">
            আপনার Privacy আমাদের কাছে গুরুত্বপূর্ণ
          </h3>
        </div>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          PDF সুরক্ষিত করার জন্য আপনার ফাইল বা আপনার সেট করা password স্মার্ট
          প্রশ্নব্যাংকের সার্ভারে সংরক্ষণ করা হয় না। পুরো প্রক্রিয়াটি আপনার
          ব্রাউজারেই সম্পন্ন হয়।
        </p>
      </div>

      <div className="bg-glass p-5 rounded-2xl border border-black/[0.05] backdrop-blur-md shadow-sm space-y-2">
        <div className="flex items-center gap-2 text-amber-600">
          <HelpCircle className="size-5 shrink-0" />
          <h3 className="text-sm sm:text-base font-bold text-slate-800">
            Password ভুলে গেছেন?
          </h3>
        </div>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          নিরাপত্তার কারণে স্মার্ট প্রশ্নব্যাংক আপনার সেট করা Password সংরক্ষণ
          করে না এবং সেটি উদ্ধার করতে পারে না। Password ভুলে গেলে আপনার Original
          PDF ব্যবহার করে নতুন Password দিয়ে আবার সুরক্ষিত করুন। তাই Password
          নিরাপদ স্থানে সংরক্ষণ করুন।
        </p>
        <div className="pt-1 flex flex-wrap gap-2">
          <Link
            to="/dashboard/support"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#900EB0]/10 hover:bg-[#900EB0]/15 text-[#720A7B] text-xs font-bold transition"
          >
            স্মার্ট প্রশ্নব্যাংক সাপোর্টে যোগাযোগ করুন
          </Link>
          <Link
            to="/dashboard/live-chat"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/80 hover:bg-white border border-slate-200 text-slate-700 text-xs font-semibold transition"
          >
            লাইভ চ্যাট
          </Link>
        </div>
      </div>
    </div>
  );
}
