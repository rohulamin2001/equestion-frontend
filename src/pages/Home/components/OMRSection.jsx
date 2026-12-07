import { Camera, Check, CheckCircle2, ScanLine, Trophy, XCircle } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { OMR_BULLETS } from "../data/landingContent";
import { SectionHeading } from "./ui";

const OMR_SAMPLE_ROWS = [
  { no: "০১", marked: "খ", correct: "খ", status: "correct" },
  { no: "০২", marked: "ক", correct: "ক", status: "correct" },
  { no: "০৩", marked: "গ", correct: "ঘ", status: "wrong" },
  { no: "০৪", marked: "খ", correct: "খ", status: "correct" },
  { no: "০৫", marked: "ঘ", correct: "ঘ", status: "correct" },
  { no: "০৬", marked: "ক", correct: "গ", status: "wrong" },
];

const BUBBLE_LABELS = ["ক", "খ", "গ", "ঘ"];

export default function OMRSection() {
  const reduce = useReducedMotion();

  return (
    <section
      id="omr"
      className="relative py-14 sm:py-20 md:py-24 px-4 sm:px-6"
    >
      <div className="mx-auto max-w-7xl grid gap-10 lg:gap-12 lg:grid-cols-12 lg:items-center">
        {/* Left: Description & Bullets */}
        <div className="lg:col-span-5 space-y-5">
          <SectionHeading
            align="left"
            eyebrow="স্মার্ট OMR তৈরি ও মোবাইল স্ক্যানার"
            title="OMR মূল্যায়ন হবে আরও সহজ ও নির্ভুল।"
            description="কাস্টম OMR শিট প্রিন্ট করুন, মোবাইল ক্যামেরায় স্ক্যান করুন এবং মুহূর্তেই প্রতি শিক্ষার্থীর ফলাফল ও মেধাতালিকা তৈরি করুন।"
          />
          <ul className="space-y-2.5">
            {OMR_BULLETS.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-sm text-foreground font-bengali"
              >
                <Check className="size-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="inline-flex items-center gap-2 rounded-2xl border border-purple-200 bg-purple-50/80 px-3.5 py-2 text-xs font-bold text-purple-800 font-bengali">
            <Camera className="size-4 text-purple-700 shrink-0" />
            আলাদা দামি OMR মেশিন নয় — স্মার্টফোনেই ১০০% স্ক্যান!
          </div>
        </div>

        {/* Right: Realistic OMR Bubble Sheet + Optical Score Suite */}
        <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
          {/* Card 1: Real OMR Bubble Sheet Mockup with Scan Laser */}
          <div className="relative rounded-3xl border border-purple-200/80 bg-white p-4 sm:p-5 shadow-xl shadow-purple-500/10 overflow-hidden font-bengali">
            <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-dashed border-slate-200">
              <div>
                <p className="text-xs font-black text-slate-900">
                  OMR উত্তরপত্র (সেট: ক)
                </p>
                <p className="text-[10px] text-slate-500">রোল: ১০৪২ • পদার্থ</p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-purple-50 border border-purple-200 px-2 py-0.5 text-[10px] font-bold text-purple-800">
                <ScanLine className="size-3" />
                স্ক্যানিং
              </span>
            </div>

            {/* Alignment Corner Markers + Bubble Grid */}
            <div className="relative space-y-2 rounded-xl border border-slate-200/90 bg-slate-50/70 p-2.5 overflow-hidden">
              {/* Optical Scan Beam spanning full bubble grid height */}
              {!reduce && (
                <motion.div
                  animate={{ top: ["4%", "95%", "4%"] }}
                  transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
                  className="pointer-events-none absolute inset-x-1.5 h-0.5 z-20 bg-gradient-to-r from-transparent via-purple-600 to-transparent shadow-[0_0_12px_rgba(144,14,176,0.75)]"
                  aria-hidden
                />
              )}
              {OMR_SAMPLE_ROWS.map((row) => (
                <div
                  key={row.no}
                  className="flex items-center justify-between gap-2 rounded-lg px-2 py-1 bg-white/90 border border-slate-100"
                >
                  <span className="text-[11px] font-bold text-slate-600 w-5">
                    {row.no}
                  </span>

                  <div className="flex items-center gap-2">
                    {BUBBLE_LABELS.map((b) => {
                      const isMarked = row.marked === b;
                      const isCorrectBubble = row.correct === b;
                      return (
                        <span
                          key={b}
                          className={`inline-flex size-6 shrink-0 aspect-square items-center justify-center rounded-full text-[11px] font-bold leading-none border transition ${
                            isMarked && row.status === "correct"
                              ? "bg-emerald-600 border-emerald-600 text-white"
                              : isMarked && row.status === "wrong"
                                ? "bg-rose-500 border-rose-500 text-white"
                                : isCorrectBubble && row.status === "wrong"
                                  ? "border-emerald-500 text-emerald-700 bg-emerald-50"
                                  : "border-slate-300 text-slate-500 bg-white"
                          }`}
                        >
                          {b}
                        </span>
                      );
                    })}
                  </div>

                  {row.status === "correct" ? (
                    <CheckCircle2 className="size-3.5 text-emerald-600 shrink-0" />
                  ) : (
                    <XCircle className="size-3.5 text-rose-500 shrink-0" />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Card 2: Instant OMR Analytics & Merit Card */}
          <div className="rounded-3xl border border-purple-200/80 bg-glass-elevated p-4 sm:p-5 shadow-xl shadow-purple-500/10 flex flex-col justify-between space-y-4 font-bengali">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-black text-foreground">
                  অটোমেটেড OMR রেজাল্ট
                </p>
                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                  ৯৯.৮% নির্ভুল
                </span>
              </div>

              {/* Score Highlight Box */}
              <div className="rounded-2xl bg-gradient-to-br from-purple-700 to-indigo-700 p-3.5 text-white flex items-center justify-between shadow-md">
                <div>
                  <p className="text-[11px] text-white/80 font-medium">
                    চূড়ান্ত প্রাপ্ত নম্বর (নেগেটিভ মার্কিংসহ)
                  </p>
                  <p className="text-2xl font-black mt-0.5">
                    ৭৬.৫০ <span className="text-xs font-semibold text-white/80">/ ১০০</span>
                  </p>
                </div>
                <div className="flex size-11 items-center justify-center rounded-2xl bg-white/15 border border-white/25">
                  <Trophy className="size-5 text-amber-300" />
                </div>
              </div>

              {/* Breakdown Bars */}
              <div className="space-y-2.5 text-xs">
                {[
                  { label: "সঠিক উত্তর", val: "৭৮টি", width: "78%", color: "bg-emerald-500" },
                  { label: "ভুল উত্তর (-০.২৫)", val: "৬টি (-১.৫)", width: "16%", color: "bg-rose-500" },
                  { label: "উত্তরহীন", val: "১৬টি", width: "22%", color: "bg-slate-400" },
                ].map((stat) => (
                  <div key={stat.label}>
                    <div className="flex justify-between mb-1">
                      <span className="text-muted-foreground font-medium">
                        {stat.label}
                      </span>
                      <span className="font-bold text-foreground">{stat.val}</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                      <div
                        className={`h-full rounded-full ${stat.color}`}
                        style={{ width: stat.width }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Mini Batch Merit List */}
            <div className="pt-2.5 border-t border-border space-y-1.5">
              <p className="text-[11px] font-bold text-muted-foreground">
                ব্যাচ মেরিট প্রিভিউ (অটো আপডেটেড)
              </p>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="rounded-xl bg-white/80 border border-slate-200/80 px-2.5 py-1.5 flex items-center justify-between">
                  <span className="font-bold text-slate-700">১ম: তানভীর</span>
                  <span className="font-black text-purple-700">৯২.৫</span>
                </div>
                <div className="rounded-xl bg-white/80 border border-slate-200/80 px-2.5 py-1.5 flex items-center justify-between">
                  <span className="font-bold text-slate-700">২য়: নুসরাত</span>
                  <span className="font-black text-purple-700">৮৮.০</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
