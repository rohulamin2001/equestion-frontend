export const DAY_OPTIONS = [
  { key: "sat", label: "শনিবার", shortLabel: "শনি" },
  { key: "sun", label: "রবিবার", shortLabel: "রবি" },
  { key: "mon", label: "সোমবার", shortLabel: "সোম" },
  { key: "tue", label: "মঙ্গলবার", shortLabel: "মঙ্গল" },
  { key: "wed", label: "বুধবার", shortLabel: "বুধ" },
  { key: "thu", label: "বৃহস্পতিবার", shortLabel: "বৃহঃ" },
  { key: "fri", label: "শুক্রবার", shortLabel: "শুক্র" },
];

export const DAY_LABEL_MAP = Object.fromEntries(
  DAY_OPTIONS.map((d) => [d.key, d.label]),
);

export const WORKING_DAY_PRESETS = [
  {
    id: "sun-thu",
    label: "রবি – বৃহস্পতি (৫ দিন)",
    days: ["sun", "mon", "tue", "wed", "thu"],
  },
  {
    id: "sat-thu",
    label: "শনি – বৃহস্পতি (৬ দিন)",
    days: ["sat", "sun", "mon", "tue", "wed", "thu"],
  },
];

export const ROUTINE_FONT_OPTIONS = [
  { value: "SolaimanLipi", label: "সোলাইমানলিপি" },
  { value: "Ekush", label: "একুশ" },
  { value: "Kalpurush", label: "কালপুরুষ" },
];

export const PAPER_SIZE_OPTIONS = [
  { value: "A4", label: "A4" },
  { value: "Legal", label: "Legal" },
  { value: "Letter", label: "Letter" },
];

export const ACCENT_COLOR_PRESETS = [
  { value: "#6d28d9", label: "বেগুনি" },
  { value: "#0f766e", label: "টিল" },
  { value: "#1d4ed8", label: "নীল" },
  { value: "#be123c", label: "রোজ" },
  { value: "#b45309", label: "অ্যাম্বার" },
  { value: "#1e293b", label: "স্লেট" },
];

export const SUBJECT_COLOR_TAGS = [
  { value: "", label: "কোনো রঙ নয়" },
  { value: "#ede9fe", label: "হালকা বেগুনি" },
  { value: "#e0f2fe", label: "আকাশি" },
  { value: "#dcfce7", label: "হালকা সবুজ" },
  { value: "#fef3c7", label: "হালকা হলুদ" },
  { value: "#ffe4e6", label: "গোলাপি" },
  { value: "#f1f5f9", label: "ছাই" },
];

export const COMMON_SUBJECT_SUGGESTIONS = [
  "বাংলা ১ম পত্র",
  "বাংলা ২য় পত্র",
  "ইংরেজি ১ম পত্র",
  "ইংরেজি ২য় পত্র",
  "গণিত",
  "উচ্চতর গণিত",
  "বিজ্ঞান",
  "পদার্থবিজ্ঞান",
  "রসায়ন",
  "জীববিজ্ঞান",
  "বাংলাদেশ ও বিশ্বপরিচয়",
  "তথ্য ও যোগাযোগ প্রযুক্তি",
  "ইসলাম ও নৈতিক শিক্ষা",
  "হিন্দুধর্ম ও নৈতিক শিক্ষা",
  "কৃষিশিক্ষা",
  "গার্হস্থ্য বিজ্ঞান",
  "হিসাববিজ্ঞান",
  "ফিন্যান্স ও ব্যাংকিং",
  "ব্যবসায় উদ্যোগ",
  "শারীরিক শিক্ষা",
  "চারু ও কারুকলা",
];

/**
 * Pure CSS-variable-driven template themes so switching templates takes <1ms
 * with zero DOM remounting.
 */
