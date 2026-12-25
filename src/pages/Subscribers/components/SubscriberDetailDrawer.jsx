import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { CLASSES_MAP, MADRASAH_CLASSES_MAP } from "@/constants/classes";
import {
  AlertTriangle,
  Award,
  Ban,
  Building2,
  CalendarPlus,
  CheckCircle2,
  CreditCard,
  Edit3,
  Eye,
  FileText,
  GraduationCap,
  HelpCircle,
  KeyRound,
  Laptop,
  Loader2,
  LogOut,
  MapPin,
  MessageCircle,
  MessageSquare,
  Monitor,
  PauseCircle,
  Phone,
  PlayCircle,
  Plus,
  PlusCircle,
  Printer,
  ScanLine,
  Send,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  StickyNote,
  Trash2,
  User,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import {
  INSTITUTION_TYPE_LABELS,
  STATUS_META,
  VERSION_LABELS,
  formatBengaliDate,
  formatCurrencyBDT,
  formatRelativeTime,
  getRemainingDaysText,
  toWhatsAppPhone,
} from "../constants/subscriberConstants";

const DRAWER_TABS = [
  { id: "overview", label: "প্রোফাইল", icon: User },
  { id: "subscriptions", label: "সাবস্ক্রিপশন", icon: CreditCard },
  { id: "orders", label: "অর্ডার ও ইনভয়েস", icon: FileText },
  { id: "usage", label: "অ্যানালিটিক্স", icon: ScanLine },
  { id: "security", label: "সিকিউরিটি", icon: Laptop },
  { id: "support", label: "টিকিট ও নোট", icon: StickyNote },
];

export default function SubscriberDetailDrawer({
  open,
  onClose,
  detailsData,
  loading,
  isSuperAdmin,
  onOpenAssign,
  onOpenExtend,
  onToggleSubSuspension,
  onDeleteSub,
  onOpenSuspendAccount,
  onOpenEditProfile,
  onOpenResetPassword,
  onReset2FA,
  onRevokeSession,
  onAddNote,
  onDeleteNote,
  onOpenSms,
  onOpenInvoice,
  onImpersonate,
  mutationsPending,
}) {
  const [activeTab, setActiveTab] = useState("overview");
  const [noteInput, setNoteInput] = useState("");
  const [nowTs] = useState(() => Date.now());

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !document.querySelector('[role="dialog"]')) {
        onClose?.();
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  const subscriber = detailsData?.subscriber;
  const orders = detailsData?.orders || [];
  const tickets = detailsData?.tickets || [];
  const usageStats = detailsData?.usageStats || {};
  const packages = detailsData?.packages || [];
  const packageMap = Object.fromEntries(packages.map((p) => [p.packageId, p]));

  const displayName =
    subscriber?.fullName ||
    `${subscriber?.firstName || ""} ${subscriber?.lastName || ""}`.trim() ||
    "সাবস্ক্রাইবার";
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const statusInfo =
    STATUS_META[subscriber?.subscriberStatus] || STATUS_META.free;
  const waPhone = toWhatsAppPhone(subscriber?.phoneNumber);

  const getSubTitle = (sub) => {
    if (sub.purchaseType === "Package" && sub.packageId) {
      return packageMap[sub.packageId]?.title || sub.packageId;
    }
    if (sub.purchaseType === "Class") {
      return `শ্রেণি: ${sub.classNames?.join(", ") || "—"}`;
    }
    if (sub.purchaseType === "Subject") {
      const names = (sub.subjectIds || [])
        .map((s) => (typeof s === "object" ? s.subjectName : s))
        .filter(Boolean);
      return names.length > 0
        ? `বিষয়: ${names.join(", ")}`
        : `বিষয় (${sub.subjectIds?.length || 0}টি)`;
    }
    return "সাবস্ক্রিপশন";
  };

  const extraClassLabels = {
    "Class 9": "৯ম শ্রেণী",
    "Class 10": "১০ম শ্রেণী",
    "Class 11": "একাদশ শ্রেণী",
    "Class 12": "দ্বাদশ শ্রেণী",
    "Class 11-12": "একাদশ/দ্বাদশ শ্রেণী",
  };

  const formatClassLabel = (rawClass, version) => {
    const val = String(rawClass || "").trim();
    if (!val) return "";
    const mapList =
      version === "Madrasah" ? MADRASAH_CLASSES_MAP : CLASSES_MAP;
    const matched = mapList.find((c) => c.value === val);
    if (matched) return matched.label;
    return extraClassLabels[val] || val;
  };

  const getSubActiveClasses = (sub) => {
    const collected = [];
    if (Array.isArray(sub.classNames) && sub.classNames.length > 0) {
      collected.push(...sub.classNames);
    } else if (sub.purchaseType === "Package") {
      const pkgIds = [
        ...(sub.packageId ? [sub.packageId] : []),
        ...(Array.isArray(sub.packageIds) ? sub.packageIds : []),
      ];
      for (const pid of pkgIds) {
        const pkgClasses = packageMap[pid]?.classes;
        if (Array.isArray(pkgClasses) && pkgClasses.length > 0) {
          collected.push(...pkgClasses);
        }
      }
    }
    return Array.from(
      new Set(
        collected.map((c) => String(c || "").trim()).filter(Boolean),
      ),
    );
  };

  const handleNoteSubmit = async (e) => {
    e.preventDefault();
    if (!noteInput.trim() || !subscriber) return;
    await onAddNote({ userId: subscriber._id, note: noteInput.trim() });
    setNoteInput("");
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[9990] flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="fixed inset-0 bg-black/45 backdrop-blur-xs"
            onClick={onClose}
            aria-hidden
          />

          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{
              type: "spring",
              stiffness: 320,
              damping: 32,
              mass: 0.85,
            }}
            className="relative z-10 w-full max-w-3xl bg-white h-full shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Drawer Header */}
            <div className="px-5 sm:px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-slate-50 via-purple-50/30 to-white flex items-start justify-between gap-4">
              {loading || !subscriber ? (
                <div className="flex items-center gap-3 py-2">
                  <Loader2 className="size-5 animate-spin text-primary" />
                  <span className="text-sm sm:text-base font-normal text-slate-600 font-bengali">
                    সাবস্ক্রাইবারের তথ্য লোড হচ্ছে...
                  </span>
                </div>
              ) : (
                <div className="flex items-start gap-3.5 min-w-0">
                  <Avatar className="size-12 rounded-2xl border border-purple-200/70 shrink-0 shadow-xs">
                    <AvatarImage
                      src={subscriber.imageUrl}
                      alt={displayName}
                      className="object-cover"
                    />
                    <AvatarFallback className="bg-purple-50 text-primary font-medium">
                      {initials || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-lg sm:text-xl font-medium text-slate-900 truncate">
                        {displayName}
                      </h2>
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs sm:text-[13px] font-normal border font-bengali ${statusInfo.badgeClass}`}
                      >
                        <span
                          className={`size-1.5 rounded-full ${statusInfo.dotClass}`}
                        />
                        {statusInfo.label}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-500">
                      <span className="font-normal text-slate-700 font-sans">
                        {subscriber.phoneNumber}
                      </span>
                      {subscriber.institutionName && (
                        <>
                          <span>•</span>
                          <span className="font-bengali truncate max-w-[260px]">
                            {subscriber.institutionName}
                          </span>
                        </>
                      )}
                    </div>
                    {/* Quick Communication & Action Pills */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-1 font-bengali">
                      <a
                        href={`tel:${subscriber.phoneNumber}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-normal transition"
                      >
                        <Phone className="size-3.5" /> কল
                      </a>
                      {waPhone && (
                        <a
                          href={`https://wa.me/${waPhone}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-normal transition"
                        >
                          <MessageCircle className="size-3.5" /> WhatsApp
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => onOpenSms([subscriber])}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-normal transition cursor-pointer"
                      >
                        <MessageSquare className="size-3.5" /> SMS
                      </button>
                      {isSuperAdmin && (
                        <button
                          type="button"
                          onClick={() => onImpersonate(subscriber)}
                          disabled={mutationsPending.impersonate}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200/70 text-xs font-normal transition cursor-pointer"
                        >
                          <Eye className="size-3.5" /> View as User
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition cursor-pointer shrink-0"
                aria-label="বন্ধ করুন"
              >
                <X className="size-5" />
              </button>
            </div>

            {/* Drawer Tabs */}
            {!loading && subscriber && (
              <>
                <div className="px-4 sm:px-5 py-2.5 border-b border-slate-100 bg-slate-50/70 shrink-0">
                  <div className="flex flex-wrap sm:flex-nowrap items-center sm:justify-between gap-1 p-1 rounded-xl bg-slate-200/60 border border-slate-200/70">
                    {DRAWER_TABS.map((tab) => {
                      const Icon = tab.icon;
                      const active = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setActiveTab(tab.id)}
                          className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs whitespace-nowrap cursor-pointer font-bengali ${
                            active
                              ? "bg-white text-primary font-medium ring-1 ring-purple-200/80"
                              : "text-slate-600 font-normal hover:text-slate-900 hover:bg-white/60"
                          }`}
                        >
                          <Icon className="size-3.5 shrink-0" />
                          <span>{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Drawer Tab Body */}
                <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 font-bengali bg-slate-50/30">
                  {/* TAB 1: OVERVIEW & INSTITUTION */}
                  {activeTab === "overview" && (
                    <div className="space-y-4">
                      {subscriber.isAccountSuspended && (
                        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 flex items-start gap-3 text-sm text-rose-800">
                          <AlertTriangle className="size-4 shrink-0 mt-0.5 text-rose-600" />
                          <div>
                            <p className="font-medium">
                              এই অ্যাকাউন্টটি স্থগিত করা রয়েছে
                            </p>
                            {subscriber.accountSuspendedReason && (
                              <p className="mt-0.5 text-rose-700 font-normal">
                                কারণ: {subscriber.accountSuspendedReason}
                              </p>
                            )}
                          </div>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-base font-medium text-slate-800">
                          ব্যক্তিগত ও প্রতিষ্ঠানের তথ্য
                        </h3>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenEditProfile(subscriber)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs sm:text-sm font-normal text-slate-700 cursor-pointer"
                          >
                            <Edit3 className="size-3.5" /> তথ্য এডিট করুন
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenSuspendAccount(subscriber)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-normal cursor-pointer border ${
                              subscriber.isAccountSuspended
                                ? "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                                : "bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100"
                            }`}
                          >
                            {subscriber.isAccountSuspended ? (
                              <>
                                <CheckCircle2 className="size-3.5" /> অ্যাকাউন্ট
                                সচল করুন
                              </>
                            ) : (
                              <>
                                <Ban className="size-3.5" /> অ্যাকাউন্ট ব্লক
                                করুন
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm">
                        <div className="bg-white rounded-xl border border-slate-200/70 p-4 space-y-2.5">
                          <p className="text-xs font-normal text-slate-500 flex items-center gap-1.5">
                            {subscriber.userType === "Institution" ? (
                              <Building2 className="size-4" />
                            ) : (
                              <GraduationCap className="size-4" />
                            )}
                            সাধারণ পরিচয়
                          </p>
                          <div className="space-y-2 text-slate-700 font-normal">
                            <p>
                              <span className="text-slate-500">ধরন:</span>{" "}
                              <span className="text-slate-800">
                                {subscriber.userType === "Institution"
                                  ? "প্রতিষ্ঠান (Institution)"
                                  : subscriber.userType === "Teacher"
                                    ? "শিক্ষক (Teacher)"
                                    : "অনবোর্ডিং সম্পন্ন হয়নি"}
                              </span>
                            </p>
                            {subscriber.designation && (
                              <p>
                                <span className="text-slate-500">পদবি:</span>{" "}
                                {subscriber.designation}
                              </p>
                            )}
                            <p>
                              <span className="text-slate-500">ইমেইল:</span>{" "}
                              <span className="font-sans">
                                {subscriber.email ||
                                  subscriber.officialEmail ||
                                  "—"}
                              </span>
                            </p>
                            <p>
                              <span className="text-slate-500">
                                যোগদানের তারিখ:
                              </span>{" "}
                              {formatBengaliDate(subscriber.createdAt)}
                            </p>
                            <p>
                              <span className="text-slate-500">
                                মোট খরচ (LTV):
                              </span>{" "}
                              <span className="font-medium text-primary">
                                {formatCurrencyBDT(subscriber.totalSpent || 0)}
                              </span>
                            </p>
                            <div className="pt-1 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100">
                              <span className="inline-flex items-center gap-1.5 text-slate-600">
                                <Award className="size-3.5 text-primary shrink-0" />
                                রিওয়ার্ড পয়েন্ট:{" "}
                                <span className="font-medium text-primary tabular-nums">
                                  {Number(
                                    subscriber.rewardPointsBalance || 0,
                                  ).toLocaleString("bn-BD")}
                                </span>
                                <span className="text-xs text-slate-400">
                                  (অর্জিত:{" "}
                                  {Number(
                                    subscriber.rewardPointsLifetimeEarned || 0,
                                  ).toLocaleString("bn-BD")}
                                  )
                                </span>
                              </span>
                              <Link
                                to={`/dashboard/admin/rewards?tab=ledger&userId=${subscriber._id}`}
                                onClick={onClose}
                                className="text-xs text-primary underline underline-offset-2 font-normal whitespace-nowrap"
                              >
                                লেজার / সমন্বয়
                              </Link>
                            </div>
                          </div>
                        </div>

                        <div className="bg-white rounded-xl border border-slate-200/70 p-4 space-y-2.5">
                          <p className="text-xs font-normal text-slate-500 flex items-center gap-1.5">
                            <Building2 className="size-4" /> প্রতিষ্ঠানের বিবরণ
                          </p>
                          <div className="space-y-2 text-slate-700 font-normal">
                            <p>
                              <span className="text-slate-500">নাম:</span>{" "}
                              <span className="text-slate-800">
                                {subscriber.institutionName || "—"}
                              </span>
                            </p>
                            <p>
                              <span className="text-slate-500">
                                ধরন ও মিডিয়াম:
                              </span>{" "}
                              {INSTITUTION_TYPE_LABELS[
                                subscriber.institutionType
                              ] || "—"}{" "}
                              {subscriber.institutionMedium
                                ? `(${subscriber.institutionMedium})`
                                : ""}
                            </p>
                            <p>
                              <span className="text-slate-500">
                                EIIN / কোড:
                              </span>{" "}
                              {subscriber.eiin || "—"} /{" "}
                              {subscriber.institutionCode || "—"}
                            </p>
                            <p>
                              <span className="text-slate-500">
                                শিক্ষার্থী সংখ্যা:
                              </span>{" "}
                              {subscriber.studentCountRange || "—"}
                            </p>
                            {subscriber.addressInfo?.fullAddress && (
                              <p className="flex items-start gap-1.5 text-slate-600 pt-0.5">
                                <MapPin className="size-4 shrink-0 mt-0.5 text-slate-400" />
                                <span>
                                  {[
                                    subscriber.addressInfo.fullAddress,
                                    subscriber.addressInfo.upazila,
                                    subscriber.addressInfo.district,
                                  ]
                                    .filter(Boolean)
                                    .join(", ")}
                                </span>
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 2: SUBSCRIPTIONS */}
                  {activeTab === "subscriptions" && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-base font-medium text-slate-800">
                          সাবস্ক্রিপশন ও এক্সেসসমূহ (
                          {(
                            subscriber.subscriptions?.length || 0
                          ).toLocaleString("bn-BD")}
                          )
                        </h3>
                        <button
                          type="button"
                          onClick={() => onOpenAssign(subscriber)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary text-white text-xs sm:text-sm font-normal hover:bg-primary/90 cursor-pointer"
                        >
                          <PlusCircle className="size-4" /> নতুন প্ল্যান দিন
                        </button>
                      </div>

                      {!subscriber.subscriptions ||
                      subscriber.subscriptions.length === 0 ? (
                        <div className="bg-white rounded-xl border border-slate-200/70 p-8 text-center text-sm text-slate-400">
                          এই গ্রাহকের কোনো সাবস্ক্রিপশন নেই।
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {subscriber.subscriptions.map((sub) => {
                            const isExpired =
                              new Date(sub.endDate).getTime() <= nowTs;
                            const activeClasses = getSubActiveClasses(sub);
                            return (
                              <div
                                key={sub._id}
                                className={`bg-white rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                                  sub.isSuspended
                                    ? "border-rose-200 bg-rose-50/30"
                                    : isExpired
                                      ? "border-slate-200 opacity-75"
                                      : "border-purple-200/70"
                                }`}
                              >
                                <div className="space-y-1.5 min-w-0">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <p className="text-sm sm:text-base font-medium text-slate-800">
                                      {getSubTitle(sub)}
                                    </p>
                                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-xs font-normal">
                                      {VERSION_LABELS[sub.version] ||
                                        sub.version}
                                    </span>
                                    {sub.assignedByAdmin?.isManual && (
                                      <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 text-xs font-normal">
                                        অ্যাডমিন বরাদ্দ
                                      </span>
                                    )}
                                    {sub.isSuspended && (
                                      <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-700 text-xs font-normal">
                                        স্থগিত
                                      </span>
                                    )}
                                    {!sub.isSuspended && isExpired && (
                                      <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-600 text-xs font-normal">
                                        মেয়াদ শেষ
                                      </span>
                                    )}
                                  </div>
                                  {activeClasses.length > 0 && (
                                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                                      <span className="text-xs font-normal text-slate-500">
                                        সক্রিয় ক্লাস:
                                      </span>
                                      {activeClasses.map((cls) => (
                                        <span
                                          key={cls}
                                          className="px-2 py-0.5 rounded-md bg-purple-50 text-primary border border-purple-200/70 text-xs font-normal"
                                        >
                                          {formatClassLabel(cls, sub.version)}
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                  {activeClasses.length === 0 &&
                                    sub.purchaseType === "Package" && (
                                      <p className="text-xs font-normal text-slate-400">
                                        সক্রিয় ক্লাস: প্যাকেজ অনুযায়ী নির্ধারিত হয়নি
                                      </p>
                                    )}
                                  <p className="text-xs sm:text-sm text-slate-500 font-normal">
                                    শুরু: {formatBengaliDate(sub.startDate)} •
                                    মেয়াদ শেষ:{" "}
                                    <span className="text-slate-700">
                                      {formatBengaliDate(sub.endDate)}
                                    </span>{" "}
                                    ({getRemainingDaysText(sub.endDate)})
                                  </p>
                                  {sub.assignedByAdmin?.note && (
                                    <p className="text-xs text-slate-400 italic">
                                      নোট: {sub.assignedByAdmin.note}
                                    </p>
                                  )}
                                </div>

                                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onOpenExtend({
                                        user: subscriber,
                                        subscription: sub,
                                      })
                                    }
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-normal cursor-pointer"
                                  >
                                    <CalendarPlus className="size-3.5" /> মেয়াদ
                                    বাড়ান
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onToggleSubSuspension({
                                        userId: subscriber._id,
                                        subscriptionId: sub._id,
                                        payload: {
                                          isSuspended: !sub.isSuspended,
                                        },
                                      })
                                    }
                                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-normal cursor-pointer ${
                                      sub.isSuspended
                                        ? "bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                                        : "bg-amber-50 text-amber-700 hover:bg-amber-100"
                                    }`}
                                  >
                                    {sub.isSuspended ? (
                                      <>
                                        <PlayCircle className="size-3.5" /> চালু
                                        করুন
                                      </>
                                    ) : (
                                      <>
                                        <PauseCircle className="size-3.5" />{" "}
                                        স্থগিত
                                      </>
                                    )}
                                  </button>
                                  {isSuperAdmin && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onDeleteSub({
                                          userId: subscriber._id,
                                          subscriptionId: sub._id,
                                        })
                                      }
                                      className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                                      title="সাবস্ক্রিপশন মুছুন"
                                    >
                                      <Trash2 className="size-4" />
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB 3: ORDERS & INVOICES */}
                  {activeTab === "orders" && (
                    <div className="space-y-3.5">
                      <h3 className="text-base font-medium text-slate-800">
                        পেমেন্ট ও অর্ডার হিস্ট্রি (
                        {orders.length.toLocaleString("bn-BD")})
                      </h3>

                      {orders.length === 0 ? (
                        <div className="bg-white rounded-xl border border-slate-200/70 p-8 text-center text-sm text-slate-400">
                          এখনো কোনো অর্ডার বা পেমেন্ট রেকর্ড নেই।
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {orders.map((ord) => (
                            <div
                              key={ord._id}
                              className="bg-white rounded-xl border border-slate-200/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm"
                            >
                              <div className="space-y-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-mono font-normal text-slate-800">
                                    #{ord.orderNumber}
                                  </span>
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-xs font-normal ${
                                      ord.status === "PAID"
                                        ? "bg-emerald-50 text-emerald-700"
                                        : ord.status === "PENDING"
                                          ? "bg-amber-50 text-amber-700"
                                          : "bg-rose-50 text-rose-700"
                                    }`}
                                  >
                                    {ord.status}
                                  </span>
                                </div>
                                <p className="font-medium text-slate-700">
                                  {ord.packageSnapshot?.title ||
                                    ord.purchaseType}{" "}
                                  ({VERSION_LABELS[ord.version] || ord.version})
                                </p>
                                <p className="text-xs sm:text-sm text-slate-500 font-normal">
                                  তারিখ: {formatBengaliDate(ord.createdAt)} •
                                  পেমেন্ট:{" "}
                                  <span className="text-slate-800">
                                    {formatCurrencyBDT(ord.finalAmount)}
                                  </span>
                                  {ord.discountAmount > 0 &&
                                    ` (ছাড়: ${formatCurrencyBDT(ord.discountAmount)})`}
                                </p>
                                {ord.affiliateSnapshot?.affiliateId && (
                                  <p className="text-xs text-purple-600 font-normal">
                                    অ্যাফিলিয়েট রেফারেল:{" "}
                                    {ord.affiliateSnapshot.affiliateId
                                      .fullName ||
                                      ord.affiliateSnapshot.couponCode}
                                  </p>
                                )}
                              </div>

                              <button
                                type="button"
                                onClick={() => onOpenInvoice(ord, subscriber)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-primary hover:text-white text-slate-700 text-xs sm:text-sm font-normal transition cursor-pointer shrink-0"
                              >
                                <Printer className="size-3.5" /> ইনভয়েস দেখুন
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB 4: USAGE ANALYTICS */}
                  {activeTab === "usage" && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                        <div className="bg-white rounded-xl border border-slate-200/70 p-4 space-y-1">
                          <p className="text-xs sm:text-sm text-slate-500 font-normal flex items-center gap-1.5">
                            <FileText className="size-4 text-indigo-500" />{" "}
                            তৈরিকৃত প্রশ্নপত্র
                          </p>
                          <p className="text-2xl font-semibold text-slate-800">
                            {(usageStats.questionSetsCount || 0).toLocaleString(
                              "bn-BD",
                            )}
                          </p>
                        </div>
                        <div className="bg-white rounded-xl border border-slate-200/70 p-4 space-y-1">
                          <p className="text-xs sm:text-sm text-slate-500 font-normal flex items-center gap-1.5">
                            <KeyRound className="size-4 text-purple-500" /> OMR
                            টোকেন তৈরি
                          </p>
                          <p className="text-2xl font-semibold text-slate-800">
                            {(usageStats.omrTokensCount || 0).toLocaleString(
                              "bn-BD",
                            )}
                          </p>
                        </div>
                        <div className="bg-white rounded-xl border border-slate-200/70 p-4 space-y-1">
                          <p className="text-xs sm:text-sm text-slate-500 font-normal flex items-center gap-1.5">
                            <ScanLine className="size-4 text-emerald-500" /> OMR
                            মূল্যায়ন স্ক্যান
                          </p>
                          <p className="text-2xl font-semibold text-slate-800">
                            {(
                              usageStats.omrEvaluationsCount || 0
                            ).toLocaleString("bn-BD")}
                          </p>
                        </div>
                      </div>

                      {usageStats.recentQuestionSets?.length > 0 && (
                        <div className="bg-white rounded-xl border border-slate-200/70 p-4 space-y-2.5">
                          <h4 className="text-sm font-medium text-slate-700">
                            সাম্প্রতিক তৈরিকৃত প্রশ্নপত্র
                          </h4>
                          <div className="divide-y divide-slate-100 text-sm">
                            {usageStats.recentQuestionSets.map((qs) => (
                              <div
                                key={qs._id}
                                className="py-2.5 flex items-center justify-between gap-2"
                              >
                                <div>
                                  <p className="font-normal text-slate-800">
                                    {qs.examName}
                                  </p>
                                  <p className="text-xs text-slate-500">
                                    {qs.className} • {qs.subjectName} (
                                    {qs.category})
                                  </p>
                                </div>
                                <span className="text-xs text-slate-400">
                                  {formatBengaliDate(qs.createdAt)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="rounded-xl border border-slate-200/70 bg-slate-50 p-3.5 text-xs sm:text-sm text-slate-500 flex items-center gap-2">
                        <Monitor className="size-4 text-slate-400 shrink-0" />
                        <span>
                          অনলাইন পরীক্ষা মডিউল চালু হলে এখানে অনলাইন এক্সামের
                          পরিসংখ্যানও স্বয়ংক্রিয়ভাবে যুক্ত হবে।
                        </span>
                      </div>
                    </div>
                  )}

                  {/* TAB 5: DEVICES & SECURITY */}
                  {activeTab === "security" && (
                    <div className="space-y-4">
                      <div className="bg-white rounded-xl border border-slate-200/70 p-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="space-y-1 text-sm">
                          <p className="font-medium text-slate-800 flex items-center gap-1.5">
                            {subscriber.twoFactorEnabled ? (
                              <ShieldCheck className="size-4 text-emerald-600" />
                            ) : (
                              <ShieldOff className="size-4 text-slate-400" />
                            )}
                            ২-স্টেপ ভেরিফিকেশন (2FA):{" "}
                            {subscriber.twoFactorEnabled
                              ? "চালু আছে"
                              : "বন্ধ আছে"}
                          </p>
                          <p className="text-xs sm:text-sm text-slate-500 font-normal">
                            গ্রাহকের পাসওয়ার্ড ভুলে গেলে বা সিম হারিয়ে গেলে
                            নিচের বাটন থেকে সহায়তা করুন।
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenResetPassword(subscriber)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs sm:text-sm font-normal cursor-pointer"
                          >
                            <KeyRound className="size-3.5" /> পাসওয়ার্ড রিসেট
                          </button>
                          {subscriber.twoFactorEnabled && (
                            <button
                              type="button"
                              onClick={() => onReset2FA(subscriber._id)}
                              disabled={mutationsPending.reset2FA}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs sm:text-sm font-normal cursor-pointer"
                            >
                              <ShieldAlert className="size-3.5" /> 2FA রিসেট
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-sm font-medium text-slate-700">
                          লগইনকৃত ডিভাইসসমূহ (
                          {(
                            subscriber.deviceSessions?.length || 0
                          ).toLocaleString("bn-BD")}
                          টি)
                        </h4>
                        {subscriber.deviceSessions?.length > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              onRevokeSession({ userId: subscriber._id })
                            }
                            disabled={mutationsPending.revokeSession}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-normal cursor-pointer"
                          >
                            <LogOut className="size-3.5" /> সব ডিভাইস লগআউট করান
                          </button>
                        )}
                      </div>

                      {!subscriber.deviceSessions ||
                      subscriber.deviceSessions.length === 0 ? (
                        <div className="bg-white rounded-xl border border-slate-200/70 p-6 text-center text-sm text-slate-400">
                          বর্তমানে কোনো অ্যাক্টিভ ডিভাইস সেশন নেই।
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          {subscriber.deviceSessions.map((sess) => (
                            <div
                              key={sess.sessionId}
                              className="bg-white rounded-xl border border-slate-200/70 p-3.5 flex items-center justify-between gap-3 text-sm"
                            >
                              <div className="space-y-0.5 min-w-0">
                                <p className="font-normal text-slate-800">
                                  {sess.deviceType || "Device"} •{" "}
                                  {sess.browser || "Browser"} ({sess.os || "OS"}
                                  )
                                </p>
                                <p className="text-xs text-slate-500 font-sans">
                                  IP: {sess.ipAddress || "অজানা"} • সক্রিয়:{" "}
                                  {formatRelativeTime(sess.lastActiveAt)}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  onRevokeSession({
                                    userId: subscriber._id,
                                    sessionId: sess.sessionId,
                                  })
                                }
                                className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-xs font-normal cursor-pointer shrink-0"
                              >
                                লগআউট
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB 6: SUPPORT TICKETS & ADMIN NOTES */}
                  {activeTab === "support" && (
                    <div className="space-y-5">
                      {/* Admin Internal Notes */}
                      <div className="bg-white rounded-xl border border-slate-200/70 p-4 space-y-3">
                        <h3 className="text-sm font-medium text-slate-800 flex items-center gap-1.5">
                          <StickyNote className="size-4 text-amber-500" />{" "}
                          অ্যাডমিন ইন্টারনাল নোটস (শুধুমাত্র অ্যাডমিনদের জন্য)
                        </h3>

                        <form
                          onSubmit={handleNoteSubmit}
                          className="flex gap-2"
                        >
                          <input
                            type="text"
                            placeholder="নতুন নোট লিখুন (যেমন: ফোনে কথা হয়েছে, রিনিউ করবে)..."
                            value={noteInput}
                            onChange={(e) => setNoteInput(e.target.value)}
                            className="flex-1 h-10 px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-primary"
                          />
                          <button
                            type="submit"
                            disabled={
                              mutationsPending.addNote || !noteInput.trim()
                            }
                            className="inline-flex items-center gap-1 px-4 h-10 rounded-xl bg-primary text-white text-xs sm:text-sm font-normal hover:bg-primary/90 disabled:opacity-50 cursor-pointer"
                          >
                            <Plus className="size-4" /> যোগ করুন
                          </button>
                        </form>

                        {subscriber.adminNotes?.length > 0 ? (
                          <div className="space-y-2 max-h-48 overflow-y-auto pt-1">
                            {subscriber.adminNotes.map((n) => (
                              <div
                                key={n._id}
                                className="p-3 rounded-xl bg-amber-50/50 border border-amber-200/60 flex items-start justify-between gap-2 text-sm"
                              >
                                <div className="space-y-0.5">
                                  <p className="text-slate-800 font-normal">
                                    {n.note}
                                  </p>
                                  <p className="text-xs text-slate-400">
                                    {n.authorName} •{" "}
                                    {formatRelativeTime(n.createdAt)}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onDeleteNote({
                                      userId: subscriber._id,
                                      noteId: n._id,
                                    })
                                  }
                                  className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                                  title="নোট মুছুন"
                                >
                                  <Trash2 className="size-4" />
                                </button>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs sm:text-sm text-slate-400 italic">
                            এখনো কোনো ইন্টারনাল নোট যোগ করা হয়নি।
                          </p>
                        )}
                      </div>

                      {/* Support Tickets */}
                      <div className="bg-white rounded-xl border border-slate-200/70 p-4 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-sm font-medium text-slate-800 flex items-center gap-1.5">
                            <HelpCircle className="size-4 text-indigo-500" />{" "}
                            সাপোর্ট টিকিটসমূহ (
                            {tickets.length.toLocaleString("bn-BD")})
                          </h3>
                          <Link
                            to="/dashboard/support-management"
                            className="text-xs sm:text-sm font-normal text-primary hover:underline flex items-center gap-1"
                          >
                            সাপোর্ট সেন্টারে যান <Send className="size-3.5" />
                          </Link>
                        </div>

                        {tickets.length === 0 ? (
                          <p className="text-xs sm:text-sm text-slate-400 italic">
                            এই গ্রাহকের কোনো সাপোর্ট টিকিট নেই।
                          </p>
                        ) : (
                          <div className="space-y-2">
                            {tickets.map((t) => (
                              <div
                                key={t._id}
                                className="p-3 rounded-xl border border-slate-100 bg-slate-50/50 flex items-center justify-between gap-2 text-sm"
                              >
                                <div>
                                  <p className="font-normal text-slate-800">
                                    #{t.ticketId} — {t.subject}
                                  </p>
                                  <p className="text-xs text-slate-500">
                                    {t.category} •{" "}
                                    {formatBengaliDate(t.createdAt)}
                                  </p>
                                </div>
                                <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-xs font-normal">
                                  {t.status}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
