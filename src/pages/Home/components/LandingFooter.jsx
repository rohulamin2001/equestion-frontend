import { useEffect } from "react";
import { Link } from "react-router-dom";

const FOOTER_TEXT_COLUMNS = [
  {
    title: "প্রতিষ্ঠান",
    items: [
      { label: "আমাদের সম্পর্কে", to: "/about" },
      { label: "মিডিয়া ও প্রেস", to: "/media-press" },
      { label: "ক্যারিয়ার", to: "/career" },
      { label: "পার্টনারশিপ", to: "/partnership" },
    ],
  },
  {
    title: "গুরুত্বপূর্ণ লিংক",
    items: [
      { label: "প্রাইজিং প্যাকেজ", to: "/pricing" },
      { label: "NCTB পাঠ্যবই", to: "/books" },
      { label: "যোগাযোগ", to: "/contact" },
      { label: "ব্যবহার নীতিমালা", to: "/usage-policy" },
    ],
  },
  {
    title: "প্যাকেজ ও প্রাইসিং",
    items: [
      { label: "একাডেমিক প্যাকেজ", to: "/pricing?tab=academic" },
      { label: "শ্রেণিভিত্তিক প্যাকেজ", to: "/pricing?tab=class" },
      { label: "বিষয়ভিত্তিক প্যাকেজ", to: "/pricing?tab=subject" },
      { label: "পেমেন্ট পদ্ধতি", to: "/payment-methods" },
    ],
  },
  {
    title: "যোগাযোগ ও সহায়তা",
    items: [
      "Help: 09658737034",
      "WhatsApp: ০১৯৮৬৮৭৬৬০০",
      "support@smartproshnobank.com",
      "ঠিকানা: সিডষ্টোর বাজার (ইন্ডাস্ট্রিয়াল এরিয়া), হবিরবাড়ি,  ভালুকা-২২৪০, ময়মনসিংহ",
    ],
  },
];

