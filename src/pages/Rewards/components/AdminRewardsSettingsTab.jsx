import { Loader2, Save } from "lucide-react";
import { useState } from "react";
import {
  AUDIT_ACTION_LABELS,
  ISSUE_TYPE_META,
  formatBnDateTime,
  toBnNumber,
} from "../constants/rewardConstants";

function buildDraftFromSettings(settings) {
  return {
    isSystemEnabled: Boolean(settings?.isSystemEnabled ?? true),
    pointsByIssueType: {
      spelling_error: settings?.pointsByIssueType?.spelling_error ?? 2,
      formatting_issue: settings?.pointsByIssueType?.formatting_issue ?? 2,
      question_error: settings?.pointsByIssueType?.question_error ?? 5,
      solution_error: settings?.pointsByIssueType?.solution_error ?? 5,
      other: settings?.pointsByIssueType?.other ?? 3,
    },
    dailyMaxPointsPerUser: settings?.dailyMaxPointsPerUser ?? 50,
    adminMaxPerTransaction:
      settings?.manualAdjustment?.adminMaxPerTransaction ?? 100,
    superAdminMaxPerTransaction:
      settings?.manualAdjustment?.superAdminMaxPerTransaction ?? 5000,
    maxReportsPerUserPerHour:
      settings?.rateLimits?.maxReportsPerUserPerHour ?? 20,
    reason: "",
  };
}

