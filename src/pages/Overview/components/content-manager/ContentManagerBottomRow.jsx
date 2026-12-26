import {
  ArrowUpRight,
  Headphones,
  HelpCircle,
  MessageSquare,
  Sliders,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toBanglaDigits } from "../../hook/useContentManagerDashboard";

const METADATA_LABELS = [
  { key: "Board", label: "বোর্ড" },
  { key: "Year", label: "সাল" },
  { key: "School", label: "স্কুল/কলেজ" },
  { key: "Level", label: "স্তর" },
  { key: "SpecialSearch", label: "স্পেশাল ট্যাগ" },
];

/**
 * Bottom 2-column row showing Creator workload, Metadata setup summary,
 * and an inline Support Desk bar.
 */
export default function ContentManagerBottomRow({
  creatorWorkload = [],
  metadata = {},
  support = {},
}) {
  const openTicketsCount = support?.openTicketsCount ?? 0;
  const latestTicket = support?.latestTicket;

  return (
    <div className="space-y-5 font-bengali">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Left Card: Creator Workload */}
        <div className="bg-white/85 backdrop-blur-md border border-slate-200/80 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <span className="size-9 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-200/70 flex items-center justify-center">
                <Users className="size-4" />
              </span>
              <div>
                <h2 className="text-sm sm:text-[15px] lg:text-lg font-semibold text-slate-800">
                  প্রশ্ন নির্মাতাদের কাজের অবস্থা
                </h2>
                <p className="text-xs lg:text-sm text-slate-500">
                  অপেক্ষমাণ, অনুমোদিত ও পুনর্বিবেচনার সারসংক্ষেপ
                </p>
              </div>
            </div>

            <Link
              to="/dashboard/question-approval"
              className="text-xs lg:text-sm text-indigo-600 hover:underline inline-flex items-center gap-0.5 whitespace-nowrap"
            >
              রিভিউ <ArrowUpRight className="size-3.5" />
            </Link>
          </div>

          {creatorWorkload.length === 0 ? (
            <p className="text-xs text-slate-500 py-8 text-center">
              এখনো কোনো প্রশ্ন নির্মাতার কার্যক্রম পাওয়া যায়নি।
            </p>
          ) : (
            <div className="space-y-2">
              {creatorWorkload.map((creator) => (
                <div
                  key={creator.creatorId}
                  className="p-3 rounded-2xl border border-slate-200/80 bg-white flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs sm:text-[13px] lg:text-sm font-medium text-slate-800 truncate">
                      {creator.fullName}
                    </p>
                    <p className="text-[11px] lg:text-xs text-slate-500">
                      মোট {toBanglaDigits(creator.total)} টি • অনুমোদিত{" "}
                      {toBanglaDigits(creator.approved)} টি
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row items-end sm:items-center gap-1 sm:gap-1.5 shrink-0">
                    {creator.pending > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[11px] lg:text-xs bg-amber-50 text-amber-800 border border-amber-200 whitespace-nowrap">
                        {toBanglaDigits(creator.pending)} পেন্ডিং
                      </span>
                    )}
                    {creator.reviewRequested > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[11px] lg:text-xs bg-rose-50 text-rose-700 border border-rose-200 whitespace-nowrap">
                        {toBanglaDigits(creator.reviewRequested)} রিভিউ
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Card: Metadata Health */}
        <div className="bg-white/85 backdrop-blur-md border border-slate-200/80 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <span className="size-9 rounded-xl bg-sky-50 text-sky-600 border border-sky-200/70 flex items-center justify-center">
                  <Sliders className="size-4" />
                </span>
                <div>
                  <h2 className="text-sm sm:text-[15px] lg:text-lg font-semibold text-slate-800">
                    মেটাডাটা ও ট্যাগ সেটআপ
                  </h2>
                  <p className="text-xs lg:text-sm text-slate-500">
                    মোট {toBanglaDigits(metadata?.totalActive ?? 0)} টি সক্রিয় মেটাডাটা
                  </p>
                </div>
              </div>

              <Link
                to="/dashboard/metadata-setup"
                className="text-xs lg:text-sm text-sky-700 hover:underline inline-flex items-center gap-0.5 whitespace-nowrap"
              >
                সেটআপ <ArrowUpRight className="size-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {METADATA_LABELS.map((item) => (
                <div
                  key={item.key}
                  className="p-3 rounded-2xl bg-slate-50 border border-slate-200/70 last:odd:col-span-2 sm:last:odd:col-span-1"
                >
                  <p className="text-[11px] lg:text-xs text-slate-500">
                    {item.label}
                  </p>
                  <p className="text-lg lg:text-xl font-semibold text-slate-800 mt-0.5">
                    {toBanglaDigits(metadata?.[item.key] ?? 0)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <Link
              to="/dashboard/syllabus"
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 hover:bg-purple-50 text-xs lg:text-sm text-slate-700 hover:text-[#720A7B] border border-slate-200/80 flex items-center justify-between transition"
            >
              <span>সিলেবাস ব্যবস্থাপনা</span>
              <ArrowUpRight className="size-3.5 shrink-0" />
            </Link>
            <Link
              to="/dashboard/bank"
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 hover:bg-purple-50 text-xs lg:text-sm text-slate-700 hover:text-[#720A7B] border border-slate-200/80 flex items-center justify-between transition"
            >
              <span>প্রশ্নব্যাংক দেখুন</span>
              <ArrowUpRight className="size-3.5 shrink-0" />
            </Link>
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
                টিম ও সাপোর্ট সহায়তা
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
                : "সিলেবাস, প্রশ্ন অনুমোদন বা সিস্টেম সহায়তার জন্য সাপোর্ট টিমের সাথে যোগাযোগ করুন।"}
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