export default function LandingFooter() {
  useEffect(() => {
    const existing = document.querySelector('script[data-dmca-helper="true"]');
    if (existing) existing.remove();

    const script = document.createElement("script");
    script.src = "https://images.dmca.com/Badges/DMCABadgeHelper.min.js";
    script.async = true;
    script.dataset.dmcaHelper = "true";
    document.body.appendChild(script);

    return () => {
      script.remove();
    };
  }, []);

  const socialBadgeClass =
    "inline-flex h-[40px] w-[40px] items-center justify-center rounded-full border border-[var(--fmain-social-border)] bg-[var(--primary-foreground)] [box-shadow:var(--fmain-social-shadow)] transition-transform hover:scale-105";

  return (
    <footer className="fmain-font-scope border-t border-[var(--fmain-footer-border)] bg-[var(--fmain-footer-bg)]">
      <div className="mx-auto max-w-[1288px] px-4 py-7 sm:px-6 sm:py-9  lg:pt-10 lg:pb-[26px]">
        <div className="grid grid-cols-2 gap-x-4 gap-y-[22px] sm:gap-x-6 sm:gap-y-7 lg:grid-cols-[1.45fr_repeat(4,1fr)] lg:gap-6">
          {/* Left brand column */}
          <div className="col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2">
              <img
                src="/logo.svg"
                alt="স্মার্ট প্রশ্নব্যাংক"
                className="h-[53px] w-[57px] flex-none object-contain"
              />
              <div>
                <div className="text-[28px] font-bold leading-[1.2] tracking-[-0.5px]">
                  <span className="text-[var(--landing-orange)]">স্মার্ট</span>{" "}
                  <span className="text-[var(--fmain-purple-deep)]">
                    প্রশ্নব্যাংক
                  </span>
                </div>
                <div className="mt-[2px] text-[12.5px] tracking-[0.15px] text-[var(--fmain-domain-text)]">
                  smartproshnobank.com
                </div>
              </div>
            </div>

            <div className="mt-[14px] text-[12.5px] text-[var(--fmain-tagline-text)]">
              স্মার্ট প্রস্তুতি, নিশ্চিত সফলতা
            </div>

            <div className="mt-[14px] flex items-center gap-2.5">
              <a
                href="http://facebook.com/smartproshnobank"
                target="_blank"
                rel="noopener noreferrer"
                className={socialBadgeClass}
                aria-label="Facebook"
              >
                <svg
                  className="h-[21px] w-[21px]"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <circle
                    className="fill-[var(--fmain-fb-blue)]"
                    cx="12"
                    cy="12"
                    r="11"
                  />
                  <path
                    className="fill-[var(--primary-foreground)]"
                    d="M13.3 19v-6.2h2.1l.4-2.4h-2.5V9c0-.7.3-1.2 1.3-1.2h1.3V5.7c-.2 0-1-.1-1.9-.1-1.9 0-3.1 1.1-3.1 3.2v1.6H8.8v2.4h2.1V19z"
                  />
                </svg>
              </a>

              <a
                href="https://youtube.com/@smartproshnobank"
                target="_blank"
                rel="noopener noreferrer"
                className={socialBadgeClass}
                aria-label="YouTube"
              >
                <svg
                  className="h-[21px] w-[21px]"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <rect
                    className="fill-[var(--fmain-yt-red)]"
                    x="1"
                    y="5"
                    width="22"
                    height="14"
                    rx="4.5"
                  />
                  <path
                    className="fill-[var(--primary-foreground)]"
                    d="M10 9l5 3-5 3z"
                  />
                </svg>
              </a>

              <a
                href="https://wa.me/8801986876600"
                target="_blank"
                rel="noopener noreferrer"
                className={socialBadgeClass}
                aria-label="WhatsApp"
              >
                <svg
                  className="h-[21px] w-[21px]"
                  viewBox="0 0 32 32"
                  aria-hidden="true"
                >
                  <path
                    className="stroke-[var(--fmain-wa-footer-green)]"
                    d="M16 5.5a10.3 10.3 0 0 0-8.9 15.5L5.6 26.4l5.5-1.4A10.3 10.3 0 1 0 16 5.5z"
                    fill="none"
                    strokeWidth="2.2"
                  />
                  <path
                    className="fill-[var(--fmain-wa-footer-green)]"
                    d="M12.4 11c.3-.6.8-.5 1.1.2l.8 1.7c.1.3 0 .6-.3 1l-.6.7c.9 1.7 2.1 2.8 3.8 3.5l.8-.9c.3-.3.6-.3.9-.2l1.7.9c.5.2.6.6.2 1-.7 1.2-1.9 1.6-3.1 1.2-3.3-1-5.5-3.3-6.4-6.2-.2-1 .1-2 .7-2.9z"
                  />
                </svg>
              </a>
            </div>

            <div className="mt-3.5">
              <a
                href="//www.dmca.com/Protection/Status.aspx?ID=37a612a5-c6cc-461b-a6f3-ae4c8c1fad19"
                title="DMCA.com Protection Status"
                target="_blank"
                rel="noopener noreferrer"
                className="dmca-badge inline-block transition-opacity hover:opacity-90"
              >
                <img
                  src="https://images.dmca.com/Badges/dmca-badge-w200-5x1-06.png?ID=37a612a5-c6cc-461b-a6f3-ae4c8c1fad19"
                  alt="DMCA.com Protection Status"
                  className="block h-auto max-w-full"
                />
              </a>
            </div>
          </div>

          {/* 4 text columns */}
          {FOOTER_TEXT_COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="mb-[14px] text-[16.5px] font-bold leading-[1.35] text-[var(--fmain-purple-heading)]">
                {col.title}
              </h3>
              <ul className="m-0 flex list-none flex-col gap-[9px] p-0">
                {col.items.map((item) => {
                  const label = typeof item === "string" ? item : item.label;
                  const to = typeof item === "string" ? null : item.to;
                  return (
                    <li
                      key={label}
                      className="text-[13.5px] leading-[1.35] text-[var(--fmain-footer-link)]"
                    >
                      {to ? (
                        <Link
                          to={to}
                          onClick={() =>
                            window.scrollTo({ top: 0, behavior: "smooth" })
                          }
                          className="transition-colors hover:text-[var(--fmain-purple-heading)] hover:underline underline-offset-2"
                        >
                          {label}
                        </Link>
                      ) : (
                        label
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        <div
          className="mt-[34px] h-px bg-[var(--fmain-divider)]"
          aria-hidden="true"
        />

        <div className="mt-[18px] flex flex-col items-start justify-between gap-3 text-[12.5px] leading-[1.35] text-[var(--fmain-bottom-text)] sm:flex-row sm:flex-wrap sm:items-center">
          <div>
            © ২০২৪-২০২৬ স্মার্ট প্রশ্নব্যাংক (smartproshnobank.com)। সর্বস্বত্ব
            সংরক্ষিত।
          </div>

          <div className="flex flex-wrap items-center justify-start gap-y-1.5 sm:justify-end">
            <Link
              to="/termsandcondition"
              className="transition-colors hover:text-[var(--fmain-purple-heading)] hover:underline underline-offset-2"
            >
              শর্তাবলী
            </Link>
            <span
              className="mx-[9px] inline-block h-[13px] w-px bg-[var(--fmain-sep)] align-middle"
              aria-hidden="true"
            />
            <Link
              to="/privacypolicy"
              className="transition-colors hover:text-[var(--fmain-purple-heading)] hover:underline underline-offset-2"
            >
              গোপনীয়তা নীতি
            </Link>
            <span
              className="mx-[9px] inline-block h-[13px] w-px bg-[var(--fmain-sep)] align-middle"
              aria-hidden="true"
            />
            <span>রিফান্ড পলিসি</span>
            <span
              className="mx-[9px] inline-block h-[13px] w-px bg-[var(--fmain-sep)] align-middle"
              aria-hidden="true"
            />
            <span>ট্রেড লাইসেন্স: ২৩৭৪</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
