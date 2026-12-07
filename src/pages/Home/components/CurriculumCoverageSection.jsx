import { BookMarked, CheckCircle2, Cpu, Database, Globe2, Layers, Sparkles } from "lucide-react";
import { useState } from "react";
import { SectionHeading } from "./ui";

const VERSION_DATA = [
  {
    id: "bangla",
    label: "বাংলা ভার্সন (NCTB)",
    badge: "সর্বাধিক জনপ্রিয়",
    classes: ["৬ষ্ঠ শ্রেণি", "৭ম শ্রেণি", "৮ম শ্রেণি", "৯ম–১০ম (SSC)", "একাদশ–দ্বাদশ (HSC)"],
    subjects: ["বাংলা ১ম ও ২য়", "ইংরেজি", "গণিত ও উচ্চতর গণিত", "পদার্থবিজ্ঞান", "রসায়ন", "জীববিজ্ঞান", "হিসাববিজ্ঞান", "তথ্য ও যোগাযোগ প্রযুক্তি"],
    stats: "৮ লক্ষ+ প্রশ্ন • ২০১৫–২০২৫ সকল বোর্ড",
  },
  {
    id: "english",
    label: "English Version",
    badge: "NCTB Aligned",
    classes: ["Class 6", "Class 7", "Class 8", "SSC (Class 9–10)", "HSC (Class 11–12)"],
    subjects: ["Mathematics", "Higher Math", "Physics", "Chemistry", "Biology", "English 1st & 2nd", "BGS", "ICT"],
    stats: "১.৫ লক্ষ+ প্রশ্ন • English Term & LaTeX Ready",
  },
  {
    id: "madrasah",
    label: "মাদ্রাসা (দাখিল ও আলিম)",
    badge: "বোর্ড সিলেবাস",
    classes: ["ষষ্ঠ–অষ্টম", "দাখিল (৯ম–১০ম)", "আলিম (একাদশ–দ্বাদশ)"],
    subjects: ["কুরআন মাজিদ", "হাদিস শরীফ", "আল-ফিকহ", "আরবি সাহিত্য", "সাধারণ গণিত", "বিজ্ঞান ও তথ্যপ্রযুক্তি"],
    stats: "১ লক্ষ+ প্রশ্ন • আরবি ও বাংলা যৌথ সাপোর্ট",
  },
  {
    id: "admission",
    label: "ভর্তি ও প্রতিযোগিতামূলক",
    badge: "বিশেষ ব্যাংক",
    classes: ["ইঞ্জিনিয়ারিং ভর্তি", "মেডিকেল ভর্তি", "বিশ্ববিদ্যালয় (ক/খ/গ)", "বিসিএস ও প্রাইমারি"],
    subjects: ["উচ্চতর গণিত শর্টকাট", "পদার্থবিজ্ঞান ও রসায়ন", "জীববিজ্ঞান", "ইংরেজি গ্রামার", "সাধারণ জ্ঞান", "মানসিক দক্ষতা"],
    stats: "৮০,০০০+ মডেল টেস্ট প্রশ্ন ও ব্যাখ্যা",
  },
];

const BOARDS = [
  "ঢাকা বোর্ড",
  "রাজশাহী বোর্ড",
  "চট্টগ্রাম বোর্ড",
  "কুমিল্লা বোর্ড",
  "যশোর বোর্ড",
  "সিলেট বোর্ড",
  "বরিশাল বোর্ড",
  "দিনাজপুর বোর্ড",
  "ময়মনসিংহ বোর্ড",
  "মাদ্রাসা বোর্ড",
  "শীর্ষ ক্যাডেট ও স্কুল টেস্ট পেপার",
];

const ENGINE_CAPABILITIES = [
  { icon: Cpu, label: "অটো ডুপ্লিকেট চেক ইঞ্জিন" },
  { icon: Sparkles, label: "LaTeX গণিত ও বিজ্ঞান চিহ্ন" },
  { icon: Layers, label: "১-ক্লিকে সেট শাফেল (A/B/C/D)" },
  { icon: Database, label: "অধ্যায় ও টপিকওয়াইজ ট্যাগিং" },
];

