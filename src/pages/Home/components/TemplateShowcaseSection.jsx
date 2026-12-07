import {
  ArrowRight,
  BookOpen,
  FileSpreadsheet,
  FileText,
  MonitorPlay,
  Printer,
  QrCode,
  Type,
} from "lucide-react";
import { useState } from "react";
import { PrimaryButton, SectionHeading } from "./ui";

const TEMPLATES = [
  {
    id: "mcq-2col",
    tabLabel: "বোর্ড স্ট্যান্ডার্ড MCQ",
    icon: FileText,
    badge: "২-কলাম A4 PDF",
    title: "সেট কোড, লোগো ও ওয়াটারমার্কসহ প্রিন্ট-রেডি MCQ পেপার",
    desc: "বোর্ড পরীক্ষার আদলে নিখুঁত মার্জিন, প্রশ্নের নম্বর, ৪ অপশন এবং একই সাথে উত্তরপত্র জেনারেট হয়।",
  },
  {
    id: "cq-paper",
    tabLabel: "সৃজনশীল (CQ) প্রশ্নপত্র",
    icon: FileSpreadsheet,
    badge: "উদ্দীপক ও ক-খ-গ-ঘ",
    title: "চিত্র, সমীকরণ ও নম্বর বিভাজনসহ সৃজনশীল প্রশ্নপত্র",
    desc: "গাণিতিক চিহ্ন, রসায়ন সংকেত ও উদ্দীপকের চারটি অংশ [১+২+৩+৪] নির্ভুলভাবে সাজানো থাকে।",
  },
  {
    id: "lecture-sheet",
    tabLabel: "লেকচার শিট ও সাজেশন",
    icon: BookOpen,
    badge: "হ্যান্ডনোট বুকলেট",
    title: "অধ্যায়ভিত্তিক লেকচার শিট, সূত্র বক্স ও সমাধান গাইড",
    desc: "ক্লাসে বিতরণের জন্য অধ্যায়ের সারসংক্ষেপ, গুরুত্বপূর্ণ বোর্ড প্রশ্ন ও ট্রিপল-স্টার সাজেশন একসাথে প্রিন্ট করুন।",
  },
  {
    id: "smartboard-omr",
    tabLabel: "স্মার্টবোর্ড ও OMR শিট",
    icon: MonitorPlay,
    badge: "ডিজিটাল ও প্রিন্ট",
    title: "লাইভ স্মার্টবোর্ড নোট শেয়ারিং এবং কাস্টম OMR শিট",
    desc: "শিক্ষার্থীদের জন্য QR কোড ও শেয়ার লিংকে ক্লাস নোট এবং যেকোনো প্রশ্নের সংখ্যার কাস্টম OMR প্রিন্ট।",
  },
];

const FONT_OPTIONS = ["SolaimanLipi", "Kalpurush", "Nikosh"];

