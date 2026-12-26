import { getCategoryDisplayName } from "@/constants/categories";
import { translateSubscriptionKey } from "@/constants/subscriptions";
import {
  CheckCircle2,
  Clock3,
  Headphones,
  HelpCircle,
  MessageSquare,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  formatShortBanglaDate,
  toBanglaDigits,
} from "../../hook/useCreatorDashboard";

const QUALITY_TIPS = [
  "প্রশ্ন তৈরি করার আগে সঠিক শ্রেণি, বিষয়, অধ্যায় ও টপিক নির্বাচন করুন।",
  "উদ্দীপক ও অপশনগুলো স্পষ্ট, নির্ভুল বানানে এবং প্রাসঙ্গিক ছবি/ফরম্যাটে লিখুন।",
  "প্রতিটি প্রশ্নের সঠিক উত্তর ও সংক্ষিপ্ত ব্যাখ্যা দিলে দ্রুত অনুমোদন পাওয়া যায়।",
  "বাতিলকৃত প্রশ্নে সংশোধন শেষে সংক্ষিপ্ত নোট দিয়ে রিভিউ অনুরোধ পাঠান।",
];

/**
 * Bottom 2-column row showing recent Pending review queue items alongside
 * creator quality checklist and Support Desk status.
 */
export default function CreatorBottomRow({
  pendingQuestions = [],
  support = {},
}) {
  const openTicketsCount = support?.openTicketsCount ?? 0;
  const latestTicket = support?.latestTicket;

  return (
    <div className="space-y-5 font-bengali">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Left Card: Pending Review Queue */}
        <div className="bg-white/85 backdrop-blur-md border border-slate-200/80 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <span className="size-9 rounded-xl bg-amber-50 text-amber-600 border border-amber-200/70 flex items-center justify-center">
                <Clock3 className="size-4" />
              </span>
              <div>
                <h2 className="text-sm sm:text-[15px] lg:text-lg font-semibold text-slate-800">
                  অনুমোদনের অপেক্ষায় থাকা প্রশ্ন
                </h2>
                <p className="text-xs lg:text-sm text-slate-500">
                  কনটেন্ট ম্যানেজার যাচাইয়ের পর প্রশ্নব্যাংকে যুক্ত হবে
                </p>
              </div>
            </div>

            <Link
              to="/dashboard/my-questions?status=Pending"
              className="text-xs lg:text-sm text-amber-700 hover:text-amber-800 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 rounded-xl transition whitespace-nowrap"
            >
              সব দেখুন
            </Link>
          </div>

          {pendingQuestions.length === 0 ? (
            <div className="py-8 text-center space-y-2">
              <CheckCircle2 className="size-8 text-emerald-500 mx-auto" />
              <p className="text-xs text-slate-600">
                বর্তমানে কোনো প্রশ্ন অনুমোদনের অপেক্ষায় নেই।
              </p>
              <Link
                to="/dashboard/add-question"
                className="inline-block text-xs text-[#720A7B] hover:underline"
              >
                নতুন প্রশ্ন যোগ করুন →
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {pendingQuestions.map((q) => {
                const classLabel = translateSubscriptionKey(q.className);
                const catLabel =
                  getCategoryDisplayName(q.category, q.subjectName) ||
                  q.category;

                return (
                  <Link
                    key={q._id}
                    to="/dashboard/my-questions?status=Pending"
                    className="p-3 rounded-2xl border border-slate-200/75 bg-white hover:border-amber-300 hover:bg-amber-50/20 transition flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-xs font-medium text-slate-800 flex flex-wrap items-center gap-1.5">
                        {q.questionUid && (
                          <span className="px-1.5 py-0.5 rounded bg-slate-100 font-mono text-[10px]">
                            #{q.questionUid}
                          </span>
                        )}
                        <span>{classLabel}</span>
                        {q.subjectName && <span>• {q.subjectName}</span>}
                        <span className="text-[#720A7B]">• {catLabel}</span>
                      </p>
                      {q.snippet && (
                        <p className="text-xs text-slate-500 truncate">
                          {q.snippet}
                        </p>
                      )}
                    </div>

                    <div className="text-right shrink-0">
                      <span className="px-2 py-0.5 rounded-full text-[10px] bg-amber-50 text-amber-800 border border-amber-200">
                        অপেক্ষমাণ
                      </span>
                      {q.createdAt && (
                        <span className="block text-[10px] text-slate-400 mt-1">
                          {formatShortBanglaDate(q.createdAt)}
                        </span>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Card: Quality Checklist */}
        <div className="bg-white/85 backdrop-blur-md border border-slate-200/80 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <span className="size-9 rounded-xl bg-purple-50 text-[#720A7B] border border-purple-200/70 flex items-center justify-center">
                <Sparkles className="size-4" />
              </span>
              <div>
                <h2 className="text-sm sm:text-[15px] lg:text-lg font-semibold text-slate-800">
                  দ্রুত অনুমোদনের নির্দেশিকা
                </h2>
                <p className="text-xs lg:text-sm text-slate-500">
                  মানসম্মত প্রশ্ন তৈরির ৪টি গুরুত্বপূর্ণ ধাপ
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            {QUALITY_TIPS.map((tip, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50/80 border border-slate-200/70 text-xs lg:text-sm text-slate-700 leading-relaxed"
              >
                <span className="size-5 rounded-full bg-purple-100 text-[#720A7B] font-semibold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                  {toBanglaDigits(idx + 1)}
                </span>
                <span>{tip}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Support Strip */}
      <div className="rounded-3xl border border-slate-200/80 bg-white/85 backdrop-blur-md p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <span className="size-10 rounded-2xl bg-purple-50 text-[#720A7B] border border-purple-200/70 flex items-center justify-center shrink-0">
            <Headphones className="size-5" />
          </span>
          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm lg:text-base font-semibold text-slate-800">
                সাপোর্ট ও এডিটোরিয়াল সহায়তা
              </p>
              {openTicketsCount > 0 ? (
                <span className="px-2 py-0.5 rounded-full text-[11px] lg:text-xs bg-amber-50 text-amber-800 border border-amber-200">
                  {toBanglaDigits(openTicketsCount)} টি চলমান টিকিট
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full text-[11px] lg:text-xs bg-slate-100 text-slate-600">
                  সব সমাধানকৃত
                </span>
              )}
            </div>
            <p className="text-xs lg:text-sm text-slate-500 truncate">
              {latestTicket
                ? `সর্বশেষ টিকিট (#${latestTicket.ticketId}): ${latestTicket.subject}`
                : "সিলেবাস, প্রশ্ন ফরম্যাটিং বা টেকনিক্যাল যেকোনো প্রয়োজনে সাপোর্ট টিমের সাথে যোগাযোগ করুন।"}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 w-full sm:w-auto shrink-0">
          <Link
            to="/dashboard/live-chat"
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/70 text-slate-700 text-xs lg:text-sm inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition"
          >
            <MessageSquare className="size-3.5 lg:size-4" />
            লাইভ চ্যাট
          </Link>
          <Link
            to="/dashboard/support"
            className="px-3.5 py-2 rounded-xl bg-[#900EB0] hover:bg-[#720A7B] text-white text-xs lg:text-sm inline-flex items-center justify-center gap-1.5 whitespace-nowrap shadow-sm transition"
          >
            <HelpCircle className="size-3.5 lg:size-4" />
            সাপোর্ট সেন্টার
          </Link>
        </div>
      </div>
    </div>
  );
}
