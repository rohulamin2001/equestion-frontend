import { ArrowRight, Check, Columns2, FileCheck2, RefreshCw, ShieldCheck, Sparkles } from "lucide-react";
import { useState } from "react";
import { QGEN_BULLETS } from "../data/landingContent";
import { PrimaryButton, SectionHeading } from "./ui";

const SUBJECT_PRESETS = [
  {
    id: "math",
    label: "গণিত (৯ম–১০ম)",
    subject: "সাধারণ গণিত",
    chapter: "অধ্যায় ৩: বীজগাণিতিক রাশি",
    mcq: [
      {
        q: "১। a + b = 5 এবং ab = 6 হলে, a² + b² এর মান কত?",
        opts: ["(ক) 11", "(খ) 13", "(গ) 17", "(ঘ) 25"],
      },
      {
        q: "২। x² − 5x + 6 এর একটি উৎপাদক নিচের কোনটি?",
        opts: ["(ক) x + 2", "(খ) x − 3", "(গ) x + 3", "(ঘ) x − 6"],
      },
      {
        q: "৩। (a − b)² + 4ab সমান কত?",
        opts: ["(ক) a² − b²", "(খ) (a + b)²", "(গ) 2(a²+b²)", "(ঘ) 4ab"],
      },
      {
        q: "৪। যদি x = 2 + √3 হয়, তবে 1/x এর মান কত?",
        opts: ["(ক) 2 − √3", "(খ) √3 − 2", "(গ) 2 + √3", "(ঘ) 1/2"],
      },
    ],
    cq: {
      stem: "উদ্দীপক: P = x² − √5x + 1 = 0 এবং Q = a³ + b³ এর দুটি বীজগাণিতিক সম্পর্ক দেওয়া আছে।",
      parts: [
        "ক. x + 1/x এর মান নির্ণয় কর। [২]",
        "খ. প্রমাণ কর যে, x⁴ + 1/x⁴ = 7। [৪]",
        "গ. x⁶ − 1/x⁶ এর মান নির্ণয় কর। [৪]",
      ],
    },
  },
  {
    id: "physics",
    label: "পদার্থবিজ্ঞান (১০ম)",
    subject: "পদার্থবিজ্ঞান",
    chapter: "অধ্যায় ১১: চল তড়িৎ",
    mcq: [
      {
        q: "১। তড়িৎ প্রবাহের একক নিচের কোনটি?",
        opts: ["(ক) ভোল্ট", "(খ) ওহম", "(গ) অ্যাম্পিয়ার", "(ঘ) ওয়াট"],
      },
      {
        q: "২। একটি 100W বাল্ব ৫ ঘণ্টা জ্বললে কত ইউনিট বিদ্যুৎ খরচ হবে?",
        opts: ["(ক) 0.5 ইউনিট", "(খ) 5 ইউনিট", "(গ) 50 ইউনিট", "(ঘ) 0.05 ইউনিট"],
      },
      {
        q: "৩। ওহমের সূত্রে কোন রাশিটি স্থির থাকে?",
        opts: ["(ক) বিভব", "(খ) তাপমাত্রা", "(গ) রোধ", "(ঘ) প্রবাহ"],
      },
      {
        q: "৪। পরিবাহীর প্রস্থচ্ছেদের ক্ষেত্রফল দ্বিগুণ করলে রোধ কেমন হয়?",
        opts: ["(ক) দ্বিগুণ", "(খ) অর্ধেক", "(গ) চারগুণ", "(ঘ) অপরিবর্তিত"],
      },
    ],
    cq: {
      stem: "উদ্দীপক: একটি বর্তনীতে 12V ব্যাটারির সাথে R₁ = 4Ω এবং R₂ = 8Ω রোধ শ্রেণি সমবায়ে যুক্ত রয়েছে।",
      parts: [
        "ক. তড়িচ্চালক শক্তির সংজ্ঞা দাও। [২]",
        "খ. বর্তনীর তুল্য রোধ ও মোট তড়িৎ প্রবাহ নির্ণয় কর। [৪]",
        "গ. রোধ দুটিকে সমান্তরাল সমবায়ে যুক্ত করলে ব্যয়িত ক্ষমতার কীরূপ পরিবর্তন হবে? [৪]",
      ],
    },
  },
];

