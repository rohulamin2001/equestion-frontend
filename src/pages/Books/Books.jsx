import {
  BookOpen,
  BookOpenCheck,
  Download,
  ExternalLink,
  Eye,
  Globe,
  GraduationCap,
  Landmark,
  Search,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useUserContext } from "../../context/UserContext";
import LandingFooter from "../Home/components/LandingFooter";
import LandingNavbar from "../Home/components/LandingNavbar";
import { NCTB_BOOKS, NCTB_MASTER_URL } from "./data/nctbBooksData";
import { NCTB_2027_MASTER_URL, NCTB_BOOKS_2027 } from "./data/nctbBooks2027Data";

const ACADEMIC_YEARS = [
  {
    id: "2027",
    shortLabel: "২০২৭",
    label: "২০২৭ শিক্ষাবর্ষ",
    badge: "নতুন",
    books: NCTB_BOOKS_2027,
    masterUrl: NCTB_2027_MASTER_URL,
  },
  {
    id: "2026",
    shortLabel: "২০২৬",
    label: "২০২৬ শিক্ষাবর্ষ",
    badge: null,
    books: NCTB_BOOKS,
    masterUrl: NCTB_MASTER_URL,
  },
];

function getLinkHostLabel(url) {
  if (!url) return "";
  if (url.includes("drive.google.com")) return "Google Drive";
  if (url.includes("egovcloud")) return "eGovCloud";
  return "ডাউনলোড সার্ভার";
}

const VERSION_TABS = [
  {
    id: "Bangla",
    title: "বাংলা ভার্সন",
    subtitle: "১ম – দ্বাদশ শ্রেণি (সাধারণ শিক্ষা)",
    icon: BookOpen,
  },
  {
    id: "English",
    title: "ইংরেজি ভার্সন",
    subtitle: "Class 1 – 12 (English Version)",
    icon: Globe,
  },
  {
    id: "Madrasah",
    title: "মাদ্রাসা",
    subtitle: "ইবতেদায়ি (১ম–৫ম) ও দাখিল (৬ষ্ঠ–১০ম)",
    icon: Landmark,
  },
];

const BOOKS_BG_STYLE = {
  background:
    "radial-gradient(ellipse 30% 45% at 0 0, var(--prc-glow-left), transparent), radial-gradient(ellipse 30% 40% at 100% 0, var(--prc-glow-right), transparent), linear-gradient(90deg, var(--prc-bg) 40%, transparent), repeating-linear-gradient(0deg, transparent 0 78px, var(--prc-grid-line) 0 80px), repeating-linear-gradient(90deg, transparent 0 78px, var(--prc-grid-line) 0 80px), var(--prc-bg)",
};

function getDrivePreviewUrl(url) {
  if (!url) return null;
  const match = url.match(/drive\.google\.com\/file\/d\/([^/]+)/i);
  if (match && match[1]) {
    return `https://drive.google.com/file/d/${match[1]}/preview`;
  }
  return null;
}

function getDriveDownloadUrl(url) {
  if (!url) return url;
  const match = url.match(/drive\.google\.com\/file\/d\/([^/]+)/i);
  if (match && match[1]) {
    return `https://drive.google.com/uc?export=download&id=${match[1]}`;
  }
  return url;
}

const formatCompactClassLabel = (className) =>
  className.replace(/\s*শ্রেণি$/, "").trim();

