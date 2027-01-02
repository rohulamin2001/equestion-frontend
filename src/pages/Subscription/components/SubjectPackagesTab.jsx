import { Lock, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { CLASSES_MAP } from "../../../constants/classes";
import {
  calculateCustomSubjectPricing,
  SUBJECT_BASE_DISPLAY_PRICE,
  SUBJECT_CLASS_CHIPS,
  SUBJECT_PRICING_TIERS,
} from "../constants/pricingConstants";
import { formatBdt, hasDiscount } from "../utils/formatPackagePrice";
import SubjectGlyph from "./SubjectGlyph";

const getClassBengaliLabel = (classValue) => {
  const found = CLASSES_MAP.find((c) => c.value === classValue);
  return found ? found.label : classValue;
};

function DecorativeSideShapes({ side }) {
  if (side === "left") {
    return (
      <>
        <i
          aria-hidden="true"
          className="pointer-events-none hidden xl:block absolute -left-6 -top-8 -z-10 size-[74px] rotate-45 rounded-[22px] bg-[var(--subj-shape-violet)]"
        />
        <i
          aria-hidden="true"
          className="pointer-events-none hidden xl:block absolute -left-12 bottom-4 -z-10 size-[130px] rotate-45 rounded-[22px] bg-[var(--subj-purple)]"
        />
        <i
          aria-hidden="true"
          className="pointer-events-none hidden xl:block absolute -left-7 -bottom-2 -z-10 h-[150px] w-[180px] rounded-[22px]"
          style={{
            background:
              "linear-gradient(135deg, var(--landing-orange) 38%, var(--subj-yellow) 38%)",
          }}
        />
      </>
    );
  }
  return (
    <>
      <i
        aria-hidden="true"
        className="pointer-events-none hidden xl:block absolute -right-8 -top-6 -z-10 size-[140px] rounded-[22px] bg-[var(--subj-purple)]"
      />
      <i
        aria-hidden="true"
        className="pointer-events-none hidden xl:block absolute -right-8 top-[74px] -z-10 size-[130px] rotate-45 rounded-[22px] bg-[var(--subj-yellow)]"
      />
      <i
        aria-hidden="true"
        className="pointer-events-none hidden xl:block absolute -right-8 top-10 -z-10 h-[100px] w-[90px] rounded-[22px] bg-[var(--landing-orange)]"
      />
    </>
  );
}

export default function SubjectPackagesTab({
  subjectPackages = [],
  loadingPackages = false,
  activeSubs = [],
  allSubjects = [],
  subjectsLoading = false,
  subjectsError = false,
  selectedSubjectClass = "Class 6",
  onChangeSubjectClass,
  selectedSubjects = [],
  onToggleSubject,
  onRemoveSelectedSubject,
  isSubjectSubscribed,
  onCheckoutSubjectPacks,
  onCheckoutCustomSubjects,
  isPurchasing = false,
}) {
  const [subTab, setSubTab] = useState("subject-packs"); // 'subject-packs' | 'subject-select'
  const [selectedPackIds, setSelectedPackIds] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  // Prune any selectedPackIds that are no longer visible/active in current version
  const selectedPacks = useMemo(
    () =>
      subjectPackages.filter((pkg) => selectedPackIds.includes(pkg.id)),
    [subjectPackages, selectedPackIds],
  );

  const packsTotal = useMemo(
    () => selectedPacks.reduce((sum, p) => sum + Number(p.price || 0), 0),
    [selectedPacks],
  );

  const togglePack = (pkgId) => {
    setSelectedPackIds((prev) =>
      prev.includes(pkgId)
        ? prev.filter((id) => id !== pkgId)
        : [...prev, pkgId],
    );
  };

  // Filtered custom subjects by search query
  const filteredCustomSubjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allSubjects;
    return allSubjects.filter(
      (s) =>
        String(s.subjectName || "")
          .toLowerCase()
          .includes(q) ||
        String(s.subjectCode || "")
          .toLowerCase()
          .includes(q) ||
        String(s.className || "")
          .toLowerCase()
          .includes(q),
    );
  }, [allSubjects, searchQuery]);

  // Tiered custom subject pricing: 1-2 => 249, 3-4 => 199, 5-9 => 149, 10+ => 99
  const customPricing = useMemo(
    () => calculateCustomSubjectPricing(selectedSubjects.length),
    [selectedSubjects.length],
  );

  const nextTierHint = useMemo(() => {
    const c = selectedSubjects.length;
    if (c === 0) return "৩+ বিষয় নিলে প্রতি বিষয় ৳১৯৯, ৫+ নিলে ৳১৪৯, ১০+ নিলে মাত্র ৳৯৯!";
    if (c < 3) return `আরও ${formatBdt(3 - c)}টি বিষয় যোগ করলে প্রতি বিষয় ৳১৯৯ হবে`;
    if (c < 5) return `আরও ${formatBdt(5 - c)}টি বিষয় যোগ করলে প্রতি বিষয় ৳১৪৯ হবে`;
    if (c < 10) return `আরও ${formatBdt(10 - c)}টি বিষয় যোগ করলে প্রতি বিষয় মাত্র ৳৯৯ হবে!`;
    return "সর্বোচ্চ সাশ্রয়ী রেট (৳৯৯/বিষয়) চালু হয়েছে!";
  }, [selectedSubjects.length]);

  return (
    <div className="relative z-0 mx-auto max-w-[1220px] px-4 sm:px-6 pb-8">
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-[minmax(0,1fr)_370px] lg:items-start text-left">
        {/* Left Column */}
        <section className="relative">
          <DecorativeSideShapes side="left" />

          {/* Sub-Tabs Bar */}
          <div className="relative z-10 inline-flex flex-nowrap items-center max-w-full gap-1 rounded-full bg-[var(--primary-foreground)] p-1 shadow-[0_3px_12px_rgba(0,0,0,0.12)] border border-[var(--subj-border)]">
            <button
              type="button"
              onClick={() => setSubTab("subject-packs")}
              className={`whitespace-nowrap rounded-full px-2.5 py-1.5 text-[11px] min-[380px]:text-[12px] sm:px-3.5 sm:text-[13px] font-medium transition cursor-pointer ${
                subTab === "subject-packs"
                  ? "bg-[var(--subj-purple)] text-[var(--primary-foreground)]"
                  : "text-[var(--subj-muted)] hover:text-[var(--subj-purple)]"
              }`}
            >
              বিষয়ভিত্তিক প্যাকেজ {subTab === "subject-packs" ? "✓" : ""}
            </button>
            <button
              type="button"
              onClick={() => setSubTab("subject-select")}
              className={`whitespace-nowrap rounded-full px-2.5 py-1.5 text-[11px] min-[380px]:text-[12px] sm:px-3.5 sm:text-[13px] font-medium transition cursor-pointer ${
                subTab === "subject-select"
                  ? "bg-[var(--subj-purple)] text-[var(--primary-foreground)]"
                  : "text-[var(--subj-muted)] hover:text-[var(--subj-purple)]"
              }`}
            >
              বিষয় নির্বাচন ভিত্তিক {subTab === "subject-select" ? "✓" : ""}
            </button>
          </div>

          {/* Sub-Tab 1: Subject-wise Packages (matches uploaded screenshot) */}
          {subTab === "subject-packs" && (
            <div className="mt-4 space-y-3">
              <div>
                <h2 className="text-[16px] font-bold text-[var(--cls-ink)]">
                  ১. বিষয়সমূহ নির্বাচন করুন
                </h2>
                <p className="mt-0.5 text-[13px] font-medium text-[var(--subj-green)]">
                  ✓ পছন্দের এক বা একাধিক বিষয়ভিত্তিক প্যাকেজ টিক দিন
                </p>
              </div>

              {loadingPackages ? (
                <div
                  role="status"
                  aria-live="polite"
                  aria-label="বিষয়ভিত্তিক প্যাকেজ লোড হচ্ছে"
                  className="space-y-2.5 pt-2"
                >
                  <span className="sr-only">
                    বিষয়ভিত্তিক প্যাকেজগুলো লোড হচ্ছে...
                  </span>
                  {[1, 2, 3, 4].map((n) => (
                    <div
                      key={n}
                      className="grid animate-pulse grid-cols-[18px_39px_minmax(0,1fr)_auto] items-center gap-3 rounded-[10px] border border-[var(--subj-border)] bg-[var(--primary-foreground)] px-3.5 py-3"
                    >
                      <div className="size-4 rounded bg-slate-200/85" />
                      <div className="size-[39px] rounded-[8px] bg-purple-100/85" />
                      <div className="min-w-0 space-y-2">
                        <div className="h-4 w-2/5 max-w-[200px] rounded-md bg-purple-200/55" />
                        <div className="h-3 w-3/5 max-w-[280px] rounded-md bg-slate-200/85" />
                        <div className="hidden sm:flex gap-1.5 pt-0.5">
                          <div className="h-4 w-20 rounded-[5px] bg-slate-200/75" />
                          <div className="h-4 w-16 rounded-[5px] bg-slate-200/75" />
                        </div>
                      </div>
                      <div className="space-y-1.5 text-right">
                        <div className="ml-auto h-4 w-16 rounded-md bg-purple-200/60" />
                        <div className="ml-auto h-3 w-12 rounded-md bg-slate-200/80" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : subjectPackages.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[var(--subj-border)] bg-[var(--primary-foreground)] px-6 py-12 text-center">
                  <p className="text-sm font-bold text-[var(--subj-purple)]">
                    এই ভার্সনে কোনো বিষয়ভিত্তিক প্যাকেজ পাওয়া যায়নি
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {subjectPackages.map((pkg) => {
                    const isSubscribed = activeSubs.some(
                      (s) =>
                        (s.packageId === pkg.id ||
                          s.packageIds?.includes(pkg.id)) &&
                        s.version === pkg.version,
                    );
                    const isChecked = selectedPackIds.includes(pkg.id);
                    const showDiscount = hasDiscount(pkg);

                    return (
                      <label
                        key={`${pkg.id}-${pkg.version}`}
                        className={`grid grid-cols-[18px_39px_minmax(0,1fr)_auto] items-center gap-3 rounded-[10px] border px-3.5 py-2.5 transition select-none ${
                          isSubscribed
                            ? "border-emerald-200 bg-emerald-50/40 cursor-default"
                            : isChecked
                              ? "border-[var(--subj-purple)] bg-[var(--subj-checked-bg)] cursor-pointer shadow-xs"
                              : "border-[var(--subj-border)] bg-[var(--primary-foreground)] hover:border-[var(--subj-badge-border)] cursor-pointer"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          disabled={isSubscribed}
                          onChange={() => !isSubscribed && togglePack(pkg.id)}
                          className="size-4 accent-[var(--landing-orange)] cursor-pointer disabled:cursor-default"
                        />

                        <span
                          className={`grid size-[39px] place-items-center rounded-[8px] text-[var(--subj-icon-ink)] ${
                            isChecked
                              ? "bg-[var(--subj-icon-checked)] text-[var(--subj-purple)]"
                              : "bg-[var(--subj-icon-bg)]"
                          }`}
                        >
                          <SubjectGlyph name={pkg.title} />
                        </span>

                        <div className="min-w-0">
                          <h3 className="text-[14px] font-bold leading-snug text-[var(--cls-ink)]">
                            {pkg.title}
                          </h3>
                          {pkg.subtitle && (
                            <small className="mt-0.5 block text-[11.5px] leading-snug text-[var(--subj-muted)]">
                              {pkg.subtitle}
                            </small>
                          )}
                          {pkg.features?.length > 0 && (
                            <div className="mt-1.5 hidden sm:flex flex-wrap gap-1.5">
                              {pkg.features.slice(0, 3).map((tag, tIdx) => (
                                <span
                                  key={tIdx}
                                  className="rounded-[5px] border border-[var(--subj-border)] bg-[var(--primary-foreground)] px-2 py-0.5 text-[10.5px] text-[var(--cls-ink)]"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="text-right whitespace-nowrap">
                          <div className="text-[15px] font-bold text-[var(--cls-ink)]">
                            ৳ {formatBdt(pkg.price)}{" "}
                            <span className="text-[11px] font-normal text-[var(--subj-muted)]">
                              /বছর
                            </span>
                          </div>
                          {showDiscount && pkg.originalPrice > pkg.price && (
                            <div className="text-[10.5px] text-[var(--subj-muted)] line-through">
                              ৳ {formatBdt(pkg.originalPrice)}
                            </div>
                          )}
                          <small
                            className={`block text-[11px] font-semibold ${
                              isSubscribed
                                ? "text-emerald-700"
                                : isChecked
                                  ? "text-[var(--subj-green)]"
                                  : "text-[var(--subj-muted)]"
                            }`}
                          >
                            {isSubscribed
                              ? "সক্রিয় ✓"
                              : isChecked
                                ? "যুক্ত আছে ✓"
                                : "যোগ করুন ＋"}
                          </small>
                        </div>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Sub-Tab 2: Custom Subject Selector (subject-package.html + Tiered Pricing) */}
          {subTab === "subject-select" && (
            <div>
              {/* Filter Bar */}
              <div className="-mt-1.5 rounded-[10px] border border-[var(--subj-border)] bg-[var(--primary-foreground)] px-4 pt-4 pb-3 shadow-[0_4px_14px_rgba(0,0,0,0.04)]">
                <div className="flex flex-wrap items-center gap-2 border-b border-[var(--subj-divider-soft)] pb-3">
                  <b className="text-[13.5px] font-bold text-[var(--cls-ink)]">
                    শ্রেণি বাছাই করুন:
                  </b>
                  {SUBJECT_CLASS_CHIPS.map((chip) => {
                    const isActive = selectedSubjectClass === chip.value;
                    return (
                      <button
                        key={chip.value}
                        type="button"
                        onClick={() => onChangeSubjectClass(chip.value)}
                        className={`rounded-full border px-2.5 py-1 text-[12.5px] transition cursor-pointer ${
                          isActive
                            ? "border-[var(--subj-purple)] bg-[var(--subj-purple)] font-bold text-[var(--primary-foreground)]"
                            : "border-[var(--subj-border)] bg-[var(--primary-foreground)] text-[var(--cls-ink)] hover:border-[var(--subj-purple)]"
                        }`}
                      >
                        {chip.label}
                        {isActive && chip.value !== "all" ? " (নির্বাচিত)" : ""}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-2.5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11.5px] text-[var(--subj-muted)]">
                    {SUBJECT_PRICING_TIERS.map((tier) => (
                      <span
                        key={tier.label}
                        className="rounded-md border border-[var(--subj-border)] bg-[var(--subj-icon-bg)] px-2 py-0.5 font-medium text-[var(--cls-ink)]"
                      >
                        {tier.label}: ৳{formatBdt(tier.unitPrice)}
                      </span>
                    ))}
                  </div>

                  <div className="relative sm:w-[210px]">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-[var(--subj-muted)]" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="বিষয় বা বই খুঁজুন..."
                      className="w-full rounded-[6px] border border-[var(--subj-border)] bg-[var(--primary-foreground)] py-1.5 pl-8 pr-2.5 text-[12.5px] text-[var(--cls-ink)] focus:border-[var(--subj-purple)] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Custom Subject List */}
              <div className="mt-3.5 space-y-2">
                {subjectsLoading ? (
                  <div
                    role="status"
                    aria-live="polite"
                    aria-label="বিষয় তালিকা লোড হচ্ছে"
                    className="space-y-2"
                  >
                    <span className="sr-only">বিষয় তালিকা লোড হচ্ছে...</span>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <div
                        key={n}
                        className="grid animate-pulse grid-cols-[18px_39px_minmax(0,1fr)_auto] items-center gap-3 rounded-[9px] border border-[var(--subj-border)] bg-[var(--primary-foreground)] px-3 py-2.5"
                      >
                        <div className="size-4 rounded bg-slate-200/85" />
                        <div className="size-[39px] rounded-[8px] bg-purple-100/85" />
                        <div className="min-w-0 space-y-1.5">
                          <div className="h-3.5 w-3/5 max-w-[220px] rounded-md bg-purple-200/55" />
                          <div className="h-3 w-2/5 max-w-[150px] rounded-md bg-slate-200/85" />
                        </div>
                        <div className="space-y-1.5">
                          <div className="ml-auto h-4 w-14 rounded-md bg-purple-200/60" />
                          <div className="ml-auto h-3 w-10 rounded-md bg-slate-200/80" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : subjectsError ? (
                  <div className="rounded-[10px] border border-rose-200 bg-rose-50/70 px-4 py-8 text-center text-sm text-rose-600">
                    বিষয় তালিকা লোড করতে সমস্যা হয়েছে। অনুগ্রহ করে পরে আবার চেষ্টা
                    করুন।
                  </div>
                ) : filteredCustomSubjects.length === 0 ? (
                  <div className="rounded-[10px] border border-dashed border-[var(--subj-border)] bg-[var(--primary-foreground)] px-4 py-10 text-center text-sm text-[var(--subj-muted)]">
                    কোনো বিষয় পাওয়া যায়নি।
                  </div>
                ) : (
                  filteredCustomSubjects.map((sub) => {
                    const isSubscribed = isSubjectSubscribed(sub);
                    const isChecked = selectedSubjects.some(
                      (s) => s._id === sub._id,
                    );
                    const clsLabel = getClassBengaliLabel(sub.className);
                    const displayRate =
                      selectedSubjects.length > 0
                        ? customPricing.unitPrice
                        : SUBJECT_BASE_DISPLAY_PRICE;

                    return (
                      <label
                        key={sub._id}
                        className={`grid grid-cols-[18px_39px_minmax(0,1fr)_auto] md:grid-cols-[18px_39px_minmax(190px,1fr)_auto_105px] items-center gap-3 rounded-[9px] border px-3 py-2 transition select-none ${
                          isSubscribed
                            ? "border-emerald-200 bg-emerald-50/40 cursor-default"
                            : isChecked
                              ? "border-[var(--subj-purple)] bg-[var(--subj-checked-bg)] cursor-pointer shadow-xs"
                              : "border-[var(--subj-border)] bg-[var(--primary-foreground)] hover:border-[var(--subj-badge-border)] cursor-pointer"
                        }`}
                      >
                        {isSubscribed ? (
                          <span className="inline-flex size-4 items-center justify-center rounded bg-emerald-100 text-emerald-700">
                            <Lock className="size-3" />
                          </span>
                        ) : (
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => onToggleSubject(sub)}
                            className="size-4 accent-[var(--landing-orange)] cursor-pointer"
                          />
                        )}

                        <span
                          className={`grid size-[39px] place-items-center rounded-[8px] text-[var(--subj-icon-ink)] ${
                            isChecked
                              ? "bg-[var(--subj-icon-checked)] text-[var(--subj-purple)]"
                              : "bg-[var(--subj-icon-bg)]"
                          }`}
                        >
                          <SubjectGlyph name={sub.subjectName} />
                        </span>

                        <div className="min-w-0">
                          <h3 className="truncate text-[13.5px] font-bold text-[var(--cls-ink)]">
                            {clsLabel} • {sub.subjectName}
                          </h3>
                          <small className="block truncate text-[11px] text-[var(--subj-muted)]">
                            {sub.version || "Bangla"} Version
                            {sub.subjectCode ? ` • কোড: ${sub.subjectCode}` : ""}
                            {sub.group && sub.group !== "General"
                              ? ` • ${sub.group}`
                              : ""}
                          </small>
                        </div>

                        <div className="hidden md:flex flex-wrap gap-1.5">
                          <span className="whitespace-nowrap rounded-[5px] border border-[var(--subj-border)] bg-[var(--primary-foreground)] px-1.5 py-0.5 text-[10.5px]">
                            অধ্যায়ভিত্তিক প্রশ্ন
                          </span>
                          <span className="whitespace-nowrap rounded-[5px] border border-[var(--subj-border)] bg-[var(--primary-foreground)] px-1.5 py-0.5 text-[10.5px]">
                            OMR Evaluator
                          </span>
                          <span className="whitespace-nowrap rounded-[5px] border border-[var(--subj-border)] bg-[var(--primary-foreground)] px-1.5 py-0.5 text-[10.5px]">
                            মেয়াদ: ১২ মাস
                          </span>
                        </div>

                        <div className="text-right whitespace-nowrap">
                          <div className="text-[14.5px] font-bold text-[var(--cls-ink)]">
                            ৳ {formatBdt(displayRate)}{" "}
                            <span className="text-[11px] font-normal text-[var(--subj-muted)]">
                              /বছর
                            </span>
                          </div>
                          <small
                            className={`block text-[11px] font-semibold ${
                              isSubscribed
                                ? "text-emerald-700"
                                : isChecked
                                  ? "text-[var(--subj-green)]"
                                  : "text-[var(--subj-muted)]"
                            }`}
                          >
                            {isSubscribed
                              ? "ক্রয়কৃত ✓"
                              : isChecked
                                ? "যুক্ত আছে ✓"
                                : "যোগ করুন ＋"}
                          </small>
                        </div>
                      </label>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </section>

        {/* Right Column: Sticky Summary Panel */}
        <aside className="relative lg:sticky lg:top-20">
          <DecorativeSideShapes side="right" />

          <div className="rounded-[12px] border-[1.5px] border-[var(--subj-purple)] bg-[var(--primary-foreground)] px-5 pt-5 pb-4 shadow-[0_6px_20px_rgba(0,0,0,0.06)]">
            {subTab === "subject-packs" ? (
              <>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[17px] font-bold text-[var(--cls-ink)]">
                    ২. আপনার নির্বাচিত বিষয় ({formatBdt(selectedPacks.length)}
                    টি)
                  </h2>
                  {selectedPacks.length > 0 && (
                    <span className="whitespace-nowrap rounded-full bg-[var(--landing-orange)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--primary-foreground)]">
                      নির্বাচিত
                    </span>
                  )}
                </div>

                {selectedPacks.length === 0 ? (
                  <p className="my-5 rounded-lg border border-dashed border-[var(--subj-border)] bg-[var(--subj-icon-bg)] px-3 py-5 text-center text-[13px] text-[var(--subj-muted)]">
                    বাম পাশ থেকে অন্তত ১টি বিষয়ভিত্তিক প্যাকেজ টিক দিন।
                  </p>
                ) : (
                  <ul className="my-3.5 space-y-1.5 text-[13px]">
                    {selectedPacks.map((pkg) => (
                      <li
                        key={pkg.id}
                        className="flex items-center gap-2 py-0.5"
                      >
                        <span className="text-[var(--subj-muted)]">•</span>
                        <span className="truncate font-medium text-[var(--cls-ink)]">
                          {pkg.title}
                        </span>
                        <i className="flex-1 border-t border-dashed border-[var(--subj-dash)]" />
                        <span className="whitespace-nowrap font-bold text-[var(--cls-ink)]">
                          ৳ {formatBdt(pkg.price)}
                        </span>
                        <button
                          type="button"
                          onClick={() => togglePack(pkg.id)}
                          aria-label="বাদ দিন"
                          className="inline-flex size-6 shrink-0 items-center justify-center rounded-[5px] text-[var(--sqb-red)] hover:bg-[var(--sqb-red-soft)] transition cursor-pointer"
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="flex items-center justify-between border-t border-dashed border-[var(--subj-border)] pt-3 text-[13.5px] font-bold text-[var(--cls-ink)]">
                  <span>
                    সাব-টোটাল ({formatBdt(selectedPacks.length)}টি প্যাকেজ):
                  </span>
                  <span>৳ {formatBdt(packsTotal)} /বছর</span>
                </div>

                <div className="mt-3.5 border-t border-[var(--subj-border)] pt-3.5">
                  <b className="text-[16px] text-[var(--cls-ink)]">
                    সর্বমোট বাৎসরিক মূল্য:
                  </b>
                  <strong className="mt-0.5 block text-[28px] font-bold leading-tight text-[var(--landing-orange)]">
                    ৳ {formatBdt(packsTotal)}{" "}
                    <span className="text-[15px] font-semibold">/বছর</span>
                  </strong>
                </div>

                <ul className="mt-2 mb-5 space-y-1 text-[12.5px] text-[var(--cls-ink)]">
                  <li className="flex items-center gap-2">
                    <span className="font-bold text-[var(--subj-green)]">
                      ✓
                    </span>
                    <span>অধ্যায়ভিত্তিক আনলিমিটেড প্রশ্নপত্র</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="font-bold text-[var(--subj-green)]">
                      ✓
                    </span>
                    <span>OMR Evaluator ও Class Routine</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="font-bold text-[var(--subj-green)]">
                      ✓
                    </span>
                    <span>মেয়াদ: ১২ মাস (১ বছর)</span>
                  </li>
                </ul>

                <button
                  type="button"
                  disabled={selectedPacks.length === 0 || isPurchasing}
                  onClick={() => onCheckoutSubjectPacks(selectedPacks)}
                  className="block w-full rounded-[9px] bg-[var(--landing-orange)] py-2.5 text-center text-[15.5px] font-bold text-[var(--primary-foreground)] transition hover:brightness-105 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  পেমেন্ট ও সাবস্ক্রিপশন শুরু করুন →
                </button>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[17px] font-bold text-[var(--cls-ink)]">
                    আপনার নির্বাচিত তালিকা ({formatBdt(selectedSubjects.length)}
                    টি)
                  </h2>
                  {selectedSubjects.length > 0 && (
                    <span className="whitespace-nowrap rounded-full bg-[var(--landing-orange)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--primary-foreground)]">
                      ৳{formatBdt(customPricing.unitPrice)} / বিষয়
                    </span>
                  )}
                </div>

                {selectedSubjects.length === 0 ? (
                  <p className="my-5 rounded-lg border border-dashed border-[var(--subj-border)] bg-[var(--subj-icon-bg)] px-3 py-5 text-center text-[13px] text-[var(--subj-muted)]">
                    বাম পাশ থেকে যেকোনো শ্রেণির বই বা বিষয় টিক দিন।
                  </p>
                ) : (
                  <ul className="my-3.5 max-h-60 space-y-1.5 overflow-y-auto pr-1 text-[13px]">
                    {selectedSubjects.map((sub) => (
                      <li
                        key={sub._id}
                        className="flex items-center gap-2 py-0.5"
                      >
                        <span className="text-[var(--subj-muted)]">•</span>
                        <span className="truncate text-[var(--cls-ink)]">
                          {getClassBengaliLabel(sub.className)} —{" "}
                          {sub.subjectName}
                        </span>
                        <i className="flex-1 border-t border-dashed border-[var(--subj-dash)]" />
                        <span className="whitespace-nowrap font-bold text-[var(--cls-ink)]">
                          ৳ {formatBdt(customPricing.unitPrice)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onRemoveSelectedSubject(sub._id)}
                          aria-label="বাদ দিন"
                          className="inline-flex size-6 shrink-0 items-center justify-center rounded-[5px] text-[var(--sqb-red)] hover:bg-[var(--sqb-red-soft)] transition cursor-pointer"
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="flex items-center justify-between border-t border-dashed border-[var(--subj-border)] pt-3 text-[13px] font-bold text-[var(--cls-ink)]">
                  <span>প্রতি বিষয়ের রেট ({customPricing.tierLabel}):</span>
                  <span>৳ {formatBdt(customPricing.unitPrice)} /বছর</span>
                </div>

                <div className="my-3 rounded-[8px] border border-l-4 border-[var(--subj-discount-border)] border-l-[var(--landing-orange)] bg-[var(--subj-discount-bg)] px-3 py-2 text-[12px] font-semibold text-[var(--subj-discount-ink)]">
                  {nextTierHint}
                </div>

                <div className="border-t border-[var(--subj-border)] pt-3">
                  <b className="text-[16px] text-[var(--cls-ink)]">
                    সর্বমোট বাৎসরিক মূল্য:
                  </b>
                  <strong className="mt-0.5 block text-[28px] font-bold leading-tight text-[var(--landing-orange)]">
                    ৳ {formatBdt(customPricing.totalPrice)}{" "}
                    <span className="text-[15px] font-semibold">/বছর</span>
                  </strong>
                  {selectedSubjects.length > 0 && (
                    <span className="text-[11.5px] text-[var(--subj-muted)]">
                      ({formatBdt(selectedSubjects.length)}টি বিষয় × ৳
                      {formatBdt(customPricing.unitPrice)})
                    </span>
                  )}
                </div>

                <ul className="mt-2.5 mb-5 space-y-1 text-[12.5px] text-[var(--cls-ink)]">
                  <li className="flex items-center gap-2">
                    <span className="font-bold text-[var(--subj-green)]">
                      ✓
                    </span>
                    <span>অধ্যায়ভিত্তিক আনলিমিটেড প্রশ্নপত্র</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="font-bold text-[var(--subj-green)]">
                      ✓
                    </span>
                    <span>OMR Evaluator ও Class Routine</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="font-bold text-[var(--subj-green)]">
                      ✓
                    </span>
                    <span>মেয়াদ: ১২ মাস (১ বছর)</span>
                  </li>
                </ul>

                <button
                  type="button"
                  disabled={selectedSubjects.length === 0 || isPurchasing}
                  onClick={onCheckoutCustomSubjects}
                  className="block w-full rounded-[9px] bg-[var(--landing-orange)] py-2.5 text-center text-[15.5px] font-bold text-[var(--primary-foreground)] transition hover:brightness-105 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  সাবস্ক্রিপশন শুরু করুন →
                </button>

                <p className="mt-2 text-center text-[11.5px] text-[var(--subj-muted)]">
                  ✓ যেকোনো শ্রেণিতে সুইচ করে আরও বই যোগ করুন
                </p>
              </>
            )}
          </div>
        </aside>
      </div>

      {/* Footer Strip */}
      <div className="mt-8 rounded-xl border border-[var(--subj-divider-soft)] bg-[rgba(255,255,255,0.92)] px-4 py-2.5 text-center text-[12.5px] text-[var(--cls-ink)]">
        <span className="font-bold text-[var(--subj-green)]">✓ </span>
        {subTab === "subject-packs"
          ? "প্রাইভেট টিউটর ও বিষয়ভিত্তিক শিক্ষকদের জন্য স্পেশাল প্যাকেজ সুবিধা • নিরাপদ পেমেন্ট: সোনালী পেমেন্ট গেটওয়ে ও নগদ সমর্থিত"
          : "১–২টি বিষয় ৳২৪৯, ৩–৪টি ৳১৯৯, ৫–৯টি ৳১৪৯ এবং ১০+ বিষয়ে মাত্র ৳৯৯/বিষয় • সোনালী পেমেন্ট গেটওয়ে ও নগদ সমর্থিত"}
      </div>
    </div>
  );
}
