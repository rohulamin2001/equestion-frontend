import {
  BookOpen,
  Building2,
  GraduationCap,
  Layers,
  Package,
  School,
} from "lucide-react";

export const PACKAGE_CATEGORIES = [
  { id: "tutor", label: "১। শিক্ষক/টিউটর প্যাকেজ" },
  { id: "bundle", label: "২। একাডেমিক বান্ডেল প্যাকেজ" },
  { id: "coaching", label: "৩। কোচিং/প্রতিষ্ঠান প্যাকেজ" },
  { id: "school", label: "৪। শ্রেণি ভিত্তিক প্যাকেজ" },
  { id: "teacher-subject", label: "৫। বিষয়ভিত্তিক শিক্ষক প্যাকেজ" },
];

export const AVAILABLE_VERSIONS = [
  { id: "Bangla", label: "বাংলা ভার্সন" },
  { id: "English", label: "English Version" },
  { id: "Madrasah", label: "মাদ্রাসা" },
];

export const SUBJECT_PRICE_BDT = 100;

export function getCategoryIcon(catId) {
  switch (catId) {
    case "tutor":
      return GraduationCap;
    case "bundle":
      return Layers;
    case "coaching":
      return Building2;
    case "school":
      return School;
    case "teacher-subject":
      return BookOpen;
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
