import { ArrowRight, Calculator, CheckCircle2, Clock, Sparkles, XCircle } from "lucide-react";
import { useState } from "react";
import { PrimaryButton, SectionHeading } from "./ui";

const OLD_POINTS = [
  "MS Word / Bijoy-তে একটি প্রশ্নপত্র টাইপ ও প্রুফরিড করতে সময় লাগে ৩–৪ ঘণ্টা",
  "বাইরের কম্পোজ দোকানে প্রতি প্রশ্নপত্রে খরচ হয় ৳৪০০–৮০০ টাকা",
  "জটিল গণিত সমীকরণ, রসায়ন সংকেত ও জ্যামিতিক চিত্র বারবার ভেঙে যায়",
  "Set A/B/C/D আলাদাভাবে সাজাতে ও উত্তরপত্র মেলাতে প্রচুর ভুলের ঝুঁকি",
];

const NEW_POINTS = [
  "১-ক্লিকে অটো প্রশ্ন নির্বাচন করে সম্পূর্ণ প্রশ্নপত্র তৈরি হয় ২ মিনিটেরও কমে",
  "মাসিক সাশ্রয়ী সাবস্ক্রিপশনে টাইপিং ও কম্পোজ খরচ একদম ৳০",
  "নির্ভুল LaTeX গণিত, বিজ্ঞান চিহ্ন ও বাংলা ফন্ট (SolaimanLipi / Kalpurush)",
  "১ ক্লিকে ডুপ্লিকেট-মুক্ত সেট শাফেল, Answer Key ও OMR শিট প্রস্তুত",
];

export default function ComparisonSavingsSection({ onStart }) {
  const [monthlyExams, setMonthlyExams] = useState(12);

  const savedHours = monthlyExams * 3;
  const savedCost = monthlyExams * 450;

  return (
    <section
      id="comparison"
      className="relative py-14 sm:py-20 md:py-24 px-4 sm:px-6"
    >
      <div className="mx-auto max-w-7xl space-y-10">
        <SectionHeading
          eyebrow="সময় ও খরচ সাশ্রয়ের হিসাব"
          title="ম্যানুয়াল টাইপিং বনাম স্মার্ট প্রশ্নব্যাংক SaaS"
          description="কেন সারাদেশের শিক্ষক ও কোচিং সেন্টার পুরোনো কম্পোজ পদ্ধতি ছেড়ে অটোমেটেড প্রশ্নব্যাংকে শিফট করছে—নিজেই হিসাব করে দেখুন।"
        />

        {/* Side-by-Side Comparison Cards */}
        <div className="grid gap-6 md:grid-cols-2 font-bengali">
          {/* Old Manual Way */}
          <div className="rounded-3xl border border-slate-200 bg-white/80 p-6 sm:p-7 shadow-soft space-y-5">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200/80">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-rose-600">
                  পুরোনো পদ্ধতি
                </span>
                <h3 className="text-lg sm:text-xl font-black text-slate-800">
                  ম্যানুয়াল টাইপিং ও কম্পোজ
                </h3>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 px-3 py-1 text-xs font-bold text-rose-700">
                <Clock className="size-3.5" />
                ৩–৪ ঘণ্টা/সেট
              </span>
            </div>

            <ul className="space-y-3">
              {OLD_POINTS.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2.5 text-sm text-slate-600 leading-relaxed"
                >
                  <XCircle className="size-5 text-rose-500 shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* New Smart SaaS Way */}
          <div className="relative rounded-3xl border-2 border-purple-400/70 bg-gradient-to-br from-purple-50/90 via-white to-emerald-50/40 p-6 sm:p-7 shadow-xl shadow-purple-500/10 space-y-5 overflow-hidden">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-purple-200/70">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-purple-700">
                  স্মার্ট প্রশ্নব্যাংক SaaS
                </span>
                <h3 className="text-lg sm:text-xl font-black text-purple-950">
                  অটোমেটেড প্রশ্নপত্র ও OMR প্ল্যাটফর্ম
                </h3>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 border border-emerald-300 px-3 py-1 text-xs font-bold text-emerald-800">
                <Sparkles className="size-3.5" />
                ২ মিনিটে প্রস্তুত
              </span>
            </div>

            <ul className="space-y-3">
              {NEW_POINTS.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2.5 text-sm font-medium text-slate-800 leading-relaxed"
                >
                  <CheckCircle2 className="size-5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Interactive Monthly ROI Calculator Bar */}
        <div
          className="rounded-3xl p-6 sm:p-8 text-white shadow-2xl shadow-purple-900/20 font-bengali grid gap-6 lg:grid-cols-12 lg:items-center"
          style={{ background: "var(--landing-cta-gradient)" }}
        >
          <div className="lg:col-span-6 space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 border border-white/25 px-3 py-1 text-xs font-bold">
              <Calculator className="size-3.5" />
              মাসিক সময় ও খরচ সাশ্রয় ক্যালকুলেটর
            </div>
            <h3 className="text-lg sm:text-xl font-black leading-snug">
              আপনি প্রতি মাসে কতটি পরীক্ষা বা লেকচার শিট তৈরি করেন?
            </h3>

            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-white/90">
                <span>মাসিক পরীক্ষা / শিট সংখ্যা:</span>
                <span className="rounded-lg bg-white text-purple-900 px-2.5 py-0.5 font-black">
                  {monthlyExams.toLocaleString("bn-BD")}টি / মাস
                </span>
              </div>
              <input
                type="range"
                min={4}
                max={50}
                step={2}
                value={monthlyExams}
                aria-label="প্রতি মাসে পরীক্ষার সংখ্যা"
                onChange={(e) => setMonthlyExams(Number(e.target.value))}
                className="w-full accent-amber-300 cursor-pointer h-2 rounded-lg"
              />
              <div className="flex justify-between text-[10px] text-white/70 font-semibold">
                <span>৪টি (সাপ্তাহিক)</span>
                <span>২৫টি (নিয়মিত ব্যাচ)</span>
                <span>৫০টি (বড় কোচিং/স্কুল)</span>
              </div>
            </div>
          </div>

          {/* Live Calculated Output */}
          <div className="lg:col-span-6 grid grid-cols-1 xs:grid-cols-2 gap-3.5">
            <div className="rounded-2xl bg-white/14 border border-white/20 backdrop-blur-md p-4 space-y-1">
              <p className="text-xs text-white/80 font-medium">আপনার মাসিক সময় সাশ্রয়</p>
              <p className="text-2xl sm:text-3xl font-black text-amber-300">
                {savedHours.toLocaleString("bn-BD")}+ ঘণ্টা
              </p>
              <p className="text-[11px] text-white/75">
                ক্লাস ও গাইডেন্সে বাড়তি সময়
              </p>
            </div>

            <div className="rounded-2xl bg-white/14 border border-white/20 backdrop-blur-md p-4 space-y-1">
              <p className="text-xs text-white/80 font-medium">মাসিক কম্পোজ সাশ্রয়</p>
              <p className="text-2xl sm:text-3xl font-black text-emerald-300">
                ৳{savedCost.toLocaleString("bn-BD")}
              </p>
              <p className="text-[11px] text-white/75">
                গড়ে ৳৪৫০/সেট হিসেবে
              </p>
            </div>

            <div className="xs:col-span-2 pt-1">
              <PrimaryButton
                onClick={onStart}
                className="w-full !bg-white !text-purple-950 shadow-lg hover:!bg-white/95"
                style={{ background: "#ffffff", color: "#3b0764" }}
              >
                আজই সাশ্রয় শুরু করুন
                <ArrowRight className="size-4" />
              </PrimaryButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
