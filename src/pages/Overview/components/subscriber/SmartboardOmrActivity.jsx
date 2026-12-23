import { translateSubscriptionKey } from "@/constants/subscriptions";
import {
  ArrowUpRight,
  Headphones,
  HelpCircle,
  MessageSquare,
  Presentation,
  ScanLine,
  Share2,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  formatShortBanglaDate,
  toBanglaDigits,
} from "../../hook/useSubscriberDashboard";

/**
 * Bottom 2-column snapshot of recent Smartboard lessons, OMR tokens/evaluations,
 * and an inline Support Desk status strip.
 */
export default function SmartboardOmrActivity({ smartboard, omr, support }) {
  const recentLessons = smartboard?.recentLessons || [];
  const recentTokens = omr?.recentTokens || [];
  const openTicketsCount = support?.openTicketsCount || 0;
  const latestTicket = support?.latestTicket;

  return (
    <div className="space-y-5 font-bengali">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Left Card: Smartboard Lessons */}
        <div className="bg-white/85 backdrop-blur-md border border-slate-200/80 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <span className="size-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-200/60">
                <Presentation className="size-4.5" />
              </span>
              <div>
                <h2 className="text-base sm:text-lg font-medium text-slate-800 leading-snug">
                  সাম্প্রতিক স্মার্টবোর্ড লেসন
                </h2>
                <p className="text-xs sm:text-sm font-normal text-slate-500 leading-relaxed">
                  মোট {toBanglaDigits(smartboard?.totalLessons ?? 0)} টি লেসন •{" "}
                  {toBanglaDigits(smartboard?.totalSlides ?? 0)} টি স্লাইড
                </p>
              </div>
            </div>

            <Link
              to="/dashboard/smartboard"
              className="text-xs sm:text-sm font-normal text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-xl transition"
            >
              বোর্ড খুলুন
            </Link>
          </div>

          {recentLessons.length === 0 ? (
            <div className="py-8 text-center space-y-2">
              <p className="text-xs sm:text-sm font-normal text-slate-500">
                এখনো কোনো স্মার্টবোর্ড লেসন সংরক্ষিত নেই।
              </p>
              <Link
                to="/dashboard/smartboard"
                className="inline-flex items-center gap-1 text-xs sm:text-sm font-normal text-indigo-600 hover:underline"
              >
                নতুন ক্লাস লেসন তৈরি করুন <ArrowUpRight className="size-3.5" />
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {recentLessons.map((lesson) => (
                <Link
                  key={lesson._id}
                  to={`/dashboard/smartboard/${lesson._id}`}
                  className="p-3 rounded-2xl border border-slate-200/75 bg-white hover:border-indigo-300 hover:bg-indigo-50/25 transition flex items-center justify-between gap-3 group"
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-sm sm:text-[15px] font-normal text-slate-800 group-hover:text-indigo-700 leading-relaxed py-0.5 truncate">
                      {lesson.title || "শিরোনামহীন লেসন"}
                    </p>
                    <p className="text-xs sm:text-[13px] font-normal text-slate-500 leading-relaxed flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span>{toBanglaDigits(lesson.slideCount || 1)} টি স্লাইড</span>
                      {lesson.subjectName && <span>• {lesson.subjectName}</span>}
                      {lesson.className && (
                        <span>
                          • {translateSubscriptionKey(lesson.className)}
                        </span>
                      )}
                      {lesson.lastEditedAt && (
                        <span className="text-slate-400">
                          • {formatShortBanglaDate(lesson.lastEditedAt)}
                        </span>
                      )}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 group-hover:bg-indigo-600 text-slate-600 group-hover:text-white text-xs sm:text-[13px] font-normal transition shrink-0">
                    খুলুন
                  </span>
                </Link>
              ))}
            </div>
          )}

          {(smartboard?.activeShares ?? 0) > 0 && (
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs sm:text-sm font-normal text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <Share2 className="size-3.5 text-indigo-500" />
                শিক্ষার্থীদের সাথে শেয়ারকৃত নোট লিংক
              </span>
              <span className="text-indigo-700">
                {toBanglaDigits(smartboard.activeShares)} টি সক্রিয়
              </span>
            </div>
          )}
        </div>

        {/* Right Card: OMR Evaluation Activity */}
        <div className="bg-white/85 backdrop-blur-md border border-slate-200/80 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <span className="size-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-200/60">
                <ScanLine className="size-4.5" />
              </span>
              <div>
                <h2 className="text-base sm:text-lg font-medium text-slate-800 leading-snug">
                  ওএমআর টোকেন ও মূল্যায়ন
                </h2>
                <p className="text-xs sm:text-sm font-normal text-slate-500 leading-relaxed">
                  {toBanglaDigits(omr?.totalTokens ?? 0)} টি টোকেন •{" "}
                  {toBanglaDigits(omr?.totalEvaluated ?? 0)} টি খাতা মূল্যায়িত
                </p>
              </div>
            </div>

            <Link
              to="/dashboard/omr/evaluator"
              className="text-xs sm:text-sm font-normal text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-xl transition"
            >
              খাতা মূল্যায়ন
            </Link>
          </div>

          {recentTokens.length === 0 ? (
            <div className="py-8 text-center space-y-2">
              <p className="text-xs sm:text-sm font-normal text-slate-500">
                এখনো কোনো OMR টোকেন তৈরি করা হয়নি।
              </p>
              <Link
                to="/dashboard/omr/tokens"
                className="inline-flex items-center gap-1 text-xs sm:text-sm font-normal text-emerald-600 hover:underline"
              >
                নতুন OMR উত্তরমালা টোকেন তৈরি করুন{" "}
                <ArrowUpRight className="size-3.5" />
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {recentTokens.map((tkn) => (
                <div
                  key={tkn._id}
                  className="p-3 rounded-2xl border border-slate-200/75 bg-white hover:border-emerald-300 transition flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono font-normal text-xs">
                        {tkn.tokenId}
                      </span>
                      <p className="text-sm sm:text-[15px] font-normal text-slate-800 leading-relaxed py-0.5 truncate">
                        {tkn.examTitle}
                      </p>
                    </div>
                    <p className="text-xs sm:text-[13px] font-normal text-slate-500 leading-relaxed flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span>{toBanglaDigits(tkn.totalQuestions)} প্রশ্ন</span>
                      <span>
                        • {toBanglaDigits(tkn.evaluatedCount)} টি খাতা স্ক্যানড
                      </span>
                      {tkn.avgScore !== null && (
                        <span className="text-emerald-700 font-normal">
                          • গড়: {toBanglaDigits(tkn.avgScore)} /{" "}
                          {toBanglaDigits(tkn.maxMarks)}
                        </span>
                      )}
                    </p>
                  </div>

                  <Link
                    to="/dashboard/omr/evaluator"
                    className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white text-xs sm:text-[13px] font-normal transition shrink-0"
                  >
                    দেখুন
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Support Status Footer Strip */}
      <div className="bg-white/80 backdrop-blur-md border border-slate-200/80 rounded-2xl px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span
            className={`size-9 rounded-xl flex items-center justify-center shrink-0 ${
              openTicketsCount > 0
                ? "bg-amber-50 text-amber-600 border border-amber-200"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            <HelpCircle className="size-4.5" />
          </span>
          <div className="min-w-0 text-sm">
            <p className="font-medium text-slate-800">
              সাপোর্ট ও সহায়তা কেন্দ্র
              {openTicketsCount > 0 && (
                <span className="ml-2 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-normal">
                  {toBanglaDigits(openTicketsCount)} টি সক্রিয় টিকিট
                </span>
              )}
            </p>
            <p className="text-xs sm:text-sm font-normal text-slate-500 leading-relaxed py-0.5 truncate">
              {latestTicket
                ? `সর্বশেষ টিকিট (#${latestTicket.ticketId}): ${latestTicket.subject} — ${latestTicket.status}`
                : "যেকোনো প্রশ্ন, প্যাকেজ বা কারিগরি সহায়তার জন্য সাপোর্ট টিকিট খুলুন।"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 self-start sm:self-auto">
          <Link
            to="/dashboard/live-chat"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white text-xs sm:text-sm font-normal transition shrink-0"
          >
            <Headphones className="size-4" />
            <span>লাইভ চ্যাট</span>
          </Link>

          <Link
            to="/dashboard/support"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-purple-200 bg-purple-50 hover:bg-[#900EB0] text-[#720A7B] hover:text-white text-xs sm:text-sm font-normal transition shrink-0"
          >
            <MessageSquare className="size-4" />
            <span>সাপোর্ট সেন্টার</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