export default function TemplateShowcaseSection({ onStart }) {
  const [activeTemplate, setActiveTemplate] = useState("mcq-2col");
  const [selectedFont, setSelectedFont] = useState("SolaimanLipi");

  const activeInfo =
    TEMPLATES.find((t) => t.id === activeTemplate) ?? TEMPLATES[0];

  return (
    <section
      id="templates"
      className="relative py-14 sm:py-20 md:py-24 px-4 sm:px-6 overflow-hidden"
    >
      <div className="mx-auto max-w-7xl space-y-8 sm:space-y-10">
        <SectionHeading
          eyebrow="প্রিন্ট-রেডি আউটপুট গ্যালারি"
          title="একই সফটওয়্যারেই ৪ ধরনের প্রফেশনাল ডকুমেন্ট আউটপুট।"
          description="কী ধরনের প্রশ্নপত্র বা শিট প্রিন্ট হবে তা সরাসরি নিচের ট্যাবগুলোতে ক্লিক করে দেখে নিন।"
        />

        {/* Template Selector Tabs */}
        <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-1 font-bengali">
          {TEMPLATES.map((tpl) => {
            const Icon = tpl.icon;
            const active = tpl.id === activeTemplate;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => setActiveTemplate(tpl.id)}
                className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-bold border transition-all cursor-pointer shrink-0 ${
                  active
                    ? "bg-purple-700 text-white border-purple-700 shadow-lg shadow-purple-500/20"
                    : "bg-glass-elevated text-slate-700 border-border hover:border-purple-300"
                }`}
              >
                <Icon className="size-4 shrink-0" />
                <span>{tpl.tabLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Showcase Panel */}
        <div className="rounded-3xl border border-purple-200/80 bg-glass-elevated p-4 sm:p-6 lg:p-8 shadow-xl shadow-purple-500/10 grid gap-8 lg:grid-cols-12 lg:items-center font-bengali">
          {/* Left: Output Details + Typography Selector */}
          <div className="lg:col-span-5 space-y-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-100 border border-purple-200 px-3 py-1 text-xs font-bold text-purple-800">
              <Printer className="size-3.5" />
              {activeInfo.badge}
            </span>

            <h3 className="text-xl sm:text-2xl font-black text-foreground leading-snug">
              {activeInfo.title}
            </h3>

            <p className="text-sm text-muted-foreground leading-relaxed">
              {activeInfo.desc}
            </p>

            {/* Font Preview Picker */}
            <div className="rounded-2xl border border-slate-200/80 bg-white/85 p-3.5 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <Type className="size-3.5 text-purple-700" />
                <span>বাংলা প্রিন্ট ফন্ট পরিবর্তন করে দেখুন:</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {FONT_OPTIONS.map((font) => (
                  <button
                    key={font}
                    type="button"
                    onClick={() => setSelectedFont(font)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold border transition cursor-pointer ${
                      selectedFont === font
                        ? "bg-purple-700 text-white border-purple-700"
                        : "bg-slate-50 text-slate-600 border-slate-200 hover:border-purple-300"
                    }`}
                  >
                    {font}
                  </button>
                ))}
              </div>
            </div>

            <PrimaryButton className="w-full sm:w-auto" onClick={onStart}>
              এই টেমপ্লেটে প্রশ্ন তৈরি করুন
              <ArrowRight className="size-4" />
            </PrimaryButton>
          </div>

          {/* Right: Crisp Mockup Document Output */}
          <div className="lg:col-span-7">
            <div
              className="relative rounded-2xl border border-slate-300 bg-white p-5 sm:p-6 shadow-xl overflow-hidden min-h-[300px]"
              style={{ fontFamily: `"${selectedFont}", sans-serif` }}
            >
              {/* Top Document Chrome Tag */}
              <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 pb-2 mb-3 border-b border-slate-200 font-sans">
                <span>FORMAT: A4 PORTRAIT • FONT: {selectedFont.toUpperCase()}</span>
                <span className="rounded bg-emerald-50 text-emerald-700 px-2 py-0.5 border border-emerald-200 font-bengali">
                  প্রিন্ট-রেডি
                </span>
              </div>

              {activeTemplate === "mcq-2col" && (
                <div className="space-y-3 text-xs text-slate-800">
                  <div className="text-center border-b-2 border-slate-800 pb-2">
                    <p className="text-sm font-black">গ্রীনভ্যালি স্কুল অ্যান্ড কলেজ</p>
                    <p className="text-[11px] text-slate-600">
                      অর্ধ-বার্ষিক পরীক্ষা • শ্রেণি: ৯ম • বিষয়: রসায়ন (সেট: ক)
                    </p>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3 text-[11px]">
                    <div className="space-y-1 border-r-0 sm:border-r sm:pr-3 border-slate-200">
                      <p className="font-bold">১। পরমাণুর নিউক্লিয়াসে কোন কণিকা থাকে?</p>
                      <p className="text-slate-600 pl-2">(ক) ইলেকট্রন ও প্রোটন (খ) প্রোটন ও নিউট্রন</p>
                      <p className="text-slate-600 pl-2">(গ) শুধু নিউট্রন (ঘ) পজিট্রন</p>
                      <p className="font-bold pt-2">২। সোডিয়াম (Na) এর পারমাণবিক সংখ্যা কত?</p>
                      <p className="text-slate-600 pl-2">(ক) ১০ (খ) ১১ (গ) ১২ (ঘ) ১৩</p>
                    </div>
                    <div className="space-y-1">
                      <p className="font-bold">৩। পানির অণুতে কোন ধরনের বন্ধন বিদ্যমান?</p>
                      <p className="text-slate-600 pl-2">(ক) আয়নিক (খ) সমযোজী</p>
                      <p className="text-slate-600 pl-2">(গ) ধাতব (ঘ) সন্নিবেশ</p>
                      <p className="font-bold pt-2">৪। নিচের কোনটি নিষ্ক্রিয় গ্যাস?</p>
                      <p className="text-slate-600 pl-2">(ক) N₂ (খ) O₂ (গ) Ar (ঘ) Cl₂</p>
                    </div>
                  </div>
                </div>
              )}

              {activeTemplate === "cq-paper" && (
                <div className="space-y-3 text-xs text-slate-800">
                  <div className="flex items-center justify-between border-b-2 border-slate-800 pb-2">
                    <div>
                      <p className="text-sm font-black">সৃজনশীল প্রশ্নপত্র — জীববিজ্ঞান</p>
                      <p className="text-[11px] text-slate-600">অধ্যায় ২: জীবকোষ ও টিস্যু</p>
                    </div>
                    <span className="text-[11px] font-bold">পূর্ণমান: ৫০</span>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2 text-[11px]">
                    <p className="font-bold text-slate-900">
                      ১। উদ্দীপক: সবুজ উদ্ভিদের পাতার এক ধরনের প্লাস্টিড খাদ্য তৈরিতে সাহায্য করে এবং কোষের শক্তিঘর নামে আরেকটি অঙ্গাণু শ্বসনে অংশ নেয়।
                    </p>
                    <div className="space-y-1 pl-2 text-slate-700">
                      <p>ক. অক্সিসোম কী? [১]</p>
                      <p>খ. মাইটোকন্ড্রিয়াকে কোষের পাওয়ার হাউজ বলা হয় কেন? [২]</p>
                      <p>গ. উদ্দীপকের প্রথম অঙ্গাণুটির চিহ্নিত চিত্র এঁকে গঠন বর্ণনা কর। [৩]</p>
                      <p>ঘ. জীবদেহে অঙ্গাণু দুটির পারস্পরিক গুরুত্ব বিশ্লেষণ কর। [৪]</p>
                    </div>
                  </div>
                </div>
              )}

              {activeTemplate === "lecture-sheet" && (
                <div className="space-y-3 text-xs text-slate-800">
                  <div className="rounded-xl bg-purple-700 text-white px-4 py-2.5 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-black">লেকচার শিট — ০৪ | ত্রিকোণমিতি</p>
                      <p className="text-[10px] text-white/80">ইন্সট্রাক্টর হ্যান্ডনোট • ব্যাচ: SSC-26</p>
                    </div>
                    <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold">
                      ★ গুরুত্বপূর্ণ
                    </span>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3 text-[11px]">
                    <div className="rounded-xl border border-purple-200 bg-purple-50/50 p-3 space-y-1">
                      <p className="font-black text-purple-900">গুরুত্বপূর্ণ সূত্রাবলি:</p>
                      <p>• sin²θ + cos²θ = 1</p>
                      <p>• sec²θ − tan²θ = 1</p>
                      <p>• cosec²θ − cot²θ = 1</p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1">
                      <p className="font-black text-slate-800">বোর্ড উদাহরণ (ঢাকা-২৪):</p>
                      <p>sinθ + cosθ = √2 হলে, θ এর মান নির্ণয় কর।</p>
                      <p className="text-emerald-700 font-bold">সমাধান: θ = 45°</p>
                    </div>
                  </div>
                </div>
              )}

              {activeTemplate === "smartboard-omr" && (
                <div className="grid sm:grid-cols-2 gap-4 text-xs text-slate-800">
                  <div className="rounded-xl border border-purple-200 bg-purple-50/40 p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-black text-purple-900">স্মার্টবোর্ড পাবলিক নোট</span>
                      <QrCode className="size-4 text-purple-700" />
                    </div>
                    <p className="text-[11px] text-slate-600">
                      বোর্ডে পড়ানো প্রশ্নের সমাধান QR কোড বা পাবলিক লিংকের মাধ্যমে সাথে সাথে শিক্ষার্থীরা ফোনে পাবে।
                    </p>
                    <div className="rounded-lg bg-white border border-purple-100 px-2.5 py-1.5 text-[10px] font-mono text-purple-800 truncate">
                      .../board-notes/phy-ch04-live
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
                    <span className="font-black text-slate-900">কাস্টম OMR (১০–১০০ প্রশ্ন)</span>
                    <div className="grid grid-cols-4 gap-1.5 text-center text-[10px]">
                      {["১. ◯ ● ◯ ◯", "২. ● ◯ ◯ ◯", "৩. ◯ ◯ ● ◯", "৪. ◯ ◯ ◯ ●"].map((r) => (
                        <div key={r} className="col-span-4 bg-white rounded border border-slate-200 py-1 font-bold text-slate-700">
                          {r}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
