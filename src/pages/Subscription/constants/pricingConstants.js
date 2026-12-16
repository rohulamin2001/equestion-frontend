import {
  BookOpen,
  Building2,
  GraduationCap,
  Layers,
  Package,
  School,
} from "lucide-react";

export const MAIN_PRICING_TABS = [
  { id: "academic", label: "একাডেমিক প্যাকেজ" },
  { id: "class", label: "শ্রেণিভিত্তিক প্যাকেজ" },
  { id: "subject", label: "বিষয়ভিত্তিক প্যাকেজ" },
];

export const PACKAGE_CATEGORIES = [
  { id: "academic", label: "১। একাডেমিক প্যাকেজ" },
  { id: "class", label: "২। শ্রেণিভিত্তিক প্যাকেজ" },
  { id: "subject-pack", label: "৩। বিষয়ভিত্তিক প্যাকেজ" },
];

export const CLASS_LEVEL_FILTERS = [
  { id: "all", label: "সকল শ্রেণি" },
  { id: "primary", label: "প্রাইমারি (৩য়–৫ম)" },
  { id: "secondary-lower", label: "নিম্ন মাধ্যমিক (৬ষ্ঠ–৮ম)" },
  { id: "ssc", label: "মাধ্যমিক / SSC (৯ম–১০ম)" },
  { id: "hsc", label: "উচ্চমাধ্যমিক / HSC (১১শ–১২শ)" },
];

export const SUBJECT_CLASS_CHIPS = [
  { value: "all", label: "সকল শ্রেণি (বিষয় প্যাক)" },
  { value: "Class 3", label: "৩য়" },
  { value: "Class 4", label: "৪র্থ" },
  { value: "Class 5", label: "৫ম" },
  { value: "Class 6", label: "৬ষ্ঠ" },
  { value: "Class 7", label: "৭ম" },
  { value: "Class 8", label: "৮ম" },
  { value: "Class 9-10", label: "৯ম–১০ম" },
  { value: "HSC", label: "১১শ–১২শ" },
];

export const AVAILABLE_VERSIONS = [
  { id: "Bangla", label: "বাংলা ভার্সন" },
  { id: "English", label: "English Version" },
  { id: "Madrasah", label: "মাদ্রাসা" },
];

export const SUBJECT_BASE_DISPLAY_PRICE = 199;
export const SUBJECT_PRICE_BDT = 199;

export const SUBJECT_PRICING_TIERS = [
  { min: 1, max: 2, unitPrice: 249, label: "১–২টি বিষয়" },
  { min: 3, max: 4, unitPrice: 199, label: "৩–৪টি বিষয়" },
  { min: 5, max: 9, unitPrice: 149, label: "৫–৯টি বিষয়" },
  { min: 10, max: null, unitPrice: 99, label: "১০+ টি বিষয়" },
];

export function getCustomSubjectUnitPrice(count) {
  const n = Number(count) || 0;
  if (n <= 0) return 249;
  if (n <= 2) return 249;
  if (n <= 4) return 199;
  if (n <= 9) return 149;
  return 99;
}

export function calculateCustomSubjectPricing(count) {
  const safeCount = Math.max(0, Math.floor(Number(count) || 0));
  const unitPrice = getCustomSubjectUnitPrice(safeCount);
  const totalPrice = safeCount * unitPrice;
  const tier =
    SUBJECT_PRICING_TIERS.find(
      (t) => safeCount >= t.min && (t.max === null || safeCount <= t.max),
    ) || SUBJECT_PRICING_TIERS[0];

  return {
    count: safeCount,
    unitPrice,
    totalPrice,
    tierLabel: tier.label,
  };
}

export function getCategoryIcon(catId) {
  switch (catId) {
    case "academic":
    case "bundle":
      return Layers;
    case "class":
    case "school":
      return School;
    case "subject-pack":
    case "teacher-subject":
      return BookOpen;
    case "tutor":
      return GraduationCap;
    case "coaching":
      return Building2;
    default:
      return Package;
  }
}

export function getAvailableVersions(config, apiActiveVersions) {
  const activeVersionIds =
    config?.versions && config.versions.length > 0
      ? config.versions
      : apiActiveVersions && apiActiveVersions.length > 0
        ? apiActiveVersions
        : ["Bangla"];

  return AVAILABLE_VERSIONS.filter((ver) => activeVersionIds.includes(ver.id));
}