export default function AdminRewardsSettingsTab({
  settings,
  isLoading,
  auditLogs,
  updateSettingsMutation,
}) {
  const [draft, setDraft] = useState(() => buildDraftFromSettings(settings));
  const [prevVersion, setPrevVersion] = useState(
    settings?.settingsVersion || 0,
  );

  const currentVersion = settings?.settingsVersion || 0;
  if (settings && currentVersion !== prevVersion) {
    setPrevVersion(currentVersion);
    setDraft(buildDraftFromSettings(settings));
  }

  if (isLoading || !settings) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl py-16 flex items-center justify-center gap-2 text-slate-500 text-sm font-bengali">
        <Loader2 className="size-5 animate-spin text-primary" />
        <span>সেটিংস লোড হচ্ছে...</span>
      </div>
    );
  }

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await updateSettingsMutation.mutateAsync({
        isSystemEnabled: draft.isSystemEnabled,
        pointsByIssueType: {
          spelling_error: Number(draft.pointsByIssueType.spelling_error),
          formatting_issue: Number(draft.pointsByIssueType.formatting_issue),
          question_error: Number(draft.pointsByIssueType.question_error),
          solution_error: Number(draft.pointsByIssueType.solution_error),
          other: Number(draft.pointsByIssueType.other),
        },
        dailyMaxPointsPerUser: Number(draft.dailyMaxPointsPerUser),
        manualAdjustment: {
          adminMaxPerTransaction: Number(draft.adminMaxPerTransaction),
          superAdminMaxPerTransaction: Number(
            draft.superAdminMaxPerTransaction,
          ),
        },
        rateLimits: {
          maxReportsPerUserPerHour: Number(draft.maxReportsPerUserPerHour),
        },
        reason: draft.reason.trim(),
      });
      setDraft((prev) => ({ ...prev, reason: "" }));
    } catch {
      // handled by mutation toast
    }
  };

  return (
    <div className="space-y-5 font-bengali">
      <form
        onSubmit={handleSave}
        className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
          <div>
            <h3 className="text-base font-medium text-slate-900">
              গ্লোবাল রিওয়ার্ড সেটিংস
            </h3>
            <p className="text-xs sm:text-sm font-normal text-slate-500 mt-0.5">
              সংস্করণ: v{toBnNumber(settings.settingsVersion)} • সর্বশেষ আপডেট:{" "}
              {formatBnDateTime(settings.updatedAt)}
            </p>
          </div>
          <label className="inline-flex items-center gap-2.5 cursor-pointer select-none px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50">
            <input
              type="checkbox"
              checked={draft.isSystemEnabled}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  isSystemEnabled: e.target.checked,
                }))
              }
              className="size-4 accent-[#720A7B]"
            />
            <span className="text-xs sm:text-sm font-normal text-slate-800">
              {draft.isSystemEnabled
                ? "সিস্টেম চালু আছে"
                : "সিস্টেম বন্ধ (Kill Switch)"}
            </span>
          </label>
        </div>

        {/* Points per issue type */}
        <div className="space-y-3">
          <p className="text-sm font-medium text-slate-800">
            সমস্যার ধরণ অনুযায়ী পয়েন্টের হার
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {ISSUE_TYPE_META.map((item) => (
              <div key={item.key} className="space-y-1.5">
                <label className="text-xs sm:text-sm font-normal text-slate-600 block">
                  {item.label}
                </label>
                <input
                  type="number"
                  min="1"
                  max="1000"
                  step="1"
                  required
                  value={draft.pointsByIssueType[item.key]}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      pointsByIssueType: {
                        ...prev.pointsByIssueType,
                        [item.key]: e.target.value,
                      },
                    }))
                  }
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-800 tabular-nums"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Caps & Limits */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
          <div className="space-y-1.5">
            <label className="text-xs sm:text-sm font-normal text-slate-600 block">
              দৈনিক সর্বোচ্চ পয়েন্ট (প্রতি ইউজার)
            </label>
            <input
              type="number"
              min="1"
              max="10000"
              step="1"
              required
              value={draft.dailyMaxPointsPerUser}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  dailyMaxPointsPerUser: e.target.value,
                }))
              }
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-800 tabular-nums"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs sm:text-sm font-normal text-slate-600 block">
              Admin সীমা (প্রতি লেনদেন)
            </label>
            <input
              type="number"
              min="1"
              max="5000"
              step="1"
              required
              value={draft.adminMaxPerTransaction}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  adminMaxPerTransaction: e.target.value,
                }))
              }
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-800 tabular-nums"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs sm:text-sm font-normal text-slate-600 block">
              Super Admin সীমা (প্রতি লেনদেন)
            </label>
            <input
              type="number"
              min="1"
              max="100000"
              step="1"
              required
              value={draft.superAdminMaxPerTransaction}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  superAdminMaxPerTransaction: e.target.value,
                }))
              }
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-800 tabular-nums"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs sm:text-sm font-normal text-slate-600 block">
              ঘণ্টায় সর্বোচ্চ রিপোর্ট সীমা
            </label>
            <input
              type="number"
              min="1"
              max="200"
              step="1"
              required
              value={draft.maxReportsPerUserPerHour}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  maxReportsPerUserPerHour: e.target.value,
                }))
              }
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-800 tabular-nums"
            />
          </div>
        </div>

        <div className="space-y-1.5 pt-1">
          <label className="text-xs sm:text-sm font-normal text-slate-600 block">
            পরিবর্তনের নোট (ঐচ্ছিক)
          </label>
          <input
            type="text"
            maxLength={500}
            value={draft.reason}
            onChange={(e) =>
              setDraft((prev) => ({ ...prev, reason: e.target.value }))
            }
            placeholder="যেমন: প্রচারমূলক সময়ে পয়েন্টের হার বৃদ্ধি..."
            className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-normal text-slate-800"
          />
        </div>

        <div className="flex justify-end pt-2 border-t border-slate-100">
          <button
            type="submit"
            disabled={updateSettingsMutation.isPending}
            className="inline-flex h-10 items-center justify-center gap-1.5 px-5 rounded-xl bg-primary text-white text-sm font-normal cursor-pointer disabled:opacity-50"
          >
            {updateSettingsMutation.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            সেটিংস সংরক্ষণ করুন
          </button>
        </div>
      </form>

      {/* Recent Audit Logs */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
        <h3 className="text-base font-medium text-slate-900 border-b border-slate-100 pb-2.5">
          সাম্প্রতিক অডিট লগ
        </h3>
        {auditLogs.length === 0 ? (
          <p className="py-6 text-center text-sm font-normal text-slate-500">
            এখনো কোনো অডিট লগ রেকর্ড হয়নি।
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {auditLogs.map((log) => (
              <div
                key={log._id}
                className="py-2.5 flex flex-wrap items-start justify-between gap-2 text-xs sm:text-sm"
              >
                <div className="space-y-0.5 min-w-0">
                  <p className="text-slate-800 font-normal">
                    <span className="inline-flex px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-xs mr-2">
                      {AUDIT_ACTION_LABELS[log.action] || log.action}
                    </span>
                    {log.actorId?.fullName || "অ্যাডমিন"}
                    {log.targetUserId?.fullName
                      ? ` → ${log.targetUserId.fullName}`
                      : ""}
                  </p>
                  {log.reason && (
                    <p className="text-xs text-slate-500">{log.reason}</p>
                  )}
                </div>
                <span className="text-xs text-slate-400 whitespace-nowrap">
                  {formatBnDateTime(log.createdAt)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
