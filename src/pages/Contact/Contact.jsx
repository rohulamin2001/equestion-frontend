import {
  CheckCircle2,
  Headphones,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  PhoneCall,
  Send,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useUserContext } from "../../context/UserContext";
import apiClient from "../../lib/apiClient";
import LandingFooter from "../Home/components/LandingFooter";
import LandingNavbar from "../Home/components/LandingNavbar";

const CONTACT_CATEGORIES = [
  "সাধারণ জিজ্ঞাসা",
  "প্যাকেজ ও সাবস্ক্রিপশন",
  "টেকনিক্যাল সহায়তা",
  "প্রতিষ্ঠান / কোচিং পার্টনারশিপ",
  "মতামত ও পরামর্শ",
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_DIGIT_REGEX = /^[0-9+\-\s()]{7,20}$/;

function validateForm(values) {
  const errors = {};
  const name = values.name.trim();
  const phone = values.phone.trim();
  const email = values.email.trim();
  const subject = values.subject.trim();
  const message = values.message.trim();

  if (name.length < 2) {
    errors.name = "অনুগ্রহ করে আপনার নাম লিখুন (কমপক্ষে ২ অক্ষর)।";
  }

  const digits = phone.replace(/\D/g, "");
  if (
    !phone ||
    !PHONE_DIGIT_REGEX.test(phone) ||
    digits.length < 10 ||
    digits.length > 15
  ) {
    errors.phone = "সঠিক মোবাইল নম্বর দিন (যেমন: 01986876600)।";
  }

  if (email && !EMAIL_REGEX.test(email)) {
    errors.email = "সঠিক ইমেইল ঠিকানা লিখুন।";
  }

  if (subject.length < 3) {
    errors.subject = "বিষয়ের শিরোনাম লিখুন (কমপক্ষে ৩ অক্ষর)।";
  }

  if (message.length < 10) {
    errors.message = "কমপক্ষে ১০ অক্ষরে আপনার প্রশ্ন বা বার্তা বিস্তারিত লিখুন।";
  }

  return errors;
}

export default function Contact() {
  const { userProfile, openAuthDrawer } = useUserContext();
  const [edits, setEdits] = useState({});
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState(null);

  const form = {
    name: edits.name ?? userProfile?.fullName ?? "",
    phone: edits.phone ?? userProfile?.phoneNumber ?? "",
    email: edits.email ?? userProfile?.email ?? "",
    institution: edits.institution ?? userProfile?.institutionName ?? "",
    category: edits.category ?? CONTACT_CATEGORIES[0],
    subject: edits.subject ?? "",
    message: edits.message ?? "",
    website: edits.website ?? "",
  };

  const handleChange = (field) => (e) => {
    const val = e.target.value;
    setEdits((prev) => ({ ...prev, [field]: val }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      toast.error(Object.values(validationErrors)[0]);
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await apiClient.post("/contact", form);
      setReceipt({
        referenceId: data?.referenceId || "CNT-SUBMITTED",
        message:
          data?.message ||
          "আপনার প্রশ্নটি সফলভাবে জমা হয়েছে। আমাদের টিম শীঘ্রই যোগাযোগ করবে।",
      });
      setEdits({});
      setErrors({});
      toast.success("আপনার বার্তা সফলভাবে পাঠানো হয়েছে!");
    } catch (err) {
      const serverErrors = err.response?.data?.errors;
      if (serverErrors && typeof serverErrors === "object") {
        setErrors(serverErrors);
      }
      const errMsg =
        err.response?.data?.message ||
        "বার্তা পাঠাতে সমস্যা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।";
      toast.error(errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const inputBase =
    "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-[#900EB0] transition";

  return (
    <div className="landing-font-scope relative min-h-screen bg-background text-foreground font-bengali">
      {/* Subtle atmospheric glows matching Home */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden
      >
        <div
          className="absolute -top-32 left-1/2 size-[min(90vw,600px)] -translate-x-1/2 rounded-full blur-3xl opacity-75"
          style={{ background: "var(--landing-glow)" }}
        />
        <div
          className="absolute bottom-[10%] -left-24 size-[min(70vw,420px)] rounded-full blur-3xl opacity-55"
          style={{ background: "var(--landing-glow-soft)" }}
        />
      </div>

      <LandingNavbar onLogin={() => openAuthDrawer("login")} />

      <main className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 py-10 sm:py-14 space-y-8">
        {/* Compact Header */}
        <div className="text-center max-w-2xl mx-auto space-y-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-200 bg-purple-50 px-3.5 py-1 text-xs font-medium text-[#720A7B]">
            <Sparkles className="size-3.5" />
            যোগাযোগ ও সহায়তা
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-snug">
            আমাদের সাথে যোগাযোগ করুন
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            যেকোনো প্রশ্ন, সাবস্ক্রিপশন তথ্য বা প্রতিষ্ঠানের জন্য ডেমো নিতে নিচের
            ফর্মটি পূরণ করে সাবমিট করুন।
          </p>
        </div>

        {/* Medium 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Direct Channels & Office Info */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white/90 backdrop-blur-md border border-slate-200/80 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
              <h2 className="text-base font-semibold text-slate-800 border-b border-slate-100 pb-3">
                সরাসরি যোগাযোগের মাধ্যম
              </h2>

              <div className="space-y-3">
                <a
                  href="tel:+8801986876600"
                  className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50/80 border border-slate-200/70 hover:border-purple-200 transition"
                >
                  <span className="size-9 rounded-xl bg-purple-100 text-[#720A7B] flex items-center justify-center shrink-0">
                    <PhoneCall className="size-4.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-800">
                      01986876600
                    </p>
                    <p className="text-xs text-slate-500">
                      প্রতিদিন সকাল ৮টা – রাত ১০টা
                    </p>
                  </div>
                </a>

                <a
                  href="tel:09658737034"
                  className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50/80 border border-slate-200/70 hover:border-purple-200 transition"
                >
                  <span className="size-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    <Headphones className="size-4.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-800">
                      09658737034
                    </p>
                    <p className="text-xs text-slate-500">
                      সকাল ৯টা – সন্ধ্যা ৬টা (শুক্রবার বন্ধ)
                    </p>
                  </div>
                </a>

                <a
                  href="mailto:support@smartproshnobank.com"
                  className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50/80 border border-slate-200/70 hover:border-purple-200 transition"
                >
                  <span className="size-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                    <Mail className="size-4.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">
                      support@smartproshnobank.com
                    </p>
                    <p className="text-xs text-slate-500">
                      ২৪ ঘণ্টার মধ্যে উত্তর দেওয়া হয়
                    </p>
                  </div>
                </a>

                <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50/80 border border-slate-200/70">
                  <span className="size-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                    <MapPin className="size-4.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-800">
                      অফিস ঠিকানা
                    </p>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      সিডস্টোর বাজার (ইন্ডাস্ট্রিয়াল এরিয়া), হবিরবাড়ী,
                      ভালুকা–২২৪০, ময়মনসিংহ।
                    </p>
                  </div>
                </div>
              </div>

              {/* Instant Messaging Buttons */}
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <a
                  href="https://wa.me/8801986876600"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl bg-[#16C64F] text-white px-3 py-2.5 text-xs font-medium flex items-center justify-center gap-1.5 shadow-2xs"
                >
                  <MessageCircle className="size-4" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href="https://www.messenger.com/t/61591559026864"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl bg-[#1D63F2] text-white px-3 py-2.5 text-xs font-medium flex items-center justify-center gap-1.5 shadow-2xs"
                >
                  <MessageCircle className="size-4" />
                  <span>Messenger</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right: Medium Workable Contact Form */}
          <div className="lg:col-span-7 bg-white/95 backdrop-blur-md border border-purple-200/70 rounded-3xl p-5 sm:p-7 shadow-sm">
            {receipt ? (
              <div className="py-10 text-center space-y-4">
                <div className="mx-auto size-14 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 className="size-7" />
                </div>
                <div className="space-y-1.5 max-w-md mx-auto">
                  <h2 className="text-lg font-semibold text-slate-800">
                    বার্তাটি সফলভাবে পাঠানো হয়েছে!
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {receipt.message}
                  </p>
                </div>
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-100 text-slate-700 text-xs">
                  <span>রেফারেন্স নম্বর:</span>
                  <strong className="font-mono text-[#720A7B]">
                    {receipt.referenceId}
                  </strong>
                </div>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setReceipt(null)}
                    className="inline-flex items-center gap-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-[#720A7B] border border-purple-200 px-5 py-2.5 text-xs font-medium transition cursor-pointer"
                  >
                    নতুন আরেকটি বার্তা পাঠান
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="border-b border-slate-100 pb-3">
                  <h2 className="text-base sm:text-lg font-semibold text-slate-800">
                    প্রশ্ন বা বার্তা পাঠান
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    তারকা (*) চিহ্নিত ঘরগুলো পূরণ করে সাবমিট করুন
                  </p>
                </div>

                {/* Hidden spam-trap honeypot */}
                <input
                  type="text"
                  name="website"
                  value={form.website}
                  onChange={handleChange("website")}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <label
                      htmlFor="contact-name"
                      className="block text-xs text-slate-700"
                    >
                      আপনার নাম <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={form.name}
                      onChange={handleChange("name")}
                      placeholder="যেমন: মো. করিম উদ্দিন"
                      className={inputBase}
                    />
                    {errors.name && (
                      <p className="text-[11px] text-rose-600">{errors.name}</p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="contact-phone"
                      className="block text-xs text-slate-700"
                    >
                      মোবাইল নম্বর <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      value={form.phone}
                      onChange={handleChange("phone")}
                      placeholder="01XXXXXXXXX"
                      className={inputBase}
                    />
                    {errors.phone && (
                      <p className="text-[11px] text-rose-600">
                        {errors.phone}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <label
                      htmlFor="contact-email"
                      className="block text-xs text-slate-700"
                    >
                      ইমেইল (ঐচ্ছিক)
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={form.email}
                      onChange={handleChange("email")}
                      placeholder="example@email.com"
                      className={inputBase}
                    />
                    {errors.email && (
                      <p className="text-[11px] text-rose-600">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="contact-institution"
                      className="block text-xs text-slate-700"
                    >
                      স্কুল / কোচিংয়ের নাম (ঐচ্ছিক)
                    </label>
                    <input
                      id="contact-institution"
                      type="text"
                      value={form.institution}
                      onChange={handleChange("institution")}
                      placeholder="প্রতিষ্ঠানের নাম"
                      className={inputBase}
                    />
                    {errors.institution && (
                      <p className="text-[11px] text-rose-600">
                        {errors.institution}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <label
                      htmlFor="contact-category"
                      className="block text-xs text-slate-700"
                    >
                      বিষয়ের ধরন
                    </label>
                    <select
                      id="contact-category"
                      value={form.category}
                      onChange={handleChange("category")}
                      className={inputBase}
                    >
                      {CONTACT_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="contact-subject"
                      className="block text-xs text-slate-700"
                    >
                      বিষয় / শিরোনাম <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      value={form.subject}
                      onChange={handleChange("subject")}
                      placeholder="কী বিষয়ে জানতে চান?"
                      className={inputBase}
                    />
                    {errors.subject && (
                      <p className="text-[11px] text-rose-600">
                        {errors.subject}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="contact-message"
                      className="block text-xs text-slate-700"
                    >
                      আপনার প্রশ্ন বা বার্তা{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <span className="text-[11px] text-slate-400">
                      {form.message.length} / 3000
                    </span>
                  </div>
                  <textarea
                    id="contact-message"
                    rows={4}
                    maxLength={3000}
                    value={form.message}
                    onChange={handleChange("message")}
                    placeholder="আপনার প্রশ্ন বা বিস্তারিত বার্তা এখানে লিখুন..."
                    className={`${inputBase} resize-y min-h-[108px]`}
                  />
                  {errors.message && (
                    <p className="text-[11px] text-rose-600">
                      {errors.message}
                    </p>
                  )}
                </div>

                <div className="pt-1">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#720A7B] to-[#900EB0] hover:opacity-95 text-white px-6 py-2.5 text-sm font-medium shadow-sm transition cursor-pointer disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        <span>পাঠানো হচ্ছে...</span>
                      </>
                    ) : (
                      <>
                        <Send className="size-4" />
                        <span>বার্তা পাঠান</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </main>

      <LandingFooter />
    </div>
  );
}
