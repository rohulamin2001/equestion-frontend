import {
  AlertTriangle,
  Award,
  Coins,
  Loader2,
  RefreshCw,
  RotateCcw,
  Users,
} from "lucide-react";
import {
  REWARD_EVENT_LABELS,
  formatBnDateTime,
  toBnNumber,
} from "../constants/rewardConstants";

export default function AdminRewardsSummaryTab({
  data,
  isLoading,
  isError,
  onRefetch,
  isSuperAdmin,
  reconcileMutation,
}) {
  if (isLoading) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl py-16 flex items-center justify-center gap-2 text-slate-500 text-sm font-bengali">
        <Loader2 className="size-5 animate-spin text-primary" />
        <span>সারসংক্ষেপ লোড হচ্ছে...</span>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="bg-white border border-rose-200 rounded-2xl p-8 text-center space-y-3 font-bengali">
        <AlertTriangle className="size-8 text-rose-500 mx-auto" />
        <p className="text-sm text-rose-700">
          রিওয়ার্ড সারসংক্ষেপ লোড করতে ব্যর্থ হয়েছে।
        </p>
        <button
          type="button"
          onClick={() => onRefetch()}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-rose-300 bg-white text-xs text-rose-700 cursor-pointer"
        >
          <RotateCcw className="size-3.5" />
          আবার চেষ্টা করুন
        </button>
      </div>
    );
  }

  const m = data.metrics || {};
  const topContributors = data.topContributors || [];
  const recentEntries = data.recentEntries || [];

  const kpis = [
    {
      label: "মোট বিতরণকৃত পয়েন্ট",
      value: toBnNumber(m.totalGrossAwarded),
      sub: `চলতি মাসে: ${toBnNumber(m.monthAwarded)}`,
      icon: Coins,
      tone: "text-emerald-700 bg-emerald-50 border-emerald-200/70",
    },
    {
      label: "বর্তমান বকেয়া ব্যালেন্স",
      value: toBnNumber(m.totalOutstandingBalance),
      sub: `আজ বিতরণ: ${toBnNumber(m.todayAwarded)}`,
      icon: Award,
      tone: "text-primary bg-purple-50 border-purple-200/70",
    },
    {
      label: "পয়েন্টধারী সাবস্ক্রাইবার",
      value: toBnNumber(m.rewardedUsersCount),
      sub: "অন্তত ১টি পয়েন্ট পেয়েছেন",
      icon: Users,
      tone: "text-indigo-700 bg-indigo-50 border-indigo-200/70",
    },
    {
      label: "রিভার্সড / কর্তন",
      value: `${toBnNumber(m.totalReversed)} / ${toBnNumber(m.totalAdminDebited)}`,
      sub: `ব্যবহৃত (Redemption): ${toBnNumber(m.totalLifetimeSpent)}`,
      icon: RotateCcw,
      tone: "text-amber-700 bg-amber-50 border-amber-200/70",
    },
  ];

  return (
    <div className="space-y-5 font-bengali">
      {data.settings?.isSystemEnabled === false && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-sm font-normal text-amber-800 flex items-center gap-2">
          <AlertTriangle className="size-4 shrink-0 text-amber-600" />
          <span>
            রিওয়ার্ড সিস্টেম বর্তমানে বন্ধ রয়েছে। সেটিংস ট্যাব থেকে পুনরায় চালু
            করতে পারবেন।
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white border border-slate-200 rounded-2xl p-4 flex items-start justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-normal text-slate-500">
                  {card.label}
                </p>
                <p className="text-2xl font-semibold text-slate-900 mt-1 tabular-nums">
                  {card.value}
                </p>
                <p className="text-xs font-normal text-slate-500 mt-1">
                  {card.sub}
                </p>
              </div>
              <span
                className={`p-2.5 rounded-xl border shrink-0 ${card.tone}`}
              >
                <Icon className="size-4" />
              </span>
            </div>
          );
        })}
      </div>

      {isSuperAdmin && (
        <div className="bg-white border border-slate-200 rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-slate-800">
              ব্যালেন্স রিকনসাইল যাচাই (Dry Run)
            </p>
            <p className="text-xs font-normal text-slate-500 mt-0.5">
              সর্বোচ্চ ২০০ জন পয়েন্টধারী ইউজারের লেজার ও ক্যাশড ব্যালেন্স মিলিয়ে
              দেখবে (কোনো ডেটা পরিবর্তন করবে না)।
            </p>
          </div>
          <button
            type="button"
            disabled={reconcileMutation.isPending}
            onClick={() => reconcileMutation.mutate()}
            className="inline-flex h-9 items-center gap-1.5 px-4 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-normal text-slate-700 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              className={`size-3.5 ${reconcileMutation.isPending ? "animate-spin" : ""}`}
            />
            এখনই যাচাই করুন
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Top Contributors */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
          <h3 className="text-base font-medium text-slate-900 border-b border-slate-100 pb-2.5">
            শীর্ষ অবদানকারী সাবস্ক্রাইবার
          </h3>
          {topContributors.length === 0 ? (
            <p className="py-8 text-center text-sm font-normal text-slate-500">
              এখনো কোনো সাবস্ক্রাইবার পয়েন্ট অর্জন করেননি।
            </p>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                    <th className="py-2 px-3 font-medium">নাম ও নম্বর</th>
                    <th className="py-2 px-3 font-medium text-right">
                      বর্তমান
                    </th>
                    <th className="py-2 px-3 font-medium text-right">
                      মোট অর্জিত
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {topContributors.map((u) => (
                    <tr key={u._id}>
                      <td className="py-2.5 px-3">
                        <p className="text-slate-800 font-normal">
                          {u.fullName || "সাবস্ক্রাইবার"}
                        </p>
                        <p className="text-xs text-slate-500 font-sans">
                          {u.phoneNumber}
                        </p>
                      </td>
                      <td className="py-2.5 px-3 text-right tabular-nums text-primary font-normal">
                        {toBnNumber(u.rewardPointsBalance)}
                      </td>
                      <td className="py-2.5 px-3 text-right tabular-nums text-slate-800 font-medium">
                        {toBnNumber(u.rewardPointsLifetimeEarned)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
          <h3 className="text-base font-medium text-slate-900 border-b border-slate-100 pb-2.5">
            সাম্প্রতিক লেনদেন
          </h3>
          {recentEntries.length === 0 ? (
            <p className="py-8 text-center text-sm font-normal text-slate-500">
              এখনো কোনো রিওয়ার্ড লেনদেন রেকর্ড হয়নি।
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentEntries.map((entry) => {
                const isCredit = entry.direction === "CREDIT";
                return (
                  <div
                    key={entry._id}
                    className="py-2.5 flex items-start justify-between gap-3 text-xs sm:text-sm"
                  >
                    <div className="min-w-0">
                      <p className="text-slate-800 font-normal truncate">
                        {entry.userId?.fullName ||
                          entry.userId?.phoneNumber ||
                          "ব্যবহারকারী"}{" "}
                        • {REWARD_EVENT_LABELS[entry.eventType] || entry.eventType}
                      </p>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {entry.description}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {formatBnDateTime(entry.createdAt)}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 tabular-nums font-medium ${
                        isCredit ? "text-emerald-700" : "text-rose-700"
                      }`}
                    >
                      {isCredit ? "+" : "-"}
                      {toBnNumber(entry.points)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