export const ROUTINE_TEMPLATES = [
  {
    id: "classic",
    name: "ক্লাসিক বর্ডার",
    description: "অফিসিয়াল ফর্মাল স্কুল/কলেজ স্টাইল",
    swatch: "#1e293b",
    vars: (accent) => ({
      "--rt-bg": "#ffffff",
      "--rt-header-bg": "#ffffff",
      "--rt-header-text": "#0f172a",
      "--rt-header-border": `2px solid #0f172a`,
      "--rt-banner-bar": accent,
      "--rt-th-bg": "#f1f5f9",
      "--rt-th-text": "#0f172a",
      "--rt-day-bg": "#f8fafc",
      "--rt-day-text": "#0f172a",
      "--rt-stripe-bg": "#ffffff",
      "--rt-border": "#0f172a",
      "--rt-break-bg": "#f1f5f9",
      "--rt-break-text": "#334155",
      "--rt-accent": accent,
      "--rt-radius": "0px",
    }),
  },
  {
    id: "modern",
    name: "মডার্ন কালার্ড",
    description: "রঙিন হেডার ও পরিষ্কার রো স্ট্রাইপ",
    swatch: "#6d28d9",
    vars: (accent) => ({
      "--rt-bg": "#ffffff",
      "--rt-header-bg": "#ffffff",
      "--rt-header-text": "#0f172a",
      "--rt-header-border": `3px solid ${accent}`,
      "--rt-banner-bar": accent,
      "--rt-th-bg": accent,
      "--rt-th-text": "#ffffff",
      "--rt-day-bg": `${accent}14`,
      "--rt-day-text": accent,
      "--rt-stripe-bg": "#f8fafc",
      "--rt-border": "#cbd5e1",
      "--rt-break-bg": "#fef3c7",
      "--rt-break-text": "#92400e",
      "--rt-accent": accent,
      "--rt-radius": "10px",
    }),
  },
  {
    id: "minimal-bw",
    name: "সাদাকালো প্রিন্ট সেভার",
    description: "কম কালিতে ঝকঝকে ফটোকপি উপযোগী",
    swatch: "#475569",
    vars: () => ({
      "--rt-bg": "#ffffff",
      "--rt-header-bg": "#ffffff",
      "--rt-header-text": "#000000",
      "--rt-header-border": "1.5px solid #000000",
      "--rt-banner-bar": "#000000",
      "--rt-th-bg": "#ffffff",
      "--rt-th-text": "#000000",
      "--rt-day-bg": "#ffffff",
      "--rt-day-text": "#000000",
      "--rt-stripe-bg": "#ffffff",
      "--rt-border": "#334155",
      "--rt-break-bg": "#f8fafc",
      "--rt-break-text": "#000000",
      "--rt-accent": "#000000",
      "--rt-radius": "0px",
    }),
  },
  {
    id: "pastel",
    name: "সফট প্যাস্টেল",
    description: "কোমল রঙ, WhatsApp শেয়ার ও নোটিশ বোর্ড",
    swatch: "#0f766e",
    vars: (accent) => ({
      "--rt-bg": "#ffffff",
      "--rt-header-bg": `${accent}10`,
      "--rt-header-text": "#0f172a",
      "--rt-header-border": `1px solid ${accent}33`,
      "--rt-banner-bar": accent,
      "--rt-th-bg": `${accent}20`,
      "--rt-th-text": "#0f172a",
      "--rt-day-bg": `${accent}12`,
      "--rt-day-text": "#0f172a",
      "--rt-stripe-bg": `${accent}06`,
      "--rt-border": `${accent}35`,
      "--rt-break-bg": "#ecfdf5",
      "--rt-break-text": "#065f46",
      "--rt-accent": accent,
      "--rt-radius": "12px",
    }),
  },
  {
    id: "banner",
    name: "ব্যানার হেডার",
    description: "গাঢ় ব্যানার ও লোগোসহ প্রিমিয়াম লুক",
    swatch: "#1d4ed8",
    vars: (accent) => ({
      "--rt-bg": "#ffffff",
      "--rt-header-bg": accent,
      "--rt-header-text": "#ffffff",
      "--rt-header-border": "none",
      "--rt-banner-bar": accent,
      "--rt-th-bg": "#1e293b",
      "--rt-th-text": "#ffffff",
      "--rt-day-bg": "#f1f5f9",
      "--rt-day-text": "#0f172a",
      "--rt-stripe-bg": "#f8fafc",
      "--rt-border": "#94a3b8",
      "--rt-break-bg": "#e0e7ff",
      "--rt-break-text": "#3730a3",
      "--rt-accent": accent,
      "--rt-radius": "10px",
    }),
  },
];

export const TEMPLATE_BY_ID = Object.fromEntries(
  ROUTINE_TEMPLATES.map((t) => [t.id, t]),
);

export const BN_ORDINALS = [
  "১ম",
  "২য়",
  "৩য়",
  "৪র্থ",
  "৫ম",
  "৬ষ্ঠ",
  "৭ম",
  "৮ম",
  "৯ম",
  "১০ম",
  "১১তম",
  "১২তম",
];

export function getTemplateCssVars(templateId, accentColor = "#6d28d9") {
  const tpl = TEMPLATE_BY_ID[templateId] || TEMPLATE_BY_ID.modern;
  return tpl.vars(accentColor || "#6d28d9");
}
