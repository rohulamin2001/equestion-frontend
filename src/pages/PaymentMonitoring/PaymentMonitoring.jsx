import { NativeSelect } from "@/components/ui/native-select";
import { useQueryClient } from "@tanstack/react-query";
import {
  Activity,
  CreditCard,
  RefreshCw,
  ShieldAlert,
  Webhook,
} from "lucide-react";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import PaymentAlertCards from "./components/PaymentAlertCards";
import PaymentAuditDrawer from "./components/PaymentAuditDrawer";
import PaymentsMonitorTab from "./components/PaymentsMonitorTab";
import SecurityEventsTab from "./components/SecurityEventsTab";
import WebhooksQueueTab from "./components/WebhooksQueueTab";
import { useMonitoringSummary } from "./hook/usePaymentMonitoring";

const TABS = [
  { id: "payments", label: "লেনদেন তালিকা", icon: CreditCard },
  { id: "webhooks", label: "ওয়েবহুক / IPN কিউ", icon: Webhook },
  { id: "events", label: "অডিট ও অ্যালার্ট ইভেন্ট", icon: ShieldAlert },
];

const RANGE_OPTIONS = [
  { value: "24h", label: "গত ২৪ ঘণ্টা" },
  { value: "7d", label: "গত ৭ দিন" },
  { value: "30d", label: "গত ৩০ দিন" },
  { value: "all", label: "সর্বমোট" },
];

export default function PaymentMonitoring() {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedPaymentId, setSelectedPaymentId] = useState(null);

  const tabParam = searchParams.get("tab");
  const activeTab = TABS.some((t) => t.id === tabParam) ? tabParam : "payments";

  const rangeParam = searchParams.get("range");
  const range = RANGE_OPTIONS.some((r) => r.value === rangeParam)
    ? rangeParam
    : "7d";

  const status = searchParams.get("status") || "";
  const processingStatus = searchParams.get("processingStatus") || "";
  const eventType = searchParams.get("eventType") || "";
  const source = searchParams.get("source") || "";
  const search = searchParams.get("search") || "";
  const page = Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10) || 1);

  const {
    data: summaryData,
    isLoading: summaryLoading,
    isFetching: summaryFetching,
  } = useMonitoringSummary(range);

  const updateParams = (updates) => {
    const next = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(updates)) {
      if (value === "" || value === null || value === undefined) {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    }
    setSearchParams(next, { replace: true });
  };

  const handleSelectAlertCard = ({ tab, filterKey, filterValue }) => {
    const next = new URLSearchParams();
    next.set("tab", tab);
    next.set("range", range);
    next.set("page", "1");
    if (filterKey && filterValue) {
      next.set(filterKey, filterValue);
    }
    setSearchParams(next, { replace: true });
  };

  const handleTabChange = (tabId) => {
    const next = new URLSearchParams();
    next.set("tab", tabId);
    next.set("range", range);
    next.set("page", "1");
    if (tabId === "events") {
      next.set("eventType", "CRITICAL");
    }
    setSearchParams(next, { replace: true });
  };

  const handleRefreshAll = () => {
    queryClient.invalidateQueries({ queryKey: ["paymentMonitoring"] });
  };

  return (
    <div className="space-y-5 pb-10 max-w-[1440px] mx-auto w-full font-bengali">
      {/* Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          <span className="size-10 rounded-xl bg-slate-100 text-slate-700 border border-slate-200 flex items-center justify-center shrink-0">
            <Activity className="size-5" />
          </span>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-semibold text-slate-900 leading-tight">
              পেমেন্ট মনিটরিং ও অডিট টাইমলাইন
            </h1>
            <p className="text-xs font-normal text-slate-500 mt-1">
              কেবল সুপার অ্যাডমিনের জন্য • লেনদেন, IPN ওয়েবহুক কিউ, অ্যামাউন্ট
              মিসম্যাচ ও নিরাপত্তা ইভেন্ট পর্যবেক্ষণ।
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="w-36">
            <NativeSelect
              size="md"
              value={range}
              onChange={(e) => updateParams({ range: e.target.value, page: 1 })}
            >
              {RANGE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </NativeSelect>
          </div>
          <button
            type="button"
            onClick={handleRefreshAll}
            className="inline-flex h-10 items-center gap-1.5 px-4 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-700 cursor-pointer shrink-0"
          >
            <RefreshCw
              className={`size-4 ${summaryFetching ? "animate-spin" : ""}`}
            />
            <span>রিফ্রেশ</span>
          </button>
        </div>
      </div>

      {/* Alert Cards */}
      <PaymentAlertCards
        summary={summaryData?.summary || {}}
        range={range}
        isLoading={summaryLoading}
        onSelectCard={handleSelectAlertCard}
      />

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        {TABS.map((tab) => {
          const IconComp = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabChange(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs sm:text-sm font-normal cursor-pointer ${
                isActive
                  ? "bg-primary text-white border-primary"
                  : "bg-white text-slate-700 border-slate-200"
              }`}
            >
              <IconComp className="size-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Tab Content */}
      {activeTab === "payments" && (
        <PaymentsMonitorTab
          status={status}
          search={search}
          range={range}
          page={page}
          onChangeFilter={updateParams}
          onOpenTimeline={(id) => setSelectedPaymentId(id)}
        />
      )}

      {activeTab === "webhooks" && (
        <WebhooksQueueTab
          processingStatus={processingStatus}
          search={search}
          range={range}
          page={page}
          onChangeFilter={updateParams}
        />
      )}

      {activeTab === "events" && (
        <SecurityEventsTab
          eventType={eventType}
          source={source}
          search={search}
          range={range}
          page={page}
          onChangeFilter={updateParams}
          onOpenTimeline={(id) => setSelectedPaymentId(id)}
        />
      )}

      {/* Audit Timeline Drawer / Modal */}
      <PaymentAuditDrawer
        paymentId={selectedPaymentId}
        open={Boolean(selectedPaymentId)}
        onClose={() => setSelectedPaymentId(null)}
      />
    </div>
  );
}