export default function QuestionGeneratorSection({ onStart }) {
  const [presetId, setPresetId] = useState("math");
  const [questionType, setQuestionType] = useState("mixed");
  const [showHeader, setShowHeader] = useState(true);
  const [showWatermark, setShowWatermark] = useState(true);
  const [twoColumns, setTwoColumns] = useState(true);
  const [setCodeIndex, setSetCodeIndex] = useState(0);

  const preset =
    SUBJECT_PRESETS.find((item) => item.id === presetId) ?? SUBJECT_PRESETS[0];
  const setCodes = ["সেট-ক", "সেট-খ", "সেট-গ"];
  const displayedMcq =
    setCodeIndex % 2 === 1 ? [...preset.mcq].reverse() : preset.mcq;

  return (
    <section
      id="question-generator"
      className="py-14 sm:py-20 md:py-24 px-4 sm:px-6"
    >
      <div className="mx-auto max-w-7xl grid gap-10 lg:gap-12 lg:grid-cols-12 lg:items-center">
        {/* Left/Bottom: Interactive Live SaaS Builder + Real A4 Preview */}
        <div className="order-2 lg:order-1 lg:col-span-7 rounded-3xl border border-purple-200/80 bg-glass-elevated p-4 sm:p-6 shadow-xl shadow-purple-500/10 space-y-4">
          {/* Interactive Toolbar Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border font-bengali">
            <div className="flex items-center gap-2">
              <span
                className="flex size-8 items-center justify-center rounded-xl text-white shadow-xs"
                style={{ background: "var(--landing-hero-gradient)" }}
              >
                <Sparkles className="size-4" />
              </span>
              <div>
                <p className="text-sm font-black text-foreground leading-tight">
                  লাইভ প্রশ্নপত্র বিল্ডার প্রিভিউ
                </p>
                <p className="text-[11px] text-muted-foreground">
                  অপশন পরিবর্তন করে সাথে সাথে A4 কাগজের রূপ দেখুন
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSetCodeIndex((i) => (i + 1) % setCodes.length)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-purple-200 bg-purple-50 hover:bg-purple-100 px-3 py-1.5 text-xs font-bold text-purple-800 transition cursor-pointer"
            >
              <RefreshCw className="size-3.5" />
              <span>সেট শাফেল ({setCodes[setCodeIndex]})</span>
            </button>
          </div>

          {/* Interactive Controls Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-bengali">
            {/* Subject Switcher */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold text-muted-foreground">
                বিষয় নির্বাচন করুন
              </span>
              <div className="flex flex-wrap gap-1.5">
                {SUBJECT_PRESETS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setPresetId(item.id)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold border transition cursor-pointer ${
                      presetId === item.id
                        ? "bg-purple-700 text-white border-purple-700 shadow-xs"
                        : "bg-white/80 text-slate-700 border-slate-200 hover:border-purple-300"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Question Type Switcher */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold text-muted-foreground">
                প্রশ্নের ধরন
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "mcq", label: "শুধু MCQ" },
                  { id: "cq", label: "সৃজনশীল (CQ)" },
                  { id: "mixed", label: "MCQ + CQ" },
                ].map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setQuestionType(mode.id)}
                    className={`rounded-xl px-2.5 py-1.5 text-xs font-bold border transition cursor-pointer ${
                      questionType === mode.id
                        ? "bg-purple-700 text-white border-purple-700 shadow-xs"
                        : "bg-white/80 text-slate-700 border-slate-200 hover:border-purple-300"
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Toggle Switches */}
          <div className="flex flex-wrap items-center gap-2 pt-0.5 font-bengali">
            {[
              {
                label: "প্রতিষ্ঠানের হেডার",
                active: showHeader,
                toggle: () => setShowHeader((v) => !v),
                icon: FileCheck2,
              },
              {
                label: "ওয়াটারমার্ক",
                active: showWatermark,
                toggle: () => setShowWatermark((v) => !v),
                icon: ShieldCheck,
              },
              {
                label: "২-কলাম লেআউট",
                active: twoColumns,
                toggle: () => setTwoColumns((v) => !v),
                icon: Columns2,
              },
            ].map((sw) => {
              const Icon = sw.icon;
              return (
                <button
                  key={sw.label}
                  type="button"
                  onClick={sw.toggle}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold border transition cursor-pointer ${
                    sw.active
                      ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                      : "bg-white/70 border-slate-200 text-slate-500"
                  }`}
                >
                  <Icon className="size-3.5 shrink-0" />
                  <span>{sw.label}</span>
                  <span
                    className={`ml-0.5 size-2 rounded-full ${
                      sw.active ? "bg-emerald-500" : "bg-slate-300"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Live Simulated A4 Print Sheet */}
          <div className="relative rounded-2xl border border-slate-300 bg-white p-4 sm:p-5 shadow-md overflow-hidden font-bengali">
            {showWatermark && (
              <div
                className="pointer-events-none absolute inset-0 flex items-center justify-center select-none"
                aria-hidden
              >
                <span className="text-xl sm:text-2xl font-black text-purple-900/[0.06] -rotate-12 tracking-wider">
                  সৃজনশীল একাডেমি • {setCodes[setCodeIndex]}
                </span>
              </div>
            )}

            {/* Paper Header */}
            {showHeader ? (
              <div className="relative text-center border-b-2 border-slate-800 pb-2.5 mb-3 space-y-0.5">
                <div className="flex items-center justify-between text-[10px] font-bold text-slate-600">
                  <span>{setCodes[setCodeIndex]}</span>
                  <span>মডেল টেস্ট পরীক্ষা</span>
                  <span>পূর্ণমান: ৫০</span>
                </div>
                <h4 className="text-sm sm:text-base font-black text-slate-900">
                  সৃজনশীল বিজ্ঞান ও গণিত একাডেমি, ঢাকা
                </h4>
                <p className="text-[11px] font-semibold text-slate-600">
                  বিষয়: {preset.subject} • {preset.chapter}
                </p>
              </div>
            ) : (
              <div className="relative flex items-center justify-between border-b border-dashed border-slate-300 pb-2 mb-3 text-[11px] font-bold text-slate-500">
                <span>{preset.subject}</span>
                <span>{setCodes[setCodeIndex]} (হেডারবিহীন)</span>
              </div>
            )}

            {/* Questions Output Area */}
            <div className="relative space-y-3.5 text-[11px] sm:text-xs text-slate-800">
              {(questionType === "mcq" || questionType === "mixed") && (
                <div className="space-y-2">
                  <p className="text-[11px] font-black text-purple-800 uppercase tracking-wide">
                    বহুনির্বাচনী অংশ (সঠিক উত্তরে টিক চিহ্ন দাও)
                  </p>
                  <div
                    className={`grid gap-2.5 ${
                      twoColumns ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"
                    }`}
                  >
                    {displayedMcq.slice(0, twoColumns ? 4 : 2).map((item) => (
                      <div
                        key={item.q}
                        className="rounded-lg border border-slate-100 bg-slate-50/70 p-2 space-y-1"
                      >
                        <p className="font-bold text-slate-900 leading-snug">
                          {item.q}
                        </p>
                        <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 text-[10px] sm:text-[11px] text-slate-600 pl-2">
                          {item.opts.map((o) => (
                            <span key={o}>{o}</span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {(questionType === "cq" || questionType === "mixed") && (
                <div className="space-y-1.5 pt-1 border-t border-dashed border-slate-200">
                  <p className="text-[11px] font-black text-purple-800">
                    সৃজনশীল অংশ (CQ)
                  </p>
                  <div className="rounded-lg border border-slate-200/80 bg-slate-50/60 p-2.5 space-y-1.5">
                    <p className="font-semibold text-slate-800 leading-relaxed">
                      {preset.cq.stem}
                    </p>
                    <ul className="space-y-0.5 pl-2 text-slate-700 font-medium">
                      {preset.cq.parts.map((part) => (
                        <li key={part}>{part}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right/Top: Value Proposition & Action */}
        <div className="order-1 lg:order-2 lg:col-span-5 space-y-5">
          <SectionHeading
            align="left"
            eyebrow="১-ক্লিকে অটো প্রশ্ন জেনারেটর"
            title="প্রশ্নপত্র তৈরি এখন আর ঘণ্টার কাজ নয়।"
            description="শ্রেণি, বিষয়, অধ্যায়, টপিক ও প্রশ্নের ধরন নির্বাচন করে কয়েকটি ক্লিকেই তৈরি করুন আপনার প্রতিষ্ঠানের লোগোযুক্ত প্রিন্ট-রেডি প্রশ্নপত্র।"
          />
          <ul className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-1 gap-2.5">
            {QGEN_BULLETS.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-sm text-foreground font-bengali"
              >
                <Check className="size-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <PrimaryButton className="w-full sm:w-auto" onClick={onStart}>
            বিনামূল্যে প্রশ্নপত্র তৈরি করুন
            <ArrowRight className="size-4" />
          </PrimaryButton>
        </div>
      </div>
    </section>
  );
}
