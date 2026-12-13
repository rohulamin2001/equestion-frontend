const FOOTER_TEXT_COLUMNS = [
  {
    title: "সুবিধাসমূহ",
    items: [
      "বোর্ড-স্ট্যান্ডার্ড প্রশ্ন",
      "উত্তরপত্র জেনারেটর",
      "চিত্রসহ প্রশ্নব্যাংক",
      "NCTB সিলেবাস ২০২৪-২০২৫",
    ],
  },
  {
    title: "সিলেবাস ও বোর্ড",
    items: [
      "বিজ্ঞান বিভাগ",
      "ব্যবসায় শিক্ষা",
      "মানবিক বিভাগ",
      "বোর্ড প্রশ্ন সংকলন",
    ],
  },
  {
    title: "প্যাকেজ ও প্রাইসিং",
    items: [
      "স্কুল ও কলেজ প্যাকেজ",
      "কোচিং সেন্টার প্যাকেজ",
      "ব্যক্তিগত শিক্ষক প্যাকেজ",
      "পেমেন্ট পদ্ধতি",
    ],
  },
  {
    title: "যোগাযোগ ও সহায়তা",
    items: [
      "সাহায্য কেন্দ্র / FAQ",
      "WhatsApp: ০১৯৮৬৮৭৬৬০০",
      "ইমেইল: support@smartproshnobank.com",
      "ঠিকানা: ঢাকা, বাংলাদেশ",
    ],
  },
];

export default function LandingFooter() {
  const socialBadgeClass =
    "inline-flex h-[30px] w-[30px] items-center justify-center rounded-full border border-[var(--fmain-social-border)] bg-[var(--fmain-surface)] [box-shadow:0_1px_3px_var(--fmain-social-shadow)]";

  return (
    <footer className="fmain-font-scope border-t border-[var(--fmain-footer-border)] bg-[var(--fmain-footer-bg)]">
      <div className="mx-auto max-w-[1288px] px-4 py-7 sm:px-6 sm:py-9 lg:px-[100px] lg:pt-10 lg:pb-[26px]">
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
                  <span className="text-[var(--fmain-orange)]">স্মার্ট</span>{" "}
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

            <div className="mt-[14px] flex items-center gap-2">
              <span className={socialBadgeClass} aria-label="Facebook">
                <svg
                  className="h-[15px] w-[15px]"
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
                    className="fill-[var(--fmain-surface)]"
                    d="M13.3 19v-6.2h2.1l.4-2.4h-2.5V9c0-.7.3-1.2 1.3-1.2h1.3V5.7c-.2 0-1-.1-1.9-.1-1.9 0-3.1 1.1-3.1 3.2v1.6H8.8v2.4h2.1V19z"
                  />
                </svg>
              </span>

              <span className={socialBadgeClass} aria-label="YouTube">
                <svg
                  className="h-[15px] w-[15px]"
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
                    className="fill-[var(--fmain-surface)]"
                    d="M10 9l5 3-5 3z"
                  />
                </svg>
              </span>

              <span className={socialBadgeClass} aria-label="WhatsApp">
                <svg
                  className="h-[15px] w-[15px]"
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
              </span>
            </div>
          </div>

          {/* 4 text columns */}
          {FOOTER_TEXT_COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="mb-[14px] text-[16.5px] font-bold leading-[1.35] text-[var(--fmain-purple-heading)]">
                {col.title}
              </h3>
              <ul className="m-0 flex list-none flex-col gap-[9px] p-0">
                {col.items.map((item) => (
                  <li
                    key={item}
                    className="text-[13.5px] leading-[1.35] text-[var(--fmain-footer-link)]"
                  >
                    {item}
                  </li>
                ))}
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
            <span>শর্তাবলী</span>
            <span
              className="mx-[9px] inline-block h-[13px] w-px bg-[var(--fmain-sep)] align-middle"
              aria-hidden="true"
            />
            <span>গোপনীয়তা নীতি</span>
            <span
              className="mx-[9px] inline-block h-[13px] w-px bg-[var(--fmain-sep)] align-middle"
              aria-hidden="true"
            />
            <span>রিফান্ড পলিসি</span>
            <span
              className="mx-[9px] inline-block h-[13px] w-px bg-[var(--fmain-sep)] align-middle"
              aria-hidden="true"
            />
            <span>Trade License No: ২৩৭৪</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