export default function Books() {
  const { openAuthDrawer } = useUserContext();
  const [activeYear, setActiveYear] = useState("2027");
  const [activeVersion, setActiveVersion] = useState("Bangla");
  const [selectedLevel, setSelectedLevel] = useState("all");
  const [selectedClass, setSelectedClass] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [previewBook, setPreviewBook] = useState(null);

  const activeYearMeta =
    ACADEMIC_YEARS.find((y) => y.id === activeYear) || ACADEMIC_YEARS[0];
  const activeBooks = activeYearMeta.books;

  useEffect(() => {
    if (!previewBook) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setPreviewBook(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [previewBook]);

  const activeTabMeta =
    VERSION_TABS.find((t) => t.id === activeVersion) || VERSION_TABS[0];

  const versionCounts = useMemo(() => {
    const counts = { Bangla: 0, English: 0, Madrasah: 0 };
    for (const b of activeBooks) {
      if (counts[b.version] !== undefined) counts[b.version] += 1;
    }
    return counts;
  }, [activeBooks]);

  const versionBooks = useMemo(
    () => activeBooks.filter((b) => b.version === activeVersion),
    [activeBooks, activeVersion],
  );

  const availableLevels = useMemo(() => {
    const map = new Map();
    for (const b of versionBooks) {
      if (!b.level) continue;
      if (!map.has(b.level)) {
        map.set(b.level, {
          level: b.level,
          minOrder: b.classOrder,
          count: 0,
        });
      }
      const entry = map.get(b.level);
      entry.count += 1;
      if (b.classOrder < entry.minOrder) {
        entry.minOrder = b.classOrder;
      }
    }
    return Array.from(map.values()).sort((a, b) => a.minOrder - b.minOrder);
  }, [versionBooks]);

  const effectiveSelectedLevel = availableLevels.some(
    (l) => l.level === selectedLevel,
  )
    ? selectedLevel
    : "all";

  const availableClasses = useMemo(() => {
    const map = new Map();
    for (const b of versionBooks) {
      if (
        effectiveSelectedLevel !== "all" &&
        b.level !== effectiveSelectedLevel
      ) {
        continue;
      }
      if (!map.has(b.className)) {
        map.set(b.className, {
          className: b.className,
          classOrder: b.classOrder,
          level: b.level,
          count: 0,
        });
      }
      map.get(b.className).count += 1;
    }
    return Array.from(map.values()).sort((a, b) => a.classOrder - b.classOrder);
  }, [versionBooks, effectiveSelectedLevel]);

  const effectiveSelectedClass = availableClasses.some(
    (c) => c.className === selectedClass,
  )
    ? selectedClass
    : "all";

  const levelBookCount = useMemo(() => {
    if (effectiveSelectedLevel === "all") return versionBooks.length;
    return versionBooks.filter((b) => b.level === effectiveSelectedLevel)
      .length;
  }, [versionBooks, effectiveSelectedLevel]);

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return versionBooks.filter((b) => {
      if (
        effectiveSelectedLevel !== "all" &&
        b.level !== effectiveSelectedLevel
      ) {
        return false;
      }
      if (
        effectiveSelectedClass !== "all" &&
        b.className !== effectiveSelectedClass
      ) {
        return false;
      }
      if (q) {
        const matchTitle = b.title.toLowerCase().includes(q);
        const matchClass = b.className.toLowerCase().includes(q);
        const matchLevel = b.level.toLowerCase().includes(q);
        if (!matchTitle && !matchClass && !matchLevel) return false;
      }
      return true;
    });
  }, [
    versionBooks,
    effectiveSelectedLevel,
    effectiveSelectedClass,
    searchQuery,
  ]);

  const groupedSections = useMemo(() => {
    const groups = new Map();
    for (const book of filteredBooks) {
      if (!groups.has(book.className)) {
        groups.set(book.className, {
          className: book.className,
          classOrder: book.classOrder,
          level: book.level,
          sourceUrl: book.sourceUrl,
          books: [],
        });
      }
      groups.get(book.className).books.push(book);
    }
    return Array.from(groups.values()).sort(
      (a, b) => a.classOrder - b.classOrder,
    );
  }, [filteredBooks]);

  const previewEmbedUrl = previewBook
    ? getDrivePreviewUrl(previewBook.link1)
    : null;

  return (
    <div
      className="landing-font-scope relative min-h-screen text-[var(--cls-ink)] font-bengali flex flex-col"
      style={BOOKS_BG_STYLE}
    >
      <LandingNavbar onLogin={() => openAuthDrawer("login")} />

      <main className="flex-1 mx-auto w-full max-w-[1220px] px-4 sm:px-6 pt-8 sm:pt-11 pb-16 space-y-7">
        {/* Hero Header */}
        <header className="text-center max-w-3xl mx-auto space-y-3.5">
          <div
            className="inline-block rounded-full border-2 border-transparent px-4 sm:px-5 py-1.5 text-xs sm:text-[14.5px] font-bold text-[var(--prc-purple)]"
            style={{
              background:
                "linear-gradient(var(--prc-badge-bg), var(--prc-badge-bg)) padding-box, linear-gradient(90deg, var(--prc-badge-grad-start), var(--prc-badge-grad-end)) border-box",
            }}
          >
            ✨ জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (NCTB) • {activeYearMeta.label}
          </div>

          <h1 className="text-2xl xs:text-3xl sm:text-[36px] font-extrabold text-[var(--hero-heading)] tracking-tight leading-snug">
            ১ম থেকে দ্বাদশ শ্রেণির{" "}
            <span className="text-[var(--landing-orange)]">
              পাঠ্যপুস্তক লাইব্রেরি
            </span>
          </h1>

          <p className="text-xs sm:text-sm md:text-[16px] text-[var(--prc-subtitle)] leading-relaxed">
            বাংলা ভার্সন, ইংরেজি ভার্সন এবং মাদ্রাসা (ইবতেদায়ি ও দাখিল)
            শিক্ষাক্রমের{" "}
            <strong className="text-[var(--prc-purple)] font-bold">
              {activeBooks.length.toLocaleString("bn-BD")}টি
            </strong>{" "}
            অফিশিয়াল পাঠ্যবই সরাসরি অনলাইনে পড়ুন অথবা PDF ডাউনলোড করুন।
          </p>

          <div className="pt-1 flex flex-wrap items-center justify-center gap-2.5">
            <div
              role="group"
              aria-label="শিক্ষাবর্ষ নির্বাচন"
              className="inline-flex items-center gap-1 rounded-full border border-[var(--landing-border-soft)] bg-[var(--primary-foreground)] p-1 shadow-xs"
            >
              {ACADEMIC_YEARS.map((yr) => {
                const isSelected = activeYear === yr.id;
                return (
                  <button
                    key={yr.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      setActiveYear(yr.id);
                      setSelectedLevel("all");
                      setSelectedClass("all");
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                      isSelected
                        ? "bg-[var(--hero-heading)] text-[var(--primary-foreground)] shadow-xs"
                        : "text-[var(--cls-ink)] hover:text-[var(--prc-purple)]"
                    }`}
                  >
                    <span>{yr.label}</span>
                    {yr.badge && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none font-bold ${
                          isSelected
                            ? "bg-[var(--landing-orange)] text-[var(--primary-foreground)]"
                            : "bg-[var(--qbe-orange-soft)] text-[var(--qbe-orange-text)]"
                        }`}
                      >
                        {yr.badge}
                      </span>
                    )}
                    <span
                      className={`text-[10.5px] font-medium ${
                        isSelected
                          ? "text-[var(--primary-foreground)]/80"
                          : "text-[var(--prc-muted)]"
                      }`}
                    >
                      ({yr.books.length.toLocaleString("bn-BD")})
                    </span>
                  </button>
                );
              })}
            </div>

            <a
              href={activeYearMeta.masterUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--landing-border-soft)] bg-[var(--primary-foreground)] px-3.5 py-2 text-xs font-semibold text-[var(--prc-purple)] hover:border-[var(--landing-orange)] hover:text-[var(--landing-orange)] shadow-xs transition"
            >
              <span>এনসিটিবি মূল পাতা ({activeYearMeta.shortLabel})</span>
              <ExternalLink className="size-3.5" />
            </a>
          </div>
        </header>

        {/* 3-Version Switcher Cards */}
        <section
          aria-label="ভার্সন নির্বাচন"
          className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4"
        >
          {VERSION_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeVersion === tab.id;
            const count = versionCounts[tab.id] || 0;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveVersion(tab.id);
                  setSelectedLevel("all");
                  setSelectedClass("all");
                }}
                className={`group relative overflow-hidden rounded-[16px] border p-4 sm:p-5 text-left transition-all duration-200 cursor-pointer ${
                  isActive
                    ? "border-[var(--hero-heading)] bg-[var(--hero-heading)] text-[var(--primary-foreground)] shadow-[0_10px_24px_var(--prc-card-shadow)]"
                    : "border-[var(--cls-border)] bg-[var(--primary-foreground)] text-[var(--cls-ink)] shadow-[0_4px_14px_var(--prc-card-shadow)] hover:border-[var(--prc-lavender)]"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 top-0 h-[3px] transition-opacity ${
                    isActive
                      ? "bg-[var(--landing-orange)] opacity-100"
                      : "bg-[var(--prc-purple)] opacity-0 group-hover:opacity-100"
                  }`}
                />

                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`inline-flex size-9 shrink-0 items-center justify-center rounded-[10px] border transition ${
                          isActive
                            ? "bg-[var(--landing-orange)] border-[var(--landing-orange)] text-[var(--primary-foreground)]"
                            : "bg-[var(--subj-badge-bg)] border-[var(--prc-lavender)]/40 text-[var(--prc-purple)]"
                        }`}
                      >
                        <Icon className="size-4" />
                      </span>
                      <h2
                        className={`text-base sm:text-[17.5px] font-bold tracking-tight ${
                          isActive
                            ? "text-[var(--primary-foreground)]"
                            : "text-[var(--prc-purple)]"
                        }`}
                      >
                        {tab.title}
                      </h2>
                    </div>
                    <p
                      className={`text-xs leading-relaxed pl-[46px] ${
                        isActive
                          ? "text-[var(--primary-foreground)]/80"
                          : "text-[var(--prc-muted)]"
                      }`}
                    >
                      {tab.subtitle}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 px-2.5 py-1 rounded-full text-[11.5px] font-semibold ${
                      isActive
                        ? "bg-[var(--primary-foreground)]/15 text-[var(--primary-foreground)] border border-[var(--primary-foreground)]/20"
                        : "bg-[var(--qbe-orange-soft)] text-[var(--qbe-orange-text)]"
                    }`}
                  >
                    {count.toLocaleString("bn-BD")}টি বই
                  </span>
                </div>
              </button>
            );
          })}
        </section>

        {/* Search & Filter Panel */}
        <section className="rounded-[16px] border border-[var(--cls-border)] bg-[var(--primary-foreground)] p-4 sm:p-5 shadow-[0_4px_14px_var(--prc-card-shadow)] space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-[var(--prc-muted)]" />
              <input
                type="text"
                placeholder={`${activeTabMeta.title}-এর বই খুঁজুন (যেমন: বাংলা, গণিত, Physics, কুরআন)...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-11 pl-10 pr-10 rounded-[10px] border border-[var(--cls-border)] bg-[var(--cls-filter-bg)] focus:bg-[var(--primary-foreground)] text-xs sm:text-sm text-[var(--cls-ink)] focus:outline-none focus:border-[var(--prc-purple)] transition"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[var(--prc-muted)] hover:text-[var(--prc-purple)] cursor-pointer"
                  aria-label="সার্চ মুছুন"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>

            <div className="inline-flex items-center gap-2 self-start md:self-auto rounded-full border border-[var(--subj-discount-border)] bg-[var(--subj-discount-bg)] px-3.5 py-1.5 text-xs font-medium text-[var(--qbe-orange-text)] shrink-0">
              <BookOpenCheck className="size-4 text-[var(--landing-orange)]" />
              <span>
                প্রদর্শিত হচ্ছে:{" "}
                <strong className="font-bold text-[var(--hero-heading)]">
                  {filteredBooks.length.toLocaleString("bn-BD")}টি
                </strong>{" "}
                বই
              </span>
            </div>
          </div>

          {/* Level & Class Filter Chips */}
          <div className="space-y-3 pt-3 border-t border-[var(--subj-divider-soft)]">
            {availableLevels.length > 1 && (
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <span className="text-[12px] font-semibold text-[var(--prc-muted)] mr-1">
                  স্তর:
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedLevel("all");
                    setSelectedClass("all");
                  }}
                  className={`inline-flex items-center gap-1.5 min-h-[30px] px-3 py-1 rounded-full text-xs font-medium border transition cursor-pointer ${
                    effectiveSelectedLevel === "all"
                      ? "bg-[var(--landing-orange)] text-[var(--primary-foreground)] border-[var(--landing-orange)] shadow-xs"
                      : "bg-[var(--primary-foreground)] text-[var(--cls-ink)] border-[var(--cls-border)] hover:border-[var(--landing-orange)] hover:text-[var(--landing-orange)]"
                  }`}
                >
                  <span>সকল স্তর</span>
                </button>
                {availableLevels.map((lvl) => {
                  const isLevelActive = effectiveSelectedLevel === lvl.level;
                  return (
                    <button
                      key={lvl.level}
                      type="button"
                      onClick={() => {
                        setSelectedLevel(lvl.level);
                        setSelectedClass("all");
                      }}
                      className={`inline-flex items-center gap-1.5 min-h-[30px] px-3 py-1 rounded-full text-xs font-medium border transition cursor-pointer ${
                        isLevelActive
                          ? "bg-[var(--landing-orange)] text-[var(--primary-foreground)] border-[var(--landing-orange)] shadow-xs"
                          : "bg-[var(--primary-foreground)] text-[var(--cls-ink)] border-[var(--cls-border)] hover:border-[var(--landing-orange)] hover:text-[var(--landing-orange)]"
                      }`}
                    >
                      <span>{lvl.level}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] leading-none ${
                          isLevelActive
                            ? "bg-[var(--primary-foreground)]/20 text-[var(--primary-foreground)]"
                            : "bg-[var(--subj-icon-bg)] text-[var(--prc-muted)]"
                        }`}
                      >
                        {lvl.count.toLocaleString("bn-BD")}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="text-[12px] font-semibold text-[var(--prc-muted)] mr-1">
                শ্রেণি:
              </span>
              <button
                type="button"
                onClick={() => setSelectedClass("all")}
                className={`inline-flex items-center gap-1.5 min-h-[32px] px-3 py-1 rounded-full text-xs font-medium border transition cursor-pointer ${
                  effectiveSelectedClass === "all"
                    ? "bg-[var(--hero-heading)] text-[var(--primary-foreground)] border-[var(--hero-heading)] shadow-xs"
                    : "bg-[var(--primary-foreground)] text-[var(--cls-ink)] border-[var(--cls-border)] hover:border-[var(--prc-purple)]"
                }`}
              >
                <span>সকল শ্রেণি</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] leading-none ${
                    effectiveSelectedClass === "all"
                      ? "bg-[var(--primary-foreground)]/20 text-[var(--primary-foreground)]"
                      : "bg-[var(--subj-badge-bg)] text-[var(--prc-purple)]"
                  }`}
                >
                  {levelBookCount.toLocaleString("bn-BD")}
                </span>
              </button>

              {availableClasses.map((cls) => {
                const isSelected = effectiveSelectedClass === cls.className;
                return (
                  <button
                    key={cls.className}
                    type="button"
                    onClick={() => setSelectedClass(cls.className)}
                    className={`inline-flex items-center gap-1.5 min-h-[32px] px-3 py-1 rounded-full text-xs font-medium border transition cursor-pointer ${
                      isSelected
                        ? "bg-[var(--hero-heading)] text-[var(--primary-foreground)] border-[var(--hero-heading)] shadow-xs"
                        : "bg-[var(--primary-foreground)] text-[var(--cls-ink)] border-[var(--cls-border)] hover:border-[var(--prc-purple)] hover:bg-[var(--cls-hot-bg)] hover:text-[var(--prc-purple)]"
                    }`}
                  >
                    <span>{formatCompactClassLabel(cls.className)}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] leading-none ${
                        isSelected
                          ? "bg-[var(--primary-foreground)]/20 text-[var(--primary-foreground)]"
                          : "bg-[var(--subj-icon-bg)] text-[var(--prc-muted)]"
                      }`}
                    >
                      {cls.count.toLocaleString("bn-BD")}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Books Display grouped by Class */}
        {groupedSections.length === 0 ? (
          <div className="rounded-[18px] border border-dashed border-[var(--cls-border)] bg-[var(--primary-foreground)] p-12 text-center space-y-3 shadow-[0_4px_14px_var(--prc-card-shadow)]">
            <BookOpen className="size-10 text-[var(--prc-lavender)] mx-auto" />
            <p className="text-base font-bold text-[var(--prc-purple)]">
              কোনো পাঠ্যবই পাওয়া যায়নি
            </p>
            <p className="text-xs text-[var(--prc-muted)]">
              অন্য কোনো কীওয়ার্ড দিয়ে সার্চ করুন অথবা ফিল্টার পরিবর্তন করুন।
            </p>
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedClass("all");
                }}
                className="px-4 py-2 rounded-[8px] bg-[var(--landing-orange)] text-[var(--primary-foreground)] text-xs font-medium hover:brightness-95 transition cursor-pointer"
              >
                ফিল্টার রিসেট করুন
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-9">
            {activeYear === "2027" && activeVersion === "Madrasah" && (
              <div className="rounded-[12px] border border-[var(--subj-discount-border)] bg-[var(--subj-discount-bg)] px-4 py-2.5 text-xs text-[var(--qbe-orange-text)] flex flex-wrap items-center justify-between gap-2">
                <span>
                  নোট: এনসিটিবির ২০২৭ তালিকায় ইবতেদায়ি ৩য় শ্রেণির লিংক এখনো
                  যুক্ত হয়নি। প্রয়োজনে ২০২৬ শিক্ষাবর্ষ থেকে দেখতে পারবেন।
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setActiveYear("2026");
                    setSelectedLevel("ইবতেদায়ি");
                    setSelectedClass("৩য় শ্রেণি");
                  }}
                  className="font-semibold underline underline-offset-2 text-[var(--hero-heading)] hover:text-[var(--landing-orange)] cursor-pointer"
                >
                  ২০২৬ তালিকা দেখুন
                </button>
              </div>
            )}

            {groupedSections.map((section) => (
              <section key={section.className} className="space-y-4">
                {/* Class Section Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--landing-border-soft)]">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex size-9 items-center justify-center rounded-[10px] bg-[var(--subj-badge-bg)] border border-[var(--prc-lavender)]/40 text-[var(--hero-heading)]">
                      <GraduationCap className="size-4.5" />
                    </span>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-base sm:text-[18px] font-bold text-[var(--hero-heading)]">
                        {section.className}
                      </h3>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--qbe-orange-soft)] text-[var(--qbe-orange-text)]">
                        {section.level}
                      </span>
                      <span className="text-xs font-medium text-[var(--prc-muted)]">
                        • {section.books.length.toLocaleString("bn-BD")}টি বই
                      </span>
                    </div>
                  </div>

                  <a
                    href={section.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--cls-border)] bg-[var(--primary-foreground)] px-3 py-1 text-[11.5px] font-medium text-[var(--prc-purple)] hover:border-[var(--landing-orange)] hover:text-[var(--landing-orange)] transition"
                  >
                    <span>অফিশিয়াল NCTB পাতা</span>
                    <ExternalLink className="size-3" />
                  </a>
                </div>

                {/* Book Cards Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {section.books.map((book, idx) => {
                    const hasDrivePreview = Boolean(
                      getDrivePreviewUrl(book.link1),
                    );
                    const downloadUrl = getDriveDownloadUrl(book.link1);

                    return (
                      <article
                        key={book.id}
                        className="relative overflow-hidden rounded-[16px] border border-[var(--landing-border-soft)] bg-[var(--primary-foreground)] shadow-[0_4px_14px_var(--prc-card-shadow)] flex flex-col justify-between"
                      >
                        {/* Top Dual-Tone Brand Accent */}
                        <span
                          aria-hidden="true"
                          className="h-[3px] w-full block"
                          style={{
                            background:
                              "linear-gradient(90deg, var(--hero-heading) 0%, var(--prc-purple) 60%, var(--landing-orange) 100%)",
                          }}
                        />

                        <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--subj-badge-bg)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--prc-purple)]">
                              বই #{(idx + 1).toLocaleString("bn-BD")}
                            </span>
                            <span className="rounded-full bg-[var(--qbe-orange-soft)] px-2.5 py-0.5 text-[10.5px] font-semibold text-[var(--qbe-orange-text)]">
                              {activeTabMeta.title}
                            </span>
                          </div>

                          <div className="flex items-start gap-3">
                            <span className="grid size-10 shrink-0 place-items-center rounded-[10px] border border-[var(--prc-lavender)]/40 bg-[var(--qbe-purple-sel-bg)] text-[var(--hero-heading)]">
                              <BookOpen className="size-4.5" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <h4 className="text-[15px] sm:text-[15.5px] font-bold text-[var(--cls-ink)] leading-snug line-clamp-2">
                                {book.title}
                              </h4>
                              <p className="mt-1 text-[11.5px] text-[var(--prc-muted)]">
                                {section.className} • {section.level}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="px-4 py-3 border-t border-[var(--subj-divider-soft)] bg-[var(--cls-filter-bg)] flex flex-wrap items-center gap-2">
                          {!book.link1 && !book.link2 ? (
                            <span className="flex-1 inline-flex items-center justify-center px-3 py-2 rounded-[8px] bg-[var(--primary-foreground)] text-[var(--prc-muted)] border border-dashed border-[var(--cls-border)] text-xs font-medium">
                              এনসিটিবিতে লিংক এখনো যুক্ত হয়নি
                            </span>
                          ) : (
                            <>
                              {hasDrivePreview && (
                                <button
                                  type="button"
                                  onClick={() => setPreviewBook(book)}
                                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-[8px] bg-[var(--hero-heading)] hover:bg-[var(--hero-purple-deep)] text-[var(--primary-foreground)] text-xs font-medium transition shadow-xs cursor-pointer"
                                >
                                  <Eye className="size-3.5" />
                                  <span>অনলাইনে পড়ুন</span>
                                </button>
                              )}

                              {book.link1 && (
                                <a
                                  href={downloadUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-[8px] text-xs font-medium border transition ${
                                    hasDrivePreview
                                      ? "bg-[var(--subj-discount-bg)] hover:bg-[var(--landing-orange)] text-[var(--qbe-orange-text)] hover:text-[var(--primary-foreground)] border-[var(--subj-discount-border)] hover:border-[var(--landing-orange)]"
                                      : "flex-1 bg-[var(--landing-orange)] hover:brightness-95 text-[var(--primary-foreground)] border-[var(--landing-orange)]"
                                  }`}
                                  title={`ডাউনলোড লিংক-১ (${getLinkHostLabel(book.link1)})`}
                                >
                                  <Download className="size-3.5" />
                                  <span>
                                    {hasDrivePreview ? "লিংক-১" : "ডাউনলোড"}
                                  </span>
                                </a>
                              )}

                              {book.link2 && (
                                <a
                                  href={book.link2}
                                  target="_blank"
                                  rel="noreferrer"
                                  className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-[8px] text-xs font-medium border transition ${
                                    book.link1
                                      ? "bg-[var(--primary-foreground)] hover:bg-[var(--cls-hot-bg)] text-[var(--prc-muted)] hover:text-[var(--prc-purple)] border-[var(--cls-border)] hover:border-[var(--prc-lavender)]"
                                      : "flex-1 bg-[var(--landing-orange)] hover:brightness-95 text-[var(--primary-foreground)] border-[var(--landing-orange)]"
                                  }`}
                                  title={`ডাউনলোড লিংক-২ (${getLinkHostLabel(book.link2)})`}
                                >
                                  {book.link1 ? (
                                    <ExternalLink className="size-3" />
                                  ) : (
                                    <Download className="size-3.5" />
                                  )}
                                  <span>
                                    {book.link1 ? "লিংক-২" : "ডাউনলোড (লিংক-২)"}
                                  </span>
                                </a>
                              )}
                            </>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
      </main>

      <LandingFooter />

      {/* Embedded Large PDF Reader Modal */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {previewBook && (
              <motion.div
                key="nctb-pdf-modal-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                onClick={() => setPreviewBook(null)}
                role="dialog"
                aria-modal="true"
                aria-label={previewBook.title}
                className="landing-font-scope fixed inset-0 z-[9999] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
              >
                <motion.div
                  key="nctb-pdf-modal-content"
                  initial={{ opacity: 0, scale: 0.97, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97, y: 12 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  onClick={(e) => e.stopPropagation()}
                  style={{ height: "94dvh" }}
                  className="w-full max-w-[1440px] flex flex-col rounded-[16px] bg-[var(--primary-foreground)] shadow-2xl border border-[var(--landing-border-soft)] overflow-hidden"
                >
                  {/* Compact Top Header Bar */}
                  <div className="px-4 sm:px-5 py-2.5 sm:py-3 border-b border-[var(--landing-border-soft)] bg-[var(--primary-foreground)] flex items-center justify-between gap-3 shrink-0">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="hidden sm:inline-flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-[var(--subj-badge-bg)] text-[var(--hero-heading)] border border-[var(--prc-lavender)]/40">
                        <BookOpen className="size-4" />
                      </span>
                      <div className="min-w-0">
                        <h2 className="text-sm sm:text-base font-bold text-[var(--hero-heading)] truncate font-bengali">
                          {previewBook.title}
                        </h2>
                        <p className="text-xs text-[var(--prc-muted)] truncate font-bengali">
                          {previewBook.className} • {activeTabMeta.title} •{" "}
                          {activeYearMeta.shortLabel}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                      <a
                        href={getDriveDownloadUrl(previewBook.link1)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-[var(--landing-orange)] hover:brightness-95 text-[var(--primary-foreground)] text-xs font-medium transition shadow-xs font-bengali"
                      >
                        <Download className="size-3.5" />
                        <span className="hidden sm:inline">PDF ডাউনলোড</span>
                        <span className="sm:hidden">ডাউনলোড</span>
                      </a>
                      {previewBook.link2 && (
                        <a
                          href={previewBook.link2}
                          target="_blank"
                          rel="noreferrer"
                          className="hidden md:inline-flex items-center gap-1 px-3 py-1.5 rounded-[8px] border border-[var(--cls-border)] hover:border-[var(--prc-purple)] hover:bg-[var(--cls-hot-bg)] text-[var(--cls-ink)] hover:text-[var(--prc-purple)] text-xs font-medium transition font-bengali"
                        >
                          <ExternalLink className="size-3.5" />
                          <span>বিকল্প লিংক</span>
                        </a>
                      )}
                      <a
                        href={previewBook.link1}
                        target="_blank"
                        rel="noreferrer"
                        title="নতুন ট্যাবে খুলুন"
                        className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-[8px] border border-[var(--cls-border)] hover:border-[var(--prc-purple)] hover:bg-[var(--cls-hot-bg)] text-[var(--cls-ink)] hover:text-[var(--prc-purple)] text-xs font-medium transition font-bengali"
                      >
                        <ExternalLink className="size-3.5" />
                        <span>নতুন ট্যাবে</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => setPreviewBook(null)}
                        aria-label="বন্ধ করুন"
                        className="inline-flex size-8 sm:size-9 items-center justify-center rounded-[8px] border border-[var(--cls-border)] bg-[var(--cls-filter-bg)] hover:bg-[var(--subj-discount-bg)] hover:border-[var(--landing-orange)] hover:text-[var(--landing-orange)] text-[var(--prc-muted)] transition cursor-pointer"
                      >
                        <X className="size-4" />
                      </button>
                    </div>
                  </div>

                  {/* Full-Height PDF Iframe Viewer */}
                  <div className="flex-1 min-h-0 bg-[var(--prc-bg)] relative">
                    {previewEmbedUrl ? (
                      <iframe
                        src={previewEmbedUrl}
                        title={previewBook.title || "NCTB Book Preview"}
                        className="w-full h-full border-0 block"
                        allow="autoplay"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full text-sm text-[var(--prc-muted)] font-bengali p-4 text-center">
                        প্রিভিউ লোড করা যায়নি, উপরের PDF ডাউনলোড বাটনে ক্লিক করে
                        পড়ুন।
                      </div>
                    )}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
}
