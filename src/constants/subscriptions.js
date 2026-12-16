import { CLASSES_MAP } from "./classes";

export const PACKAGE_CATEGORIES_MAP = [
  { id: "academic", label: "একাডেমিক প্যাকেজ" },
  { id: "class", label: "শ্রেণিভিত্তিক প্যাকেজ" },
  { id: "subject-pack", label: "বিষয়ভিত্তিক প্যাকেজ" },
  { id: "tutor", label: "ব্যক্তিগত শিক্ষক সংস্করণ" },
  { id: "bundle", label: "শ্রেণিভিত্তিক বান্ডেল সংস্করণ" },
  { id: "coaching", label: "কোচিং সেন্টার সংস্করণ" },
  { id: "school", label: "প্রাতিষ্ঠানিক স্কুল সংস্করণ" },
];

// Dynamically generate class translation entries from CLASSES_MAP
const classTranslations = CLASSES_MAP.reduce((acc, curr) => {
  acc[curr.value] = curr.label;
  return acc;
}, {});

export const SUBSCRIPTION_TRANSLATION_MAP = {
  ...classTranslations,
  "Class 9": "নবম/দশম শ্রেণি",
  "Class 10": "নবম/দশম শ্রেণি",
  "Class 11": "এইচএসসি",
  "Class 12": "এইচএসসি",
  "Class 9-10": "নবম/দশম শ্রেণি",
  HSC: "এইচএসসি",
  // New Academic, Class & Subject-Pack Packages
  "academic-ankur": "অঙ্কুর (৩য় – ৫ম শ্রেণি)",
  "academic-uttaran": "উত্তরণ (৬ষ্ঠ – ৮ম শ্রেণি)",
  "academic-anneshon": "অন্বেষণ (৬ষ্ঠ – ১০ম শ্রেণি)",
  "academic-pragati": "প্রগতি (৩য় – ১০ম শ্রেণি)",
  "academic-utkarsha": "উৎকর্ষ (১১শ – ১২শ শ্রেণি)",
  "academic-diganta": "দিগন্ত (৬ষ্ঠ – ১২শ শ্রেণি)",
  "academic-swadhin": "স্বাধীন (৩য় – ১২শ শ্রেণি)",
  "class-3-probhati": "প্রভাতি (৩য় শ্রেণি)",
  "class-4-duronto": "দুরন্ত (৪র্থ শ্রেণি)",
  "class-5-ogrogami": "অগ্রগামী (৫ম শ্রেণি)",
  "class-6-sopan": "সোপান (৬ষ্ঠ শ্রেণি)",
  "class-7-prottoy": "প্রত্যয় (৭ম শ্রেণি)",
  "class-8-deepti": "দীপ্তি (৮ম শ্রেণি)",
  "class-9-10-shikhoor": "শিখর (SSC)",
  "class-11-12-unmesh": "উন্মেষ (HSC)",
  "subject-pack-math": "সাধারণ গণিত (General Mathematics)",
  "subject-pack-physics-science": "পদার্থবিজ্ঞান ও বিজ্ঞান (Physics & Science)",
  "subject-pack-chemistry": "রসায়ন (Chemistry)",
  "subject-pack-english": "ইংরেজি (English 1st & 2nd Paper)",
  "subject-pack-bangla": "বাংলা (সাহিত্য ও ব্যাকরণ)",
  "subject-pack-accounting": "হিসাববিজ্ঞান ও ফিন্যান্স",
  // Legacy Packages
  "class-3-to-5": "৩য় - ৫ম শ্রেণি বান্ডেল প্যাকেজ",
  "class-6-to-10": "৬ষ্ঠ - ১০ম শ্রেণি বান্ডেল প্যাকেজ",
  "all-classes": "সকল শ্রেণি বান্ডেল প্যাকেজ",
  "teacher-bangla-6-10": "বাংলা শিক্ষক সংস্করণ (৬ষ্ঠ - ১০ম)",
  "teacher-math-6-10": "গণিত শিক্ষক সংস্করণ (৬ষ্ঠ - ১০ম)",
  "teacher-science-6-10": "বিজ্ঞান শিক্ষক সংস্করণ (৬ষ্ঠ - ১০ম)",
  "teacher-english-6-10": "ইংরেজি শিক্ষক সংস্করণ (৬ষ্ঠ - ১০ম)",
  "teacher-ict-6-10": "আইসিটি শিক্ষক সংস্করণ (৬ষ্ঠ - ১০ম)",
  "teacher-bgs-6-10": "বাওবি শিক্ষক সংস্করণ (৬ষ্ঠ - ১০ম)",
  "teacher-islam-6-10": "ধর্ম শিক্ষক সংস্করণ (৬ষ্ঠ - ১০ম)",
  "teacher-agriculture-6-10": "কৃষি শিক্ষা শিক্ষক সংস্করণ (৬ষ্ঠ - ১০ম)",
  // Madrasah Mappings
  Madrasah: "মাদ্রাসা",
  "class-3-to-5-madrasah": "৩য় - ৫ম শ্রেণি বান্ডেল প্যাকেজ (মাদ্রাসা)",
  "class-6-to-10-madrasah": "৬ষ্ঠ - ১০ম শ্রেণি বান্ডেল প্যাকেজ (মাদ্রাসা)",
  "all-classes-madrasah": "সকল শ্রেণি বান্ডেল প্যাকেজ (মাদ্রাসা)",
  "teacher-bangla-6-10-madrasah":
    "বাংলা শিক্ষক সংস্করণ (৬ষ্ঠ - ১০ম) (মাদ্রাসা)",
  "teacher-math-6-10-madrasah": "গণিত শিক্ষক সংস্করণ (৬ষ্ঠ - ১০ম) (মাদ্রাসা)",
  "teacher-science-6-10-madrasah":
    "বিজ্ঞান শিক্ষক সংস্করণ (৬ষ্ঠ - ১০ম) (মাদ্রাসা)",
  "teacher-english-6-10-madrasah":
    "ইংরেজি শিক্ষক সংস্করণ (৬ষ্ঠ - ১০ম) (মাদ্রাসা)",
  "teacher-ict-6-10-madrasah": "আইসিটি শিক্ষক সংস্করণ (৬ষ্ঠ - ১০ম) (মাদ্রাসা)",
  "teacher-bgs-6-10-madrasah": "বাওবি শিক্ষক সংস্করণ (৬ষ্ঠ - ১০ম) (মাদ্রাসা)",
  "teacher-islam-6-10-madrasah": "ধর্ম শিক্ষক সংস্করণ (৬ষ্ঠ - ১০ম) (মাদ্রাসা)",
  "teacher-agriculture-6-10-madrasah":
    "কৃষি শিক্ষা শিক্ষক সংস্করণ (৬ষ্ঠ - ১০ম) (মাদ্রাসা)",
};

export const translateSubscriptionKey = (key) => {
  if (!key) return "";
  return (
    SUBSCRIPTION_TRANSLATION_MAP[key] ||
    SUBSCRIPTION_TRANSLATION_MAP[key.trim()] ||
    key
  );
};
