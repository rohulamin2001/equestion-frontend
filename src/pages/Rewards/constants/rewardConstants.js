export const ISSUE_TYPE_META = [
  {
    key: "spelling_error",
    label: "বানান ভুল",
    hint: "প্রশ্ন, অপশন বা উত্তরে বানানগত ত্রুটি",
  },
  {
    key: "formatting_issue",
    label: "ফরমেটিং ঠিক নেই",
    hint: "লেআউট, চিহ্ন, সমীকরণ বা HTML সমস্যা",
  },
  {
    key: "question_error",
    label: "প্রশ্ন ভুল",
    hint: "অসম্পূর্ণ, অস্পষ্ট বা ভুল তথ্যযুক্ত প্রশ্ন",
  },
  {
    key: "solution_error",
    label: "সমাধান ভুল",
    hint: "ভুল সঠিক উত্তর বা ভুল ব্যাখ্যা/সমাধান",
  },
  {
    key: "other",
    label: "অন্যান্য",
    hint: "অন্য যেকোনো মানোন্নয়নমূলক ভুল",
  },
];

export const REWARD_EVENT_LABELS = {
  QUESTION_REPORT_APPROVED: "প্রশ্ন রিপোর্ট অনুমোদিত",
  REFERRAL_COMPLETED: "রেফারেল সম্পন্ন",
  ENGAGEMENT_MILESTONE: "অংশগ্রহণ মাইলফলক",
  ACHIEVEMENT_UNLOCKED: "অর্জন আনলক",
  ADMIN_CREDIT: "অ্যাডমিন পয়েন্ট যোগ",
  ADMIN_DEBIT: "অ্যাডমিন পয়েন্ট কর্তন",
  POINT_REVERSAL: "পয়েন্ট রিভার্সাল",
  REDEMPTION_RESERVED: "রিডেম্পশনে সংরক্ষিত",
  REDEMPTION_COMPLETED: "রিডেম্পশন সম্পন্ন",
  REDEMPTION_RELEASED: "রিডেম্পশন ফেরত",
  REDEMPTION_REFUNDED: "রিডেম্পশন রিফান্ড",
};

export const AUDIT_ACTION_LABELS = {
  SETTINGS_UPDATED: "সেটিংস পরিবর্তন",
  SYSTEM_ENABLED: "সিস্টেম চালু",
  SYSTEM_DISABLED: "সিস্টেম বন্ধ",
  MANUAL_CREDIT: "ম্যানুয়াল পয়েন্ট যোগ",
  MANUAL_DEBIT: "ম্যানুয়াল পয়েন্ট কর্তন",
  POINT_REVERSAL: "পয়েন্ট রিভার্সাল",
  RECONCILE_CHECK: "রিকনসাইল যাচাই",
};

export function toBnNumber(val) {
  return Number(val || 0).toLocaleString("bn-BD");
}

export function formatBnDateTime(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("bn-BD", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