export default function CurriculumCoverageSection() {
  const [activeVersion, setActiveVersion] = useState("bangla");
  const current =
    VERSION_DATA.find((item) => item.id === activeVersion) ?? VERSION_DATA[0];

  return (
    <section
      id="coverage"
      className="relative py-12 sm:py-16 md:py-20 px-4 sm:px-6"
    >
      <div className="mx-auto max-w-7xl space-y-8">
        <SectionHeading
          eyebrow="সিলেবাস ও বোর্ড কভারেজ ম্যাট্রিক্স"
          title="বাংলাদেশের সকল শিক্ষা বোর্ড ও ভার্সন এক সফটওয়্যারে।"
          description="বোর্ড প্রশ্ন, টেস্ট পেপার ও অধ্যায়ভিত্তিক নির্ভুল ডাটাবেজ—আপনার প্রয়োজনীয় ভার্সন নির্বাচন করে কভারেজ দেখুন।"
        />

        {/* Interactive Matrix Container */}
        <div className="rounded-3xl border border-purple-200/80 bg-glass-elevated p-4 sm:p-6 lg:p-8 shadow-xl shadow-purple-500/5 space-y-6 font-bengali">
          {/* Version Switcher Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {VERSION_DATA.map((ver) => {
              const active = ver.id === activeVersion;
              return (
                <button
                  key={ver.id}
                  type="button"
                  onClick={() => setActiveVersion(ver.id)}
                  className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-bold border transition-all cursor-pointer shrink-0 ${
                    active
                      ? "bg-purple-700 text-white border-purple-700 shadow-md shadow-purple-500/20"
                      : "bg-white/85 text-slate-700 border-slate-200 hover:border-purple-300"
                  }`}
                >
                  <Globe2 className="size-4 shrink-0" />
                  <span>{ver.label}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-purple-50 text-purple-700"
                    }`}
                  >
                    {ver.badge}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Version Content Grid */}
          <div className="grid gap-5 lg:grid-cols-12 items-start">
            {/* Classes & Summary */}
            <div className="lg:col-span-5 rounded-2xl border border-purple-100 bg-white/90 p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-purple-900 font-black text-sm">
                  <BookMarked className="size-4 text-purple-700" />
                  <span>অন্তর্ভুক্ত শ্রেণি ও স্তর</span>
                </div>
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-2.5 py-0.5">
                  হালনাগাদ সিলেবাস
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {current.classes.map((cls) => (
                  <span
                    key={cls}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-purple-200/80 bg-purple-50/70 px-3 py-1.5 text-xs font-bold text-purple-900"
                  >
                    <CheckCircle2 className="size-3.5 text-purple-600 shrink-0" />
                    {cls}
                  </span>
                ))}
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5 text-xs font-bold text-slate-700">
                {current.stats}
              </div>
            </div>

            {/* Covered Subjects */}
            <div className="lg:col-span-7 rounded-2xl border border-slate-200/80 bg-white/90 p-4 sm:p-5 space-y-4">
              <p className="text-sm font-black text-slate-800">
                প্রধান বিষয়সমূহ (অধ্যায় ও টপিক ফিল্টারসহ)
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {current.subjects.map((sub) => (
                  <div
                    key={sub}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/80 px-3 py-2 text-xs font-semibold text-slate-700 flex items-center gap-1.5"
                  >
                    <span className="size-1.5 rounded-full bg-purple-600 shrink-0" />
                    <span className="truncate">{sub}</span>
                  </div>
                ))}
              </div>

              {/* Supported Boards Pills */}
              <div className="pt-2 border-t border-dashed border-slate-200 space-y-2">
                <p className="text-[11px] font-bold text-muted-foreground">
                  বোর্ড ও টেস্ট পেপার সোর্স:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {BOARDS.map((board) => (
                    <span
                      key={board}
                      className="rounded-full bg-white border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600"
                    >
                      {board}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* SaaS Question Engine Highlight Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-purple-100">
            {ENGINE_CAPABILITIES.map((cap) => {
              const Icon = cap.icon;
              return (
                <div
                  key={cap.label}
                  className="flex items-center gap-2.5 rounded-2xl bg-white/80 border border-purple-100/80 px-3.5 py-2.5 text-xs font-bold text-slate-700"
                >
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-purple-100 text-purple-700">
                    <Icon className="size-3.5" />
                  </span>
                  <span className="leading-snug">{cap.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
