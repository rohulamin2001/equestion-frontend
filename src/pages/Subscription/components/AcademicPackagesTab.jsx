import { Check } from "lucide-react";
import { formatBdt, hasDiscount } from "../utils/formatPackagePrice";

function DecorativeCornerShapes({ idx }) {
  if (idx === 0) {
    return (
      <i
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute -left-7 -top-6 -z-10 size-20 rotate-45 rounded-[14px] bg-[var(--prc-lavender)]"
      />
    );
  }
  if (idx === 3) {
    return (
      <>
        <i
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute -right-12 -top-10 -z-10 h-48 w-52 rounded-[36px] bg-[var(--prc-purple)]"
        />
        <i
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute -right-16 top-20 -z-10 size-36 rotate-45 rounded-[26px] bg-[var(--prc-yellow)]"
        />
        <i
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute -right-12 -top-10 -z-10 h-48 w-52 rounded-[36px] bg-[var(--landing-orange)]"
          style={{
            clipPath: "polygon(62% 46%, 100% 98%, 62% 100%, 24% 98%)",
          }}
        />
      </>
    );
  }
  if (idx === 4) {
    return (
      <>
        <i
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute -left-16 bottom-16 -z-10 size-28 rotate-45 rounded-[24px] bg-[var(--prc-purple)]"
        />
        <i
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute -left-9 -bottom-9 -z-10 h-44 w-48 rounded-[30px] bg-[var(--prc-yellow)]"
        />
        <i
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute -left-9 -bottom-9 -z-10 h-44 w-48 rounded-[30px] bg-[var(--landing-orange)]"
          style={{
            clipPath: "polygon(10% 0%, 54% 4%, 10% 48%, 0% 4%)",
          }}
        />
      </>
    );
  }
  return null;
}

