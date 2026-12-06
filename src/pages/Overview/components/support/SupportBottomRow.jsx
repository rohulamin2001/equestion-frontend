import {
  ArrowUpRight,
  FileText,
  Headphones,
  Mail,
  MessageSquare,
  UserCheck,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  formatShortBanglaDate,
  toBanglaDigits,
} from "../../hook/useSupportDashboard";

const CONTACT_STATUS_BADGES = {
  New: {
    label: "নতুন",
    className: "bg-amber-50 text-amber-800 border-amber-200",
  },
  "In Review": {
    label: "পর্যালোচনাধীন",
    className: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  Replied: {
    label: "উত্তর দেওয়া হয়েছে",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  Archived: {
    label: "আর্কাইভ",
    className: "bg-slate-100 text-slate-600 border-slate-200",
  },
};

/**
 * Bottom 2-column operational cards covering recent website ContactMessages,
 * agent-assigned tickets & canned templates, plus Live Chat launcher strip.
 */
export default function SupportBottomRow({
  recentContacts = [],
  myAssignedTickets = [],
  kpis = {},
}) {
  return (
    <div className="space-y-5 font-bengali">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Left Card: Website Contact Messages */}
        <div className="bg-white/85 backdrop-blur-md border border-slate-200/80 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <span className="size-9 rounded-xl bg-amber-50 text-amber-600 border border-amber-200/70 flex items-center justify-center">
                <Mail className="size-4" />
              </span>
              <div>
                <h2 className="text-sm sm:text-[15px] font-semibold text-slate-800">
                  সাম্প্রতিক ওয়েবসাইট কন্টাক্ট মেসেজ
                </h2>
                <p className="text-xs text-slate-500">
                  মোট {toBanglaDigits(kpis?.totalContacts ?? 0)} টি মেসেজের মধ্যে{" "}
                  {toBanglaDigits(kpis?.newContactsCount ?? 0)} টি নতুন
                </p>
              </div>
            </div>

            <Link
              to="/dashboard/support-management?tab=contacts"
              className="text-xs text-amber-700 hover:underline inline-flex items-center gap-0.5"
            >
              সব দেখুন <ArrowUpRight className="size-3.5" />
            </Link>
          </div>

          {recentContacts.length === 0 ? (
            <p className="text-xs text-slate-500 py-8 text-center">
              এখনো কোনো ওয়েবসাইট কন্টাক্ট মেসেজ আসেনি।
            </p>
          ) : (
            <div className="space-y-2">
              {recentContacts.map((msg) => {
                const badge =
                  CONTACT_STATUS_BADGES[msg.status] ||
                  CONTACT_STATUS_BADGES.New;
                return (
                  <Link
                    key={msg._id}
                    to="/dashboard/support-management?tab=contacts"
                    className="p-3 rounded-2xl border border-slate-200/75 bg-white hover:border-amber-300 hover:bg-amber-50/20 transition flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        {msg.referenceId && (
                          <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[10px] font-semibold">
                            {msg.referenceId}
                          </span>
                        )}
                        <span className="text-xs font-medium text-slate-800 truncate">
                          {msg.name}
                        </span>
                        {msg.institution && (
                          <span className="text-[11px] text-slate-500 truncate">
                            • {msg.institution}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 truncate">
                        {msg.subject}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {msg.phone}
                        {msg.createdAt
                          ? ` • ${formatShortBanglaDate(msg.createdAt)}`
                          : ""}
                      </p>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] border shrink-0 ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Card: My Assigned Tickets + Canned Responses */}
        <div className="bg-white/85 backdrop-blur-md border border-slate-200/80 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <span className="size-9 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-200/70 flex items-center justify-center">
                  <UserCheck className="size-4" />
                </span>
                <div>
                  <h2 className="text-sm sm:text-[15px] font-semibold text-slate-800">
                    আমার অ্যাসাইনড টিকিটসমূহ
                  </h2>
                  <p className="text-xs text-slate-500">
                    আপনার দায়িত্বে থাকা চলমান টিকিট তালিকা
                  </p>
                </div>
              </div>

              <Link
                to="/dashboard/support-management?assignedTo=me"
                className="text-xs text-indigo-600 hover:underline inline-flex items-center gap-0.5"
              >
                সব দেখুন <ArrowUpRight className="size-3.5" />
              </Link>
            </div>

            {myAssignedTickets.length === 0 ? (
              <div className="py-6 text-center space-y-1.5">
                <p className="text-xs text-slate-500">
                  বর্তমানে আপনার নামে কোনো চলমান টিকিট অ্যাসাইনড নেই।
                </p>
                <Link
                  to="/dashboard/support-management"
                  className="inline-block text-xs text-[#720A7B] hover:underline"
                >
                  আন-অ্যাসাইনড টিকিট গ্রহণ করুন →
                </Link>
              </div>
            ) : (
              <div className="space-y-2">
                {myAssignedTickets.map((t) => (
                  <Link
                    key={t._id}
                    to={`/dashboard/support-management?ticketId=${t._id}`}
                    className="p-3 rounded-2xl border border-slate-200/75 bg-white hover:border-indigo-300 hover:bg-indigo-50/20 transition flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-xs font-medium text-slate-800 truncate">
                        #{t.ticketId} — {t.subject}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {t.requesterName} • {formatShortBanglaDate(t.lastRepliedAt)}
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11px] shrink-0">
                      খুলুন
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 text-slate-600">
              <FileText className="size-3.5 text-[#900EB0]" />
              সংরক্ষিত কুইক রিপ্লাই টেমপ্লেট
            </span>
            <Link
              to="/dashboard/support-management"
              className="font-semibold text-[#720A7B] hover:underline"
            >
              {toBanglaDigits(kpis?.cannedResponsesCount ?? 0)} টি টেমপ্লেট →
            </Link>
          </div>
        </div>
      </div>

      {/* Live Chat & Helpdesk Strip */}
      <div className="rounded-3xl border border-slate-200/80 bg-white/85 backdrop-blur-md p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <span className="size-10 rounded-2xl bg-purple-50 text-[#720A7B] border border-purple-200/70 flex items-center justify-center shrink-0">
            <Headphones className="size-5" />
          </span>
          <div className="min-w-0 space-y-0.5">
            <p className="text-sm font-semibold text-slate-800">
              লাইভ চ্যাট ও তাৎক্ষণিক সহায়তা কেন্দ্র
            </p>
            <p className="text-xs text-slate-500 truncate">
              রিয়েল-টাইম লাইভ চ্যাটে যুক্ত হোন অথবা হেল্পডেস্ক থেকে ক্যানড রেসপন্স ব্যবহার করে দ্রুত উত্তর দিন।
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/dashboard/live-chat"
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/70 text-slate-700 text-xs inline-flex items-center gap-1.5 transition"
          >
            <MessageSquare className="size-3.5" />
            লাইভ চ্যাট
          </Link>
          <Link
            to="/dashboard/support-management"
            className="px-3.5 py-2 rounded-xl bg-[#900EB0] hover:bg-[#720A7B] text-white text-xs inline-flex items-center gap-1.5 shadow-sm transition"
          >
            <Headphones className="size-3.5" />
            হেল্পডেস্ক
          </Link>
        </div>
      </div>
    </div>
  );
}
