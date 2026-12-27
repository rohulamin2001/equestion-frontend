import {
  ArrowUpRight,
  BookOpen,
  FileText,
  Headphones,
  Presentation,
  ScanLine,
  Sliders,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  formatBanglaCurrency,
  toBanglaDigits,
} from "../../hook/useAdminDashboard";

/**
 * Bottom 3-column operational cards covering Affiliates/Payouts,
 * Platform Usage (Sets/Smartboard/OMR), and Support & System Setup.
 */
export default function PlatformOperationsRow({
  operations = {},
  isSuperAdmin = false,
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5 font-bengali">
      {/* Card 1: Affiliates & Payouts */}
      <div className="bg-white/85 backdrop-blur-md border border-slate-200/80 rounded-3xl p-4 sm:p-6 shadow-sm space-y-4 flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="size-9 rounded-xl bg-amber-50 text-amber-600 border border-amber-200/70 flex items-center justify-center shrink-0">
                <Wallet className="size-4" />
              </span>
              <div className="min-w-0">
                <h2 className="text-sm lg:text-base font-semibold text-slate-800 truncate">
                  অ্যাফিলিয়েট ও পেআউট
                </h2>
                <p className="text-xs lg:text-sm text-slate-500">পার্টনার ও উত্তোলন অনুরোধ</p>
              </div>
            </div>
            <Link
              to="/dashboard/affiliates"
              className="text-xs lg:text-sm text-[#720A7B] hover:underline inline-flex items-center gap-0.5 whitespace-nowrap shrink-0"
            >
              পরিচালনা <ArrowUpRight className="size-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/70">
              <p className="text-[11px] lg:text-xs text-slate-500">সক্রিয় অ্যাফিলিয়েট</p>
              <p className="text-lg lg:text-xl font-semibold text-slate-800 mt-0.5">
                {toBanglaDigits(operations?.activeAffiliatesCount ?? 0)} জন
              </p>
            </div>
            <div className="p-3 rounded-2xl bg-purple-50/70 border border-purple-200/70">
              <p className="text-[11px] lg:text-xs text-[#720A7B]">পেন্ডিং আবেদন</p>
              <p className="text-lg lg:text-xl font-semibold text-[#720A7B] mt-0.5">
                {toBanglaDigits(operations?.pendingAffiliatesCount ?? 0)} টি
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-amber-50/60 border border-amber-200/70 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs lg:text-sm text-amber-800 font-medium">
                পেন্ডিং উইথড্রয়াল অনুরোধ
              </p>
              <p className="text-[11px] lg:text-xs text-amber-700 mt-0.5">
                {toBanglaDigits(operations?.pendingWithdrawalsCount ?? 0)} টি
                রিকোয়েস্ট অনুমোদনের অপেক্ষায়
              </p>
            </div>
            <span className="text-sm lg:text-base font-semibold text-amber-900 shrink-0 tabular-nums">
              {formatBanglaCurrency(operations?.pendingWithdrawalAmount ?? 0)}
            </span>
          </div>
        </div>

        <Link
          to="/dashboard/campaign"
          className="inline-flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-50 hover:bg-purple-50 text-xs lg:text-sm text-slate-700 hover:text-[#720A7B] border border-slate-200/80 transition"
        >
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="size-3.5 lg:size-4 text-purple-600" />
            ক্যাম্পেইন ও প্রোমো সেটিংস
          </span>
          <ArrowUpRight className="size-3.5 lg:size-4" />
        </Link>
      </div>

      {/* Card 2: Platform Engagement */}
      <div className="bg-white/85 backdrop-blur-md border border-slate-200/80 rounded-3xl p-4 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="size-9 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-200/70 flex items-center justify-center shrink-0">
              <FileText className="size-4" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm lg:text-base font-semibold text-slate-800 truncate">
                প্ল্যাটফর্ম ব্যবহার ও এনগেজমেন্ট
              </h2>
              <p className="text-xs lg:text-sm text-slate-500">শিক্ষকদের সামগ্রিক কার্যক্রম</p>
            </div>
          </div>
        </div>

        <div className="space-y-2.5">
          <Link
            to="/dashboard/created-questions"
            className="p-3 rounded-2xl border border-slate-200/75 bg-white hover:border-purple-200 transition flex items-center justify-between gap-2"
          >
            <span className="inline-flex items-center gap-2.5 text-xs lg:text-sm text-slate-700">
              <FileText className="size-4 text-[#900EB0] shrink-0" />
              মোট তৈরিকৃত প্রশ্নসেট
            </span>
            <span className="text-sm lg:text-base font-semibold text-slate-800 shrink-0 tabular-nums">
              {toBanglaDigits(operations?.totalQuestionSets ?? 0)} টি
            </span>
          </Link>

          <Link
            to="/dashboard/smartboard"
            className="p-3 rounded-2xl border border-slate-200/75 bg-white hover:border-indigo-200 transition flex items-center justify-between gap-2"
          >
            <span className="inline-flex items-center gap-2.5 text-xs lg:text-sm text-slate-700">
              <Presentation className="size-4 text-indigo-600 shrink-0" />
              সক্রিয় স্মার্টবোর্ড লেসন
            </span>
            <span className="text-sm lg:text-base font-semibold text-slate-800 shrink-0 tabular-nums">
              {toBanglaDigits(operations?.activeSmartboardLessons ?? 0)} টি
            </span>
          </Link>

          <div className="p-3 rounded-2xl border border-slate-200/75 bg-white flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2.5 text-xs lg:text-sm text-slate-700">
              <ScanLine className="size-4 text-emerald-600 shrink-0" />
              ওএমআর মূল্যায়িত খাতা
            </span>
            <span className="text-sm lg:text-base font-semibold text-slate-800 shrink-0 tabular-nums">
              {toBanglaDigits(operations?.completedOmrEvaluations ?? 0)} টি
            </span>
          </div>
        </div>
      </div>

      {/* Card 3: Support & Team Setup */}
      <div className="bg-white/85 backdrop-blur-md border border-slate-200/80 rounded-3xl p-4 sm:p-6 shadow-sm space-y-4 flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="size-9 rounded-xl bg-rose-50 text-rose-600 border border-rose-200/70 flex items-center justify-center shrink-0">
                <Headphones className="size-4" />
              </span>
              <div className="min-w-0">
                <h2 className="text-sm lg:text-base font-semibold text-slate-800 truncate">
                  সাপোর্ট ও সিস্টেম সেটআপ
                </h2>
                <p className="text-xs lg:text-sm text-slate-500">টিম ও কনফিগারেশন</p>
              </div>
            </div>
            <Link
              to="/dashboard/support-management"
              className="text-xs lg:text-sm text-rose-600 hover:underline inline-flex items-center gap-0.5 whitespace-nowrap shrink-0"
            >
              হেল্পডেস্ক <ArrowUpRight className="size-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/70">
              <p className="text-[11px] lg:text-xs text-slate-500">সমাধান হার</p>
              <p className="text-lg lg:text-xl font-semibold text-emerald-700 mt-0.5">
                {toBanglaDigits(operations?.ticketResolutionRate ?? 100)}%
              </p>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/70">
              <p className="text-[11px] lg:text-xs text-slate-500">সক্রিয় স্টাফ টিম</p>
              <p className="text-lg lg:text-xl font-semibold text-slate-800 mt-0.5">
                {toBanglaDigits(operations?.staffCount ?? 0)} জন
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <Link
            to="/dashboard/syllabus"
            className="px-3 py-2.5 sm:py-2 rounded-xl bg-slate-50 hover:bg-purple-50 text-xs lg:text-sm text-slate-700 hover:text-[#720A7B] border border-slate-200/80 flex items-center gap-1.5 transition truncate"
          >
            <BookOpen className="size-3.5 lg:size-4 shrink-0 text-purple-600" />
            <span className="truncate">সিলেবাস</span>
          </Link>
          <Link
            to={isSuperAdmin ? "/dashboard/academic-setup" : "/dashboard/subject-setup"}
            className="px-3 py-2.5 sm:py-2 rounded-xl bg-slate-50 hover:bg-purple-50 text-xs lg:text-sm text-slate-700 hover:text-[#720A7B] border border-slate-200/80 flex items-center gap-1.5 transition truncate"
          >
            <Sliders className="size-3.5 lg:size-4 shrink-0 text-indigo-600" />
            <span className="truncate">
              {isSuperAdmin ? "অ্যাকাডেমিক" : "সাবজেক্ট সেটআপ"}
            </span>
          </Link>
          <Link
            to="/dashboard/metadata-setup"
            className="px-3 py-2.5 sm:py-2 rounded-xl bg-slate-50 hover:bg-purple-50 text-xs lg:text-sm text-slate-700 hover:text-[#720A7B] border border-slate-200/80 flex items-center gap-1.5 transition truncate"
          >
            <Sliders className="size-3.5 lg:size-4 shrink-0 text-emerald-600" />
            <span className="truncate">মেটাডাটা</span>
          </Link>
          <Link
            to="/dashboard/staff"
            className="px-3 py-2.5 sm:py-2 rounded-xl bg-slate-50 hover:bg-purple-50 text-xs lg:text-sm text-slate-700 hover:text-[#720A7B] border border-slate-200/80 flex items-center gap-1.5 transition truncate"
          >
            <Users className="size-3.5 lg:size-4 shrink-0 text-amber-600" />
            <span className="truncate">স্টাফ</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