export default function AcademicPackagesTab({
  packages = [],
  loading = false,
  activeSubs = [],
  isPurchasing = false,
  onSelectPackage,
}) {
  if (loading) {
    const featureWidths = ["w-5/6", "w-3/4", "w-4/5", "w-2/3"];
    return (
      <div
        role="status"
        aria-live="polite"
        aria-label="প্যাকেজ লোড হচ্ছে"
        className="relative z-0 mx-auto max-w-[1220px] px-4 sm:px-6 pb-8"
      >
        <span className="sr-only">প্যাকেজগুলো লোড হচ্ছে...</span>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-12 lg:gap-6 text-left">
          {[1, 2, 3, 4, 5, 6, 7].map((n) => {
            const isHighlighted = n === 2;
            const isWide = n > 4;
            return (
              <div
                key={n}
                className={`relative flex min-h-[285px] animate-pulse flex-col rounded-[18px] px-5 py-6 ${
                  isWide ? "lg:col-span-4" : "lg:col-span-3"
                } ${
                  isHighlighted
                    ? "border-2 border-[var(--prc-lavender)] bg-[var(--qbe-purple-sel-bg)] shadow-[0_10px_28px_var(--prc-card-shadow)]"
                    : "border border-[var(--fmain-social-border)] bg-[var(--primary-foreground)] shadow-[0_4px_14px_var(--prc-card-shadow)]"
                }`}
              >
                {isHighlighted && (
                  <div className="absolute left-1/2 -top-3.5 h-6 w-28 -translate-x-1/2 rounded-full bg-orange-200/80" />
                )}

                <div className="h-6 w-2/3 rounded-lg bg-purple-200/55" />
                <div className="mt-2.5 h-3.5 w-4/5 rounded-md bg-slate-200/85" />

                <div className="mt-5 flex items-baseline gap-2">
                  <div className="h-8 w-28 rounded-lg bg-purple-200/65" />
                  <div className="h-4 w-12 rounded-md bg-slate-200/75" />
                </div>

                <div className="mt-5 mb-6 space-y-2.5">
                  {featureWidths.map((widthClass, idx) => (
                    <div key={idx} className="flex items-center gap-2.5">
                      <span className="size-2 shrink-0 rounded-full bg-purple-200/75" />
                      <div
                        className={`h-3 rounded-md bg-slate-200/85 ${widthClass}`}
                      />
                    </div>
                  ))}
                </div>

                <div
                  className={`mt-auto h-10 w-full rounded-[10px] ${
                    isHighlighted
                      ? "bg-orange-200/70"
                      : "border border-purple-200/70 bg-purple-100/80"
                  }`}
                />
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (packages.length === 0) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-dashed border-[var(--fmain-social-border)] bg-[var(--primary-foreground)] px-6 py-14 text-center">
        <p className="text-base font-bold text-[var(--prc-purple)]">
          এই ভার্সনে কোনো একাডেমিক প্যাকেজ পাওয়া যায়নি
        </p>
        <p className="mt-1 text-sm text-[var(--prc-muted)]">
          অন্য ভার্সন নির্বাচন করে দেখুন।
        </p>
      </div>
    );
  }

  return (
    <div className="relative z-0 mx-auto max-w-[1220px] px-4 sm:px-6 pb-8">
      <div className="relative grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-12 lg:gap-6 text-left">
        {packages.map((pkg, idx) => {
          const isPopular = Boolean(pkg.isPopular);
          const isWide = Boolean(pkg.isWide) || idx >= 4;
          const isFree = pkg.price === 0;
          const showDiscount = hasDiscount(pkg);
          const isSubscribed = activeSubs.some(
            (s) => s.packageId === pkg.id && s.version === pkg.version,
          );

          return (
            <article
              key={`${pkg.id}-${pkg.version}`}
              className={`relative flex min-h-[285px] flex-col rounded-[18px] px-5 py-6 transition-all duration-200 ${
                isWide ? "lg:col-span-4" : "lg:col-span-3"
              } ${
                isPopular
                  ? "border-[2.5px] border-[var(--prc-purple)] bg-[var(--qbe-purple-sel-bg)] shadow-[0_10px_28px_var(--prc-card-shadow)]"
                  : "border border-[var(--fmain-social-border)] bg-[var(--primary-foreground)] shadow-[0_4px_14px_var(--prc-card-shadow)] hover:border-[var(--prc-lavender)]"
              }`}
            >
              <DecorativeCornerShapes idx={idx} />

              {isPopular && (
                <span className="absolute left-1/2 -top-3.5 -translate-x-1/2 whitespace-nowrap rounded-full bg-[var(--landing-orange)] px-4 py-1 text-xs font-bold text-[var(--primary-foreground)] shadow-sm">
                  ★ সবচেয়ে জনপ্রিয়
                </span>
              )}

              <div className="flex items-start justify-between gap-2">
                <h2 className="text-[21px] font-bold leading-snug text-[var(--prc-purple)]">
                  {pkg.title}
                </h2>
                {isSubscribed && (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                    <Check className="size-3" />
                    সক্রিয়
                  </span>
                )}
              </div>

              {pkg.subtitle && (
                <p className="mt-1 text-[13.5px] leading-snug text-[var(--prc-muted)]">
                  {pkg.subtitle}
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-baseline gap-1.5">
                <span className="text-[28px] font-bold leading-tight text-[var(--prc-purple)]">
                  ৳ {formatBdt(pkg.price)}
                </span>
                {showDiscount && pkg.originalPrice > pkg.price && (
                  <span className="text-sm text-[var(--prc-price-small)] line-through">
                    ৳ {formatBdt(pkg.originalPrice)}
                  </span>
                )}
                {!isFree && (
                  <small className="text-[14.5px] font-normal text-[var(--prc-price-small)]">
                    /{pkg.period || "বছর"}
                  </small>
                )}
              </div>

              {pkg.features?.length > 0 && (
                <ul className="mt-3 mb-5 space-y-1.5 text-[13.5px] leading-snug text-[var(--prc-text)]">
                  {pkg.features.map((feat, fIdx) => (
                    <li key={fIdx} className="relative pl-4">
                      <span
                        aria-hidden="true"
                        className="absolute left-0.5 top-[7px] size-1.5 rounded-full bg-[var(--prc-purple)]"
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              )}

              <button
                type="button"
                disabled={isPurchasing || isSubscribed}
                onClick={() => onSelectPackage(pkg)}
                className={`mt-auto block w-full rounded-[10px] py-2.5 text-center text-[15px] font-bold transition cursor-pointer disabled:opacity-65 disabled:cursor-default ${
                  isSubscribed
                    ? "border border-emerald-300 bg-emerald-50 text-emerald-700"
                    : isPopular
                      ? "bg-[var(--landing-orange)] text-[var(--primary-foreground)] hover:brightness-105 shadow-sm"
                      : "border-[1.5px] border-[var(--prc-purple)] bg-transparent text-[var(--prc-purple)] hover:bg-[var(--prc-btn-hover)]"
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

      {/* Footer Note */}
      <p className="mt-8 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-center text-[13.5px] text-[var(--prc-muted)]">
        <span>✓ সকল প্যাকেজ ১ বছরের বাৎসরিক সাবস্ক্রিপশন</span>
        <span aria-hidden="true">•</span>
        <span>নিরাপদ পেমেন্ট: সোনালী পেমেন্ট গেটওয়ে ও নগদ সমর্থিত</span>
        <span aria-hidden="true">•</span>
        <span>কোন গোপন চার্জ নেই</span>
      </p>
    </div>
  );
}
