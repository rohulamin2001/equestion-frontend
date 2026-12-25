import { NativeSelect } from "@/components/ui/native-select";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Coins,
  Info,
  Loader2,
  RotateCcw,
  ShoppingBag,
} from "lucide-react";
import {
  ISSUE_TYPE_META,
  REWARD_EVENT_LABELS,
  formatBnDateTime,
  toBnNumber,
} from "./constants/rewardConstants";
import { useMyRewards } from "./hook/useMyRewards";

export default function MyRewards() {
  const {
    summary,
    isLoadingSummary,
    isErrorSummary,
    refetchSummary,
    entries,
    pagination,
    isLoadingHistory,
    isErrorHistory,
    refetchHistory,
    page,
    setPage,
    direction,
    handleDirectionChange,
  } = useMyRewards();

  if (isLoadingSummary) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-500 gap-2 text-sm font-bengali">
        <Loader2 className="size-5 animate-spin text-primary" />
        <span>রিওয়ার্ড তথ্য লোড হচ্ছে...</span>
      </div>
    );
  }

  if (isErrorSummary || !summary) {
    return (
      <div className="max-w-lg mx-auto mt-10 bg-white border border-rose-200 rounded-2xl p-8 text-center space-y-3 font-bengali">
        <AlertTriangle className="size-9 text-rose-500 mx-auto" />
        <h2 className="text-base font-medium text-slate-800">
          রিওয়ার্ড তথ্য লোড করা যায়নি
        </h2>
        <button
          type="button"
          onClick={() => refetchSummary()}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-white text-sm font-normal cursor-pointer"
        >
          <RotateCcw className="size-3.5" />
          আবার চেষ্টা করুন
        </button>
      </div>
    );
  }

  const pointsMap = summary.pointsByIssueType || {};
  const todayEarned = Number(summary.todayPointsAwarded) || 0;
  const dailyMax = Number(summary.dailyMaxPointsPerUser) || 50;

  return (
    <div className="space-y-6 w-full max-w-6xl mx-auto pb-10 font-bengali">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="size-10 sm:size-11 rounded-xl bg-purple-50 text-primary border border-purple-200/70 flex items-center justify-center shrink-0">
            <Award className="size-5" />
          </span>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-2xl font-semibold text-slate-900">
              আমার রিওয়ার্ড পয়েন্ট
            </h1>
            <p className="text-xs sm:text-sm font-normal text-slate-500 mt-0.5">
              প্রশ্নের যাচাইকৃত ভুল ধরিয়ে অর্জিত পয়েন্ট ও লেনদেনের পূর্ণ ইতিহাস
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-normal text-slate-700 tabular-nums">
          আজ অর্জিত: {toBnNumber(todayEarned)} / {toBnNumber(dailyMax)} পয়েন্ট
        </span>
      </div>

      {/* System Disabled Notice */}
      {summary.isSystemEnabled === false && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3 flex items-start gap-2.5 text-sm font-normal text-amber-800">
          <AlertTriangle className="size-4 shrink-0 mt-0.5 text-amber-600" />
          <span>
            নতুন রিওয়ার্ড পয়েন্ট প্রদান সাময়িকভাবে বন্ধ রাখা হয়েছে। তবে আপনার
            বিদ্যমান ব্যালেন্স ও পূর্বের ইতিহাস সম্পূর্ণ নিরাপদ রয়েছে।
          </span>
        </div>
      )}

      {/* KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-purple-200 rounded-2xl p-5 flex items-start gap-3.5">
          <span className="p-2.5 rounded-xl bg-purple-50 text-primary border border-purple-200/70 shrink-0">
            <Award className="size-5" />
          </span>
          <div>
            <p className="text-sm font-normal text-slate-500">বর্তমান পয়েন্ট</p>
            <p className="text-2xl sm:text-3xl font-semibold text-primary mt-1 tabular-nums">
              {toBnNumber(summary.balance)}
            </p>
            <p className="text-xs font-normal text-slate-500 mt-0.5">
              ব্যবহারযোগ্য ব্যালেন্স
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-start gap-3.5">
          <span className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200/70 shrink-0">
            <Coins className="size-5" />
          </span>
          <div>
            <p className="text-sm font-normal text-slate-500">
              মোট অর্জিত পয়েন্ট
            </p>
            <p className="text-2xl sm:text-3xl font-semibold text-slate-900 mt-1 tabular-nums">
              {toBnNumber(summary.lifetimeEarned)}
            </p>
            <p className="text-xs font-normal text-slate-500 mt-0.5">
              সকল অনুমোদিত অর্জন
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-start gap-3.5">
          <span className="p-2.5 rounded-xl bg-slate-100 text-slate-600 border border-slate-200 shrink-0">
            <ShoppingBag className="size-5" />
          </span>
          <div>
            <p className="text-sm font-normal text-slate-500">
              ব্যবহৃত পয়েন্ট
            </p>
            <p className="text-2xl sm:text-3xl font-semibold text-slate-900 mt-1 tabular-nums">
              {toBnNumber(summary.lifetimeSpent)}
            </p>
            <p className="text-xs font-normal text-slate-500 mt-0.5">
              রিডেম্পশনে ব্যবহৃত
            </p>
          </div>
        </div>
      </div>

      {/* Coming Soon Redemption Notice */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 flex items-start gap-2.5 text-sm font-normal text-slate-600">
        <Info className="size-4 shrink-0 mt-0.5 text-slate-500" />
        <span>
          রিওয়ার্ড পয়েন্ট ব্যবহারের সুবিধা (যেমন ডিসকাউন্ট/ভাউচার) খুব শীঘ্রই
          যুক্ত করা হবে। বর্তমানে পয়েন্টের কোনো নগদ মূল্য নির্ধারিত নেই।
        </span>
      </div>

      {/* Live Earning Rules */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <h2 className="text-base font-medium text-slate-900 flex items-center gap-2">
            <CheckCircle2 className="size-4 text-emerald-600" />
            কীভাবে পয়েন্ট পাবেন
          </h2>
          <span className="text-xs font-normal text-slate-500">
            দৈনিক সর্বোচ্চ সীমা: {toBnNumber(dailyMax)} পয়েন্ট
          </span>
        </div>

        <p className="text-xs sm:text-sm font-normal text-slate-500">
          আপনার পাঠানো প্রশ্নের ভুল রিপোর্ট অ্যাডমিন বা কন্টেন্ট ম্যানেজার যাচাই
          করে সমাধান হিসেবে অনুমোদন করলেই নিচের নিয়ম অনুযায়ী পয়েন্ট যুক্ত হবে।
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {ISSUE_TYPE_META.map((item) => (
            <div
              key={item.key}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 flex flex-col justify-between gap-2"
            >
              <div>
                <p className="text-sm font-medium text-slate-800">
                  {item.label}
                </p>
                <p className="text-xs font-normal text-slate-500 mt-0.5 leading-snug">
                  {item.hint}
                </p>
              </div>
              <span className="inline-flex self-start items-center px-2.5 py-0.5 rounded-full bg-purple-50 text-primary border border-purple-200/70 text-xs font-normal tabular-nums">
                +{toBnNumber(pointsMap[item.key] ?? 0)} পয়েন্ট
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Point History Table */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-base font-medium text-slate-900">
              পয়েন্টের ইতিহাস
            </h2>
            <p className="text-xs font-normal text-slate-500 mt-0.5">
              মোট {toBnNumber(pagination.total)} টি লেনদেন
            </p>
          </div>

          <NativeSelect
            aria-label="লেনদেনের ধরণ ফিল্টার"
            value={direction}
            onChange={(e) => handleDirectionChange(e.target.value)}
            wrapperClassName="w-40"
            className="text-xs sm:text-sm font-normal"
          >
            <option value="all">সব লেনদেন</option>
            <option value="CREDIT">শুধু অর্জিত (+)</option>
            <option value="DEBIT">শুধু কর্তন/ব্যবহৃত (-)</option>
          </NativeSelect>
        </div>

        {isLoadingHistory ? (
          <div className="flex items-center justify-center py-12 text-slate-500 gap-2 text-sm">
            <Loader2 className="size-4 animate-spin text-primary" />
            <span>ইতিহাস লোড হচ্ছে...</span>
          </div>
        ) : isErrorHistory ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center space-y-2">
            <p className="text-sm font-normal text-rose-700">
              পয়েন্টের ইতিহাস লোড করতে ব্যর্থ হয়েছে।
            </p>
            <button
              type="button"
              onClick={() => refetchHistory()}
              className="px-4 py-1.5 rounded-lg border border-rose-300 bg-white text-xs text-rose-700 cursor-pointer"
            >
              আবার চেষ্টা করুন
            </button>
          </div>
        ) : entries.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-10 text-center space-y-1.5">
            <p className="text-sm font-medium text-slate-700">
              এখনো কোনো রিওয়ার্ড লেনদেন নেই
            </p>
            <p className="text-xs sm:text-sm font-normal text-slate-500">
              প্রশ্নের ভুল ধরিয়ে রিপোর্ট অনুমোদিত হলে এখানে আপনার পয়েন্ট জমা হবে।
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full min-w-[640px] text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <th className="py-2.5 px-3.5 font-medium">তারিখ</th>
                  <th className="py-2.5 px-3.5 font-medium">বিবরণ</th>
                  <th className="py-2.5 px-3.5 font-medium">ধরণ</th>
                  <th className="py-2.5 px-3.5 font-medium text-right">
                    পয়েন্ট
                  </th>
                  <th className="py-2.5 px-3.5 font-medium text-right">
                    অবশিষ্ট ব্যালেন্স
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {entries.map((entry) => {
                  const isCredit = entry.direction === "CREDIT";
                  return (
                    <tr key={entry._id}>
                      <td className="py-3 px-3.5 text-slate-500 font-normal whitespace-nowrap">
                        {formatBnDateTime(entry.createdAt)}
                      </td>
                      <td className="py-3 px-3.5 text-slate-800 font-normal">
                        <p>{entry.description}</p>
                        {entry.referenceLabel && (
                          <p className="text-xs text-slate-500 mt-0.5">
                            {entry.referenceLabel}
                          </p>
                        )}
                      </td>
                      <td className="py-3 px-3.5 font-normal whitespace-nowrap">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-xs border ${
                            entry.eventType === "POINT_REVERSAL"
                              ? "bg-amber-50 text-amber-800 border-amber-200"
                              : isCredit
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-rose-50 text-rose-700 border-rose-200"
                          }`}
                        >
                          {REWARD_EVENT_LABELS[entry.eventType] ||
                            entry.eventType}
                        </span>
                      </td>
                      <td
                        className={`py-3 px-3.5 text-right font-medium tabular-nums whitespace-nowrap ${
                          isCredit ? "text-emerald-700" : "text-rose-700"
                        }`}
                      >
                        {isCredit ? "+" : "-"}
                        {toBnNumber(entry.points)}
                      </td>
                      <td className="py-3 px-3.5 text-right text-slate-800 font-normal tabular-nums whitespace-nowrap">
                        {toBnNumber(entry.balanceAfter)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {pagination.pages > 1 && (
          <div className="flex items-center justify-between pt-1 text-xs sm:text-sm font-normal text-slate-600">
            <span>
              পৃষ্ঠা {toBnNumber(page)} / {toBnNumber(pagination.pages)}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 disabled:opacity-40 cursor-pointer"
              >
                পূর্ববর্তী
              </button>
              <button
                type="button"
                disabled={page >= pagination.pages}
                onClick={() =>
                  setPage((p) => Math.min(pagination.pages, p + 1))
                }
                className="px-3.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 disabled:opacity-40 cursor-pointer"
              >
                পরবর্তী
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
