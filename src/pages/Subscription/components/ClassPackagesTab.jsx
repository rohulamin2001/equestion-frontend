import { Check } from "lucide-react";
import { useState } from "react";
import { CLASS_LEVEL_FILTERS } from "../constants/pricingConstants";
import { formatBdt, hasDiscount } from "../utils/formatPackagePrice";

export default function ClassPackagesTab({
  packages = [],
  loading = false,
  activeSubs = [],
  isPurchasing = false,
  onSelectPackage,
}) {
  const [selectedLevel, setSelectedLevel] = useState("all");

  const filteredPackages =
    selectedLevel === "all"
      ? packages
      : packages.filter((pkg) => pkg.level === selectedLevel);

  return (
    <div className="relative z-0 mx-auto max-w-[1260px] px-4 sm:px-6 pb-8">
      {/* Level Filter Bar */}
      <div className="mx-auto mb-6 sm:mb-8 flex max-w-[980px] flex-col items-stretch sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2 sm:gap-2.5 rounded-[12px] border border-[var(--cls-border)] bg-[var(--cls-filter-bg)] px-3 py-2.5 sm:px-4 sm:py-3 text-left shadow-xs">
        <span className="text-[12.5px] sm:text-[13.5px] font-semibold text-[var(--cls-ink)] shrink-0">
          স্তর নির্বাচন করুন:
        </span>
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {CLASS_LEVEL_FILTERS.map((lvl) => {
            const isActive = selectedLevel === lvl.id;
            const label =
              lvl.id === "all"
                ? `${lvl.label} (${formatBdt(packages.length)})`
                : lvl.label;
            return (
              <button
                key={lvl.id}
                type="button"
                onClick={() => setSelectedLevel(lvl.id)}
                className={`inline-flex items-center justify-center whitespace-nowrap min-h-[30px] sm:h-[34px] rounded-full border px-2.5 py-1 sm:px-3.5 sm:py-0 text-[11.5px] sm:text-[13px] font-medium leading-none transition cursor-pointer ${
                  isActive
                    ? "border-[var(--cls-purple)] bg-[var(--cls-purple)] text-[var(--primary-foreground)] shadow-xs"
                    : "border-[var(--cls-border)] bg-[var(--primary-foreground)] text-[var(--cls-ink)] hover:border-[var(--cls-purple)]"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Decorative Corner Shapes (desktop only) */}
      <div className="relative">
        <i
          aria-hidden="true"
          className="pointer-events-none hidden xl:block absolute -left-6 -top-3 -z-10 size-[70px] rotate-45 rounded-[22px] bg-[var(--cls-shape-lav)]"
        />
        <i
          aria-hidden="true"
          className="pointer-events-none hidden xl:block absolute -right-10 -top-4 -z-10 h-[130px] w-[119px] rounded-[22px] bg-[var(--cls-purple)]"
        />
        <i
          aria-hidden="true"
          className="pointer-events-none hidden xl:block absolute -right-12 top-12 -z-10 h-[68px] w-[80px] rounded-[22px] bg-[var(--landing-orange)]"
        />
        <i
          aria-hidden="true"
          className="pointer-events-none hidden xl:block absolute -right-11 top-14 -z-20 size-[108px] rotate-45 rounded-[22px] bg-[var(--cls-yellow)]"
        />
        <i
          aria-hidden="true"
          className="pointer-events-none hidden xl:block absolute -left-9 bottom-12 -z-10 size-[120px] rotate-45 rounded-[22px] bg-[var(--cls-purple)]"
        />
        <i
          aria-hidden="true"
          className="pointer-events-none hidden xl:block absolute -left-7 -bottom-3 -z-10 h-[120px] w-[130px] rounded-[22px]"
          style={{
            background:
              "linear-gradient(160deg, var(--landing-orange) 40%, var(--cls-yellow) 40%)",
          }}
        />

        {loading ? (
          <div
            role="status"
            aria-live="polite"
            aria-label="শ্রেণি প্যাকেজ লোড হচ্ছে"
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 text-left"
          >
            <span className="sr-only">শ্রেণিভিত্তিক প্যাকেজ লোড হচ্ছে...</span>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => {
              const isHighlighted = n === 4;
              return (
                <div
                  key={n}
                  className={`relative flex min-h-[235px] animate-pulse flex-col rounded-[14px] px-4 pt-4 pb-3.5 ${
                    isHighlighted
                      ? "border-2 border-[var(--cls-shape-lav)] bg-[var(--cls-hot-bg)] shadow-[0_5px_16px_var(--cls-hot-shadow)]"
                      : "border border-[var(--cls-border)] bg-[var(--primary-foreground)] shadow-[0_2px_8px_rgba(0,0,0,0.05)]"
                  }`}
                >
                  {isHighlighted && (
                    <div className="absolute -top-3 left-1/2 h-5 w-24 -translate-x-1/2 rounded-full bg-orange-200/80" />
                  )}

                  <div className="h-5 w-3/4 rounded-md bg-purple-200/55" />
                  <div className="mt-2 h-3 w-1/2 rounded-md bg-slate-200/85" />

                  <div className="mt-4 flex items-baseline gap-2">
                    <div className="h-7 w-24 rounded-md bg-purple-200/65" />
                    <div className="h-3.5 w-10 rounded-md bg-slate-200/75" />
                  </div>

                  <div className="mt-4 mb-5 space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="size-1.5 shrink-0 rounded-full bg-purple-200/75" />
                      <div className="h-3 w-5/6 rounded-md bg-slate-200/85" />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="size-1.5 shrink-0 rounded-full bg-purple-200/75" />
                      <div className="h-3 w-2/3 rounded-md bg-slate-200/85" />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="size-1.5 shrink-0 rounded-full bg-purple-200/75" />
                      <div className="h-3 w-3/4 rounded-md bg-slate-200/85" />
                    </div>
                  </div>

                  <div
                    className={`mt-auto h-8 w-full rounded-[8px] ${
                      isHighlighted
                        ? "bg-orange-200/70"
                        : "border border-purple-200/70 bg-purple-100/80"
                    }`}
                  />
                </div>
              );
            })}
          </div>
        ) : filteredPackages.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--cls-border)] bg-[var(--primary-foreground)] px-6 py-14 text-center">
            <p className="text-base font-bold text-[var(--cls-purple)]">
              এই স্তরে কোনো প্যাকেজ পাওয়া যায়নি
            </p>
            <p className="mt-1 text-sm text-[var(--cls-muted)]">
              অন্য স্তর বা ভার্সন নির্বাচন করে দেখুন।
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 text-left">
            {filteredPackages.map((pkg) => {
              const isPopular = Boolean(pkg.isPopular);
              const isFree = pkg.price === 0;
              const showDiscount = hasDiscount(pkg);
              const isSubscribed = activeSubs.some(
                (s) => s.packageId === pkg.id && s.version === pkg.version,
              );

              return (
                <article
                  key={`${pkg.id}-${pkg.version}`}
                  className={`relative flex min-h-[235px] flex-col rounded-[14px] px-4 pt-4 pb-3.5 transition-all duration-200 ${
                    isPopular
                      ? "border-2 border-[var(--cls-purple)] bg-[var(--cls-hot-bg)] shadow-[0_5px_16px_var(--cls-hot-shadow)]"
                      : "border border-[var(--cls-border)] bg-[var(--primary-foreground)] shadow-[0_2px_8px_rgba(0,0,0,0.05)] hover:border-[var(--cls-purple)]"
                  }`}
                >
                  {isPopular && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[var(--landing-orange)] px-3 py-0.5 text-[11px] font-bold text-[var(--primary-foreground)]">
                      ★ সবচেয়ে জনপ্রিয়
                    </span>
                  )}

                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-[17px] font-bold leading-snug text-[var(--cls-card-title)]">
                      {pkg.title}
                    </h3>
                    {isSubscribed && (
                      <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                        <Check className="size-3" />
                        সক্রিয়
                      </span>
                    )}
                  </div>

                  {pkg.subtitle && (
                    <p className="mt-0.5 text-[12px] leading-snug text-[var(--cls-muted)]">
                      {pkg.subtitle}
                    </p>
                  )}

                  <div className="mt-2.5 flex flex-wrap items-baseline gap-1.5">
                    <span className="text-[22px] font-bold leading-tight text-[var(--cls-purple)]">
                      ৳ {formatBdt(pkg.price)}
                    </span>
                    {showDiscount && pkg.originalPrice > pkg.price && (
                      <span className="text-xs text-[var(--cls-muted)] line-through">
                        ৳ {formatBdt(pkg.originalPrice)}
                      </span>
                    )}
                    {!isFree && (
                      <small className="text-[12.5px] font-normal text-[var(--cls-muted)]">
                        /{pkg.period || "বছর"}
                      </small>
                    )}
                  </div>

                  {pkg.features?.length > 0 && (
                    <ul className="mt-2.5 mb-4 space-y-1 text-[12.5px] leading-snug text-[var(--cls-ink)]">
                      {pkg.features.map((feat, fIdx) => (
                        <li key={fIdx} className="flex items-start gap-1.5">
                          <span className="font-bold text-[var(--cls-purple)]">
                            •
                          </span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <button
                    type="button"
                    disabled={isPurchasing || isSubscribed}
                    onClick={() => onSelectPackage(pkg)}
                    className={`mt-auto w-full rounded-[8px] py-1.5 text-center text-[13px] font-bold transition cursor-pointer disabled:opacity-65 disabled:cursor-default ${
                      isSubscribed
                        ? "border border-emerald-300 bg-emerald-50 text-emerald-700"
                        : isPopular
                          ? "bg-[var(--landing-orange)] text-[var(--primary-foreground)] hover:brightness-105"
                          : "border-[1.5px] border-[var(--cls-purple)] bg-[var(--primary-foreground)] text-[var(--cls-purple)] hover:bg-[var(--cls-hot-bg)]"
                    }`}
                  >
                    {isSubscribed
                      ? "সক্রিয় রয়েছে ✓"
                      : isFree
                        ? "বিনামূল্যে অ্যাক্টিভেট করুন"
                        : isPopular
                          ? "এখনই শুরু করুন →"
                          : "প্যাকেজ নিন"}
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer Note */}
      <footer className="mt-8 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-[13px] text-[var(--cls-muted)]">
        <span>
          ✓ ৩য় থেকে দ্বাদশ শ্রেণি পর্যন্ত যেকোনো একক শ্রেণির প্যাকেজ নেওয়া
          যাবে
        </span>
        <span aria-hidden="true">•</span>
        <span>নিরাপদ পেমেন্ট: সোনালী পেমেন্ট গেটওয়ে ও নগদ সমর্থিত</span>
        <span aria-hidden="true">•</span>
        <span>মেয়াদ: ১২ মাস</span>
      </footer>
    </div>
  );
}
