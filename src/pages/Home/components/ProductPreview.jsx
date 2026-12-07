import {
  Check,
  CircleCheck,
  Download,
  FileText,
  KeyRound,
  Printer,
  RefreshCw,
  ScanLine,
  SlidersHorizontal,
  Sparkles,
  Zap,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";

const SAMPLE_SETS = [
  {
    setLabel: "সেট: ক",
    subjectLine: "শ্রেণি: ৯ম–১০ম • পদার্থবিজ্ঞান • অধ্যায়: আলোর প্রতিফলন",
    metaLine: "সময়: ৩০ মিনিট • পূর্ণমান: ৩০ MCQ",
    questions: [
      {
        no: "১।",
        stem: "গোলীয় দর্পণের ফোকাস দূরত্ব বক্রতার ব্যাসার্ধের—",
        options: [
          { k: "ক", text: "সমান", correct: false },
          { k: "খ", text: "অর্ধেক (f = r/2)", correct: true },
          { k: "গ", text: "দ্বিগুণ", correct: false },
          { k: "ঘ", text: "এক-চতুর্থাংশ", correct: false },
        ],
        explanation: "গোলীয় দর্পণের প্রধান ফোকাস বক্রতার ব্যাসার্ধের ঠিক অর্ধেক দূরত্বে অবস্থিত।",
      },
      {
        no: "২।",
        stem: "সমতল দর্পণে গঠিত প্রতিবিম্ব সর্বদা কেমন হয়?",
        options: [
          { k: "ক", text: "বাস্তব ও উল্টো", correct: false },
          { k: "খ", text: "অবাস্তব ও সোজা", correct: true },
          { k: "গ", text: "বিবর্ধিত", correct: false },
          { k: "ঘ", text: "খর্বিত", correct: false },
        ],
        explanation: "সমতল দর্পণে লক্ষবস্তুর সমান আকারের অবাস্তব ও সোজা প্রতিবিম্ব গঠিত হয়।",
      },
    ],
  },
  {
    setLabel: "সেট: খ",
    subjectLine: "শ্রেণি: ৯ম–১০ম • উচ্চতর গণিত • অধ্যায়: বীজগাণিতিক রাশি",
    metaLine: "সময়: ২৫ মিনিট • পূর্ণমান: ২৫ MCQ",
    questions: [
      {
        no: "১।",
        stem: "x + 1/x = 3 হলে, x² + 1/x² এর মান কত?",
        options: [
          { k: "ক", text: "9", correct: false },
          { k: "খ", text: "11", correct: false },
          { k: "গ", text: "7", correct: true },
          { k: "ঘ", text: "5", correct: false },
        ],
        explanation: "x² + 1/x² = (x + 1/x)² − 2 = 3² − 2 = 7।",
      },
      {
        no: "২।",
        stem: "নিচের কোনটি ত্রিমাত্রিক বহুপদী রাশি?",
        options: [
          { k: "ক", text: "x³ + 2x − 1", correct: true },
          { k: "খ", text: "x² + 5x + 6", correct: false },
          { k: "গ", text: "3x − 7", correct: false },
          { k: "ঘ", text: "x⁴ − 1", correct: false },
        ],
        explanation: "চলকের সর্বোচ্চ ঘাত ৩ হওয়ায় এটি ত্রিমাত্রিক বহুপদী।",
      },
    ],
  },
];

const WORKSPACE_TABS = [
  { id: "builder", label: "জেনারেটর", icon: SlidersHorizontal },
  { id: "paper", label: "A4 প্রিন্ট প্রিভিউ", icon: FileText },
  { id: "answers", label: "উত্তরপত্র", icon: KeyRound },
];

export default function ProductPreview() {
  const reduce = useReducedMotion();
  const [activeTab, setActiveTab] = useState("builder");
  const [setIndex, setSetIndex] = useState(0);

  const currentSet = SAMPLE_SETS[setIndex];

  const float = reduce
    ? {}
    : {
        animate: { y: [0, -6, 0] },
        transition: { duration: 4.5, repeat: Infinity, ease: "easeInOut" },
      };

  const handleShuffleSet = () => {
    setSetIndex((prev) => (prev + 1) % SAMPLE_SETS.length);
  };

  return (
    <div className="relative mx-auto w-full max-w-lg">
      {/* Main SaaS App Workspace Card */}
      <motion.div
        {...float}
        className="relative z-10 overflow-hidden rounded-2xl sm:rounded-3xl landing-glass-panel shadow-2xl shadow-purple-500/15 border border-purple-200/70"
      >
        {/* App Browser Top Chrome */}
        <div
          className="flex items-center justify-between gap-2 px-3.5 sm:px-4 py-2.5 border-b border-white/20"
          style={{ background: "var(--landing-hero-gradient)" }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex gap-1.5 shrink-0">
              <span className="size-2.5 rounded-full bg-white/45" />
              <span className="size-2.5 rounded-full bg-white/45" />
              <span className="size-2.5 rounded-full bg-white/45" />
            </div>
            <div className="hidden xs:flex items-center gap-1.5 rounded-full bg-black/15 px-2.5 py-0.5 text-[10px] font-medium text-white/90 truncate">
              <span className="size-1.5 rounded-full bg-emerald-400 shrink-0" />
              <span className="truncate">app.smartproshnobank.com</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="rounded-full bg-white/20 px-2 py-0.5 text-[9px] sm:text-[10px] font-bold text-white font-bengali">
              {currentSet.setLabel}
            </span>
            <div className="flex items-center gap-1 rounded-full bg-white/20 px-2 py-0.5 text-[9px] sm:text-[10px] font-bold text-white">
              <Download className="size-3" />
              PDF
            </div>
            <div className="hidden sm:flex items-center gap-1 rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold text-white">
              <Printer className="size-3" />
              প্রিন্ট
            </div>
          </div>
        </div>

        {/* Workspace Mode Switcher Tabs */}
        <div className="flex items-center justify-between gap-1 bg-slate-50/95 border-b border-slate-200/80 px-3 py-2 font-bengali">
          <div className="flex items-center gap-1 overflow-x-auto">
            {WORKSPACE_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-all cursor-pointer shrink-0 ${
                    active
                      ? "bg-white text-purple-800 shadow-xs border border-purple-200/80"
                      : "text-slate-500 hover:text-slate-800 hover:bg-white/60"
                  }`}
                >
                  <Icon className="size-3.5 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleShuffleSet}
            title="প্রশ্ন সেট পরিবর্তন করুন"
            className="inline-flex items-center gap-1 rounded-lg border border-purple-200 bg-purple-50 hover:bg-purple-100 px-2 py-1 text-[10px] font-bold text-purple-800 transition cursor-pointer shrink-0"
          >
            <RefreshCw className="size-3" />
            <span className="hidden xs:inline">নতুন সেট</span>
          </button>
        </div>

        {/* Workspace Content Area */}
        <div className="p-4 sm:p-5 space-y-3.5 font-bengali bg-white/95 backdrop-blur-xl min-h-[290px] flex flex-col justify-between">
          {activeTab === "builder" && (
            <div className="space-y-3">
              {/* Mini Active Filter Strip */}
              <div className="flex flex-wrap items-center gap-1.5 pb-2 border-b border-dashed border-slate-200">
                <span className="rounded-md bg-purple-50 border border-purple-100 px-2 py-0.5 text-[10px] font-bold text-purple-800">
                  {setIndex === 0 ? "পদার্থবিজ্ঞান" : "উচ্চতর গণিত"}
                </span>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                  বোর্ড + টপিক ফিল্টার
                </span>
                <span className="rounded-md bg-emerald-50 border border-emerald-200/70 px-2 py-0.5 text-[10px] font-bold text-emerald-700 ml-auto">
                  ডুপ্লিকেট: ০টি
                </span>
              </div>

              {/* Sample Q1 */}
              {currentSet.questions.slice(0, 1).map((q) => (
                <div key={q.no} className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs sm:text-sm font-bold text-slate-800 leading-snug">
                      <span className="text-[var(--purple-700)] font-black mr-1">
                        {q.no}
                      </span>
                      {q.stem}
                    </p>
                    <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-semibold text-slate-500">
                      ঢাকা বোর্ড
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                    {q.options.map((opt) => (
                      <div
                        key={opt.k}
                        className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] sm:text-xs font-semibold transition-all ${
                          opt.correct
                            ? "bg-emerald-50 border border-emerald-400 text-emerald-800"
                            : "bg-slate-50/90 border border-slate-200/80 text-slate-600"
                        }`}
                      >
                        <span
                          className={`inline-flex size-5 shrink-0 aspect-square items-center justify-center rounded-full text-[10px] font-black leading-none ${
                            opt.correct
                              ? "bg-emerald-500 text-white"
                              : "bg-slate-200/80 text-slate-500"
                          }`}
                        >
                          {opt.correct ? <Check className="size-2.5" /> : opt.k}
                        </span>
                        <span className="truncate">{opt.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              {/* Queued Second Question Preview */}
              <div className="rounded-xl border border-slate-200/70 bg-slate-50/80 p-2.5 flex items-center justify-between gap-2">
                <p className="text-[11px] font-semibold text-slate-600 truncate">
                  <span className="font-bold text-purple-700 mr-1">
                    {currentSet.questions[1].no}
                  </span>
                  {currentSet.questions[1].stem}
                </p>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md shrink-0">
                  যুক্ত হয়েছে
                </span>
              </div>
            </div>
          )}

          {activeTab === "paper" && (
            <div className="relative rounded-xl border border-slate-300/90 bg-white p-3.5 shadow-inner space-y-2.5 overflow-hidden">
              {/* Subtle Paper Watermark */}
              <span
                className="pointer-events-none absolute inset-0 flex items-center justify-center text-lg font-black text-purple-900/[0.06] -rotate-12 select-none"
                aria-hidden
              >
                আদর্শ উচ্চ বিদ্যালয় • স্মার্ট প্রশ্নব্যাংক
              </span>

              <div className="relative text-center border-b-2 border-slate-800 pb-2 space-y-0.5">
                <div className="flex items-center justify-between text-[9px] font-bold text-slate-500">
                  <span>{currentSet.setLabel}</span>
                  <span>A4 • ২-কলাম ফরম্যাট</span>
                </div>
                <p className="text-xs sm:text-sm font-black text-slate-900">
                  আদর্শ মডেল স্কুল অ্যান্ড কলেজ
                </p>
                <p className="text-[10px] text-slate-600 font-semibold">
                  {currentSet.subjectLine}
                </p>
                <p className="text-[10px] font-bold text-slate-700">
                  {currentSet.metaLine}
                </p>
              </div>

              <div className="relative grid grid-cols-1 xs:grid-cols-2 gap-3 text-[10px] text-slate-800 pt-0.5">
                {currentSet.questions.map((q) => (
                  <div key={q.no} className="space-y-1">
                    <p className="font-bold leading-snug">
                      {q.no} {q.stem}
                    </p>
                    <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 text-slate-600 pl-2">
                      {q.options.map((opt) => (
                        <span key={opt.k}>
                          ({opt.k}) {opt.text}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "answers" && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-slate-800">
                  স্বয়ংক্রিয় উত্তরপত্র ও ব্যাখ্যা ({currentSet.setLabel})
                </p>
                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                  OMR কী-রেডি
                </span>
              </div>
              <div className="space-y-2">
                {currentSet.questions.map((q) => {
                  const ans = q.options.find((o) => o.correct);
                  return (
                    <div
                      key={q.no}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-bold">
                        <span className="text-slate-700 truncate">
                          {q.no} সঠিক উত্তর:
                        </span>
                        <span className="rounded-md bg-emerald-500 text-white px-2 py-0.5 text-[10px] shrink-0">
                          {ans?.k}. {ans?.text}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 leading-snug">
                        ব্যাখ্যা: {q.explanation}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Action Footer */}
          <div className="pt-1 flex items-center gap-2">
            <button
              type="button"
              onClick={handleShuffleSet}
              className="flex-1 min-h-10 rounded-xl text-xs sm:text-sm font-bold text-primary-foreground shadow-soft cursor-pointer flex items-center justify-center gap-2 transition hover:opacity-95 active:scale-[0.98]"
              style={{ background: "var(--landing-hero-gradient)" }}
            >
              <Sparkles className="size-3.5" />
              ১-ক্লিকে অটো জেনারেট ও সেট বদলান
            </button>
          </div>
        </div>
      </motion.div>

      {/* Floating Badge: Speed / SaaS Productivity */}
      <motion.div
        {...(reduce
          ? {}
          : {
              animate: { y: [0, 6, 0] },
              transition: {
                duration: 3.5,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 0.4,
              },
            })}
        className="absolute -right-1 sm:-right-4 top-10 z-20 hidden xs:flex items-center gap-2 rounded-full landing-glass-chip px-3 py-1.5 text-[10px] sm:text-xs font-bold text-emerald-700 font-bengali shadow-lg shadow-emerald-500/10 border border-emerald-200/70"
      >
        <span className="relative flex size-2">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
        </span>
        <CircleCheck className="size-3.5 text-emerald-600" />
        ২ ঘণ্টার কাজ ৪৫ সেকেন্ডে
      </motion.div>

      {/* Floating Badge: OMR Scanner */}
      <motion.div
        {...(reduce
          ? {}
          : {
              animate: { y: [0, -5, 0] },
              transition: {
                duration: 3.8,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 0.8,
              },
            })}
        className="absolute -left-1 sm:-left-3 bottom-16 z-20 hidden sm:flex items-center gap-2 rounded-full landing-glass-chip px-3 py-1.5 text-[10px] sm:text-xs font-bold text-purple-800 font-bengali shadow-lg shadow-purple-500/10 border border-purple-200/70"
      >
        <ScanLine className="size-3.5 text-[var(--purple-600)]" />
        OMR অটো-গ্রেডিং রেডি
      </motion.div>

      {/* Floating Badge: Multi-Version Support */}
      <div className="absolute right-4 sm:right-8 -bottom-3 z-20 flex items-center gap-1.5 rounded-full landing-glass-chip px-3 py-1.5 text-[10px] sm:text-xs font-bold text-foreground font-bengali shadow-md border border-purple-200/70">
        <Zap className="size-3.5 text-amber-500" />
        বাংলা • English • মাদ্রাসা
      </div>
    </div>
  );
}
