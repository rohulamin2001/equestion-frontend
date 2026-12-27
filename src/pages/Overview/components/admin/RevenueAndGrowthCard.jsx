import { BarChart3, CheckCircle2, CreditCard, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";
import {
  formatBanglaCurrency,
  formatShortBanglaDate,
  toBanglaDigits,
} from "../../hook/useAdminDashboard";

const VERSION_LABELS = {
  Bangla: "বাংলা",
  English: "ইংরেজি",
  Madrasah: "মাদ্রাসা",
};

/**
 * Displays 6-month paid revenue trend alongside latest subscriber payment orders.
 */
export default function RevenueAndGrowthCard({
  revenueTrend = [],
  recentOrders = [],
  subscribers = {},
}) {
  const maxRevenue = Math.max(
    1,
    ...revenueTrend.map((m) => Number(m.revenue) || 0),
  );

  return (
    <div className="lg:col-span-7 bg-white/85 backdrop-blur-md border border-slate-200/80 rounded-3xl p-4 sm:p-6 shadow-sm space-y-5 font-bengali">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="size-9 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200/70 flex items-center justify-center shrink-0">
            <TrendingUp className="size-4" />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base lg:text-lg font-semibold text-slate-800">
              আয় ও সাম্প্রতিক সাবস্ক্রিপশন অর্ডার
            </h2>
            <p className="text-xs sm:text-sm font-normal text-slate-500">
              গত ৬ মাসের সফল পেমেন্ট প্রবণতা ও সর্বশেষ লেনদেন
            </p>
          </div>
        </div>

        <Link
          to="/dashboard/subscribers"
          className="text-xs lg:text-sm font-normal text-[#720A7B] hover:text-[#900EB0] bg-purple-50 hover:bg-purple-100 px-3 py-1.5 rounded-xl border border-purple-200/70 transition whitespace-nowrap"
        >
          সব সাবস্ক্রাইবার →
        </Link>
      </div>

      {/* 6-Month Revenue Bar Chart */}
      <div className="rounded-2xl border border-slate-200/75 bg-slate-50/70 p-3.5 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs lg:text-sm">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
            <BarChart3 className="size-3.5 lg:size-4 text-[#900EB0]" />
            মাসিক আয় (গত ৬ মাস)
          </span>
          <div className="flex items-center gap-3 text-[11px] lg:text-xs text-slate-500">
            <span>
              শিক্ষক: {toBanglaDigits(subscribers?.teacherCount ?? 0)}
            </span>
            <span>•</span>
            <span>
              প্রতিষ্ঠান: {toBanglaDigits(subscribers?.institutionCount ?? 0)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-6 gap-2 sm:gap-3 items-end h-32 pt-2">
          {revenueTrend.map((month) => {
            const rev = Number(month.revenue) || 0;
            const heightPct =
              rev > 0 ? Math.max(14, Math.round((rev / maxRevenue) * 100)) : 6;
            return (
              <div
                key={month.key}
                className="flex flex-col items-center gap-1.5 h-full justify-end group"
              >
                <span className="text-[10px] lg:text-xs font-medium text-slate-500 truncate max-w-full">
                  {rev > 0 ? formatBanglaCurrency(rev) : "৳ ০"}
                </span>
                <div className="w-full max-w-[36px] flex-1 flex items-end">
                  <div
                    style={{ height: `${heightPct}%` }}
                    title={`${month.label}: ${formatBanglaCurrency(rev)} (${toBanglaDigits(month.ordersCount)} টি অর্ডার)`}
                    className={`w-full rounded-t-lg transition-all ${
                      rev > 0
                        ? "bg-gradient-to-t from-[#720A7B] to-[#B010CA] group-hover:opacity-90 shadow-sm"
                        : "bg-slate-200/80"
                    }`}
                  />
                </div>
                <span className="text-[11px] lg:text-xs font-medium text-slate-600">
                  {month.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Paid Orders */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs lg:text-sm text-slate-500">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
            <CreditCard className="size-3.5 lg:size-4 text-indigo-600" />
            সর্বশেষ সফল পেমেন্ট
          </span>
          <span className="text-[11px] lg:text-xs">
            ফ্রি: {toBanglaDigits(subscribers?.freeCount ?? 0)} • মেয়াদ শেষ:{" "}
            {toBanglaDigits(subscribers?.expiredCount ?? 0)}
          </span>
        </div>

        {recentOrders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center text-xs lg:text-sm text-slate-500">
            এখনো কোনো সফল পেমেন্ট রেকর্ড পাওয়া যায়নি।
          </div>
        ) : (
          <div className="space-y-2">
            {recentOrders.map((order) => (
              <div
                key={order._id}
                className="p-3 rounded-2xl border border-slate-200/80 bg-white hover:border-purple-200 hover:bg-purple-50/20 transition flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-2.5"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[13px] sm:text-sm lg:text-[15px] font-medium text-slate-800 truncate">
                      {order.buyerName}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] lg:text-xs bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <CheckCircle2 className="size-2.5 lg:size-3" />
                      সফল
                    </span>
                  </div>
                  <p className="text-xs lg:text-[13px] text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="text-slate-700">{order.planTitle}</span>
                    {order.version && (
                      <>
                        <span>•</span>
                        <span>
                          {VERSION_LABELS[order.version] || order.version}
                        </span>
                      </>
                    )}
                    {order.paymentMethod && (
                      <>
                        <span>•</span>
                        <span>{order.paymentMethod}</span>
                      </>
                    )}
                    {order.paidAt && (
                      <>
                        <span>•</span>
                        <span className="text-slate-400">
                          {formatShortBanglaDate(order.paidAt)}
                        </span>
                      </>
                    )}
                  </p>
                </div>

                <div className="flex items-center justify-between sm:block sm:text-right border-t border-slate-100 pt-2 sm:border-t-0 sm:pt-0 shrink-0">
                  <span className="text-sm lg:text-[15px] font-semibold text-emerald-700 tabular-nums">
                    {formatBanglaCurrency(order.amount)}
                  </span>
                  {order.orderNumber && (
                    <span className="sm:block text-[10px] lg:text-xs text-slate-400 font-mono">
                      #{order.orderNumber}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
