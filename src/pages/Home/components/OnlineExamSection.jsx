import { Check, Clock, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { EXAM_BULLETS } from "../data/landingContent";
import { SectionHeading } from "./ui";

const OPTIONS = [
  "সূত্র প্রয়োগ করে",
  "লেখচিত্র দিয়ে",
  "উভয় পদ্ধতিতে",
  "কোনোটিই নয়",
];

export default function OnlineExamSection() {
  const [selectedIdx, setSelectedIdx] = useState(2);

  return (
    <section id="exam" className="py-12 sm:py-16 md:py-20 lg:py-24 px-4 sm:px-6">
      <div className="mx-auto max-w-7xl grid gap-8 lg:gap-12 lg:grid-cols-2 lg:items-center">
        {/* Left: Interactive Mockup Exam Window */}
        <div className="order-2 lg:order-1 rounded-2xl sm:rounded-3xl border border-purple-200/80 bg-glass-elevated shadow-xl shadow-purple-500/10 overflow-hidden font-bengali">
          <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-border bg-muted/50">
            <div>
              <p className="text-sm font-bold text-foreground">
                গণিত — অধ্যায়ভিত্তিক অনলাইন পরীক্ষা
              </p>
              <p className="text-[11px] text-muted-foreground">
                MCQ • ২০ প্রশ্ন • ব্যাচ: SSC-26
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-purple-200 bg-purple-50 px-2.5 py-1 text-xs font-bold text-purple-800">
              <Clock className="size-3.5" />
              14:32
            </div>
          </div>

          <div className="p-4 sm:p-5 space-y-4 bg-white/75">
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-bold text-foreground leading-snug">
                ৩. দ্বিঘাত সমীকরণের সমাধান কীভাবে নির্ণয় করা যায়?
              </p>
              <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                <ShieldCheck className="size-3" />
                অটো সেভ
              </span>
            </div>

            <div className="space-y-2">
              {OPTIONS.map((opt, i) => {
                const active = selectedIdx === i;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSelectedIdx(i)}
                    className={`w-full text-left rounded-xl border px-3 py-2.5 text-sm transition cursor-pointer flex items-center justify-between ${
                      active
                        ? "border-purple-400 bg-purple-50 text-purple-900 font-bold shadow-2xs"
                        : "border-border bg-white text-foreground hover:border-purple-200"
                    }`}
                  >
                    <span>
                      {String.fromCharCode(65 + i)}. {opt}
                    </span>
                    {active && (
                      <span className="text-[10px] font-bold text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full">
                        নির্বাচিত
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <div className="flex gap-1.5 items-center">
                {Array.from({ length: 5 }).map((_, i) => (
                  <span
                    key={i}
                    className={`size-2.5 rounded-full ${
                      i < 3 ? "bg-purple-600" : "bg-muted"
                    }`}
                  />
                ))}
                <span className="text-[11px] font-semibold text-muted-foreground ml-1">
                  ৩ / ২০ সম্পন্ন
                </span>
              </div>
              <button
                type="button"
                className="min-h-10 rounded-xl px-4 text-xs font-bold text-primary-foreground cursor-default"
                style={{ background: "var(--landing-hero-gradient)" }}
              >
                সাবমিট ও রেজাল্ট
              </button>
            </div>
          </div>
        </div>

        {/* Right: Feature Bullets */}
        <div className="order-1 lg:order-2 space-y-5">
          <SectionHeading
            align="left"
            eyebrow="ব্যাচভিত্তিক সিকিউর অনলাইন পরীক্ষা"
            title="অনলাইন পরীক্ষা নিন, ফলাফল দেখুন মুহূর্তেই।"
            description="ব্যাচভিত্তিক সিকিউর পরীক্ষা, অটো রেজাল্ট এবং পারফরম্যান্স অ্যানালিটিক্স একসাথে।"
          />
          <ul className="space-y-2.5">
            {EXAM_BULLETS.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-sm text-foreground font-bengali"
              >
                <Check className="size-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
