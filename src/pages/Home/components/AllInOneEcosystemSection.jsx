const CHIP_ICONS = {
  clock: (
    <svg
      className="h-3 w-3 flex-none stroke-[var(--eco-orange)]"
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth="2.2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  ),
  plus: (
    <svg
      className="h-3 w-3 flex-none stroke-[var(--eco-orange)]"
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth="2.6"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  ),
  rank: (
    <svg
      className="h-3 w-3 flex-none stroke-[var(--eco-orange)]"
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth="2.8"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M6 20v-6M12 20V6M18 20v-9" />
    </svg>
  ),
  loop: (
    <svg
      className="h-3 w-3 flex-none stroke-[var(--eco-orange)]"
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 12a8 8 0 0 1 14-5l2 2M20 12a8 8 0 0 1-14 5l-2-2M20 4v5h-5M4 20v-5h5" />
    </svg>
  ),
  help: (
    <svg
      className="h-3 w-3 flex-none stroke-[var(--eco-orange)]"
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth="2.4"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01" />
    </svg>
  ),
  print: (
    <svg
      className="h-3 w-3 flex-none stroke-[var(--eco-orange)]"
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7 9V3h10v6M7 17H4v-6h16v6h-3M7 14h10v7H7z" />
    </svg>
  ),
};

const CARD_ICONS = {
  paper: (
    <svg
      className="h-16 w-16"
      viewBox="0 0 80 80"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect
        x="12"
        y="8"
        width="44"
        height="60"
        rx="5"
        className="fill-[var(--primary-foreground)] stroke-[var(--eco-purple)]"
        strokeWidth="3"
      />
      <path
        d="M20 20l2 2 4-4M20 34l2 2 4-4"
        className="stroke-[var(--eco-orange)]"
        strokeWidth="2.6"
      />
      <path
        d="M31 20h17M31 34h17M20 48h10M34 48h14"
        className="stroke-[var(--eco-purple)]"
        strokeWidth="3"
      />
      <circle
        cx="55"
        cy="56"
        r="13"
        className="fill-[var(--eco-purple)]"
      />
      <circle
        cx="55"
        cy="56"
        r="5"
        className="fill-[var(--primary-foreground)]"
      />
      <path
        d="M55 39v5M55 68v5M38 56h5M67 56h5M43 44l3.5 3.5M63.5 64.5L67 68M67 44l-3.5 3.5M46.5 64.5L43 68"
        className="stroke-[var(--eco-purple)]"
        strokeWidth="3.5"
      />
    </svg>
  ),
  omr: (
    <svg
      className="h-16 w-16 stroke-[var(--eco-purple)]"
      viewBox="0 0 80 80"
      fill="none"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M10 26V14a4 4 0 0 1 4-4h12M54 10h12a4 4 0 0 1 4 4v12M70 54v12a4 4 0 0 1-4 4H54M26 70H14a4 4 0 0 1-4-4V54" />
      <rect
        x="22"
        y="18"
        width="36"
        height="44"
        rx="4"
        className="fill-[var(--primary-foreground)]"
      />
      <rect
        x="29"
        y="23"
        width="22"
        height="9"
        rx="2"
        className="fill-[var(--eco-svg-lav)]"
        strokeWidth="2"
      />
      <text
        x="40"
        y="30.5"
        fontSize="7"
        fontWeight="700"
        textAnchor="middle"
        className="fill-[var(--eco-purple)] stroke-none"
      >
        OMR
      </text>
      <circle cx="31" cy="40" r="3" />
      <circle
        cx="40"
        cy="40"
        r="3"
        className="fill-[var(--eco-purple)]"
      />
      <circle cx="49" cy="40" r="3" />
      <circle
        cx="31"
        cy="49"
        r="3"
        className="fill-[var(--eco-purple)]"
      />
      <circle cx="40" cy="49" r="3" />
      <circle cx="49" cy="49" r="3" />
      <circle cx="31" cy="57" r="2" strokeWidth="2" />
      <circle
        cx="49"
        cy="57"
        r="2"
        className="fill-[var(--eco-purple)]"
      />
      <path d="M6 40h68" strokeWidth="2.5" />
    </svg>
  ),
  exam: (
    <svg
      className="h-16 w-16"
      viewBox="0 0 80 80"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect
        x="16"
        y="30"
        width="48"
        height="32"
        rx="4"
        className="fill-[var(--primary-foreground)] stroke-[var(--eco-purple)]"
        strokeWidth="3"
      />
      <path
        d="M8 68h64"
        className="stroke-[var(--eco-purple)]"
        strokeWidth="3"
      />
      <circle
        cx="40"
        cy="42"
        r="5.5"
        className="fill-[var(--eco-orange)]"
      />
      <path
        d="M29 58a11 11 0 0 1 22 0z"
        className="fill-[var(--eco-orange)]"
      />
      <circle
        cx="22"
        cy="22"
        r="14"
        className="fill-[var(--primary-foreground)] stroke-[var(--eco-orange)]"
        strokeWidth="3"
      />
      <path
        d="M22 13v9l6 4"
        className="stroke-[var(--eco-orange)]"
        strokeWidth="3"
      />
      <circle
        cx="56"
        cy="22"
        r="2.5"
        className="fill-[var(--eco-orange)]"
      />
      <path
        d="M50 14a11 11 0 0 1 0 16M62 14a11 11 0 0 0 0 16M46 9a17 17 0 0 1 0 26M66 9a17 17 0 0 0 0 26"
        className="stroke-[var(--eco-orange)]"
        strokeWidth="2.6"
      />
    </svg>
  ),
  lecture: (
    <svg
      className="h-16 w-16"
      viewBox="0 0 80 80"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path
        d="M14 14a4 4 0 0 1 4-4h34a4 4 0 0 1 4 4v52H18a4 4 0 0 1-4-4z"
        className="fill-[var(--primary-foreground)] stroke-[var(--eco-purple)]"
        strokeWidth="3"
      />
      <path
        d="M22 20l2 2 4-4M22 32l2 2 4-4"
        className="stroke-[var(--eco-orange)]"
        strokeWidth="2.6"
      />
      <path
        d="M33 20h15M33 32h15M22 44h26"
        className="stroke-[var(--eco-purple)]"
        strokeWidth="3"
      />
      <path
        d="M14 62a4 4 0 0 1 4-4h38v10H18a4 4 0 0 1-4-4z"
        className="fill-[var(--eco-svg-lav)] stroke-[var(--eco-purple)]"
        strokeWidth="3"
      />
      <path
        d="M63 26l8 8-22 24-11 3 3-11z"
        className="fill-[var(--eco-orange)] stroke-[var(--eco-pencil-stroke)]"
        strokeWidth="2.5"
      />
      <path
        d="M59 30l8 8"
        className="stroke-[var(--primary-foreground)]"
        strokeWidth="2.5"
      />
    </svg>
  ),
  routine: (
    <svg
      className="h-16 w-16"
      viewBox="0 0 80 80"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect
        x="10"
        y="14"
        width="52"
        height="52"
        rx="6"
        className="fill-[var(--primary-foreground)] stroke-[var(--eco-orange)]"
        strokeWidth="3"
      />
      <path
        d="M10 28h52"
        className="stroke-[var(--eco-orange)]"
        strokeWidth="3"
      />
      <path
        d="M22 8v12M50 8v12"
        className="stroke-[var(--eco-purple)]"
        strokeWidth="3.5"
      />
      <g className="fill-[var(--eco-purple)]">
        <circle cx="22" cy="38" r="2.6" />
        <circle cx="34" cy="38" r="2.6" />
        <circle cx="46" cy="38" r="2.6" />
        <circle cx="22" cy="48" r="2.6" />
        <circle cx="34" cy="48" r="2.6" />
        <circle cx="22" cy="58" r="2.6" />
      </g>
      <circle
        cx="56"
        cy="56"
        r="14"
        className="fill-[var(--primary-foreground)] stroke-[var(--eco-purple)]"
        strokeWidth="3"
      />
      <path
        d="M56 48v8l5 3"
        className="stroke-[var(--eco-purple)]"
        strokeWidth="3"
      />
    </svg>
  ),
  bank: (
    <svg
      className="h-16 w-16"
      viewBox="0 0 80 80"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path
        d="M12 18v36c0 5 12 9 26 9s26-4 26-9V18"
        className="fill-[var(--eco-purple)] stroke-[var(--eco-purple-dark)]"
        strokeWidth="2.5"
      />
      <ellipse
        cx="38"
        cy="18"
        rx="26"
        ry="9"
        className="fill-[var(--eco-db-top)] stroke-[var(--eco-purple-dark)]"
        strokeWidth="2.5"
      />
      <path
        d="M12 31c0 5 12 9 26 9s26-4 26-9M12 43c0 5 12 9 26 9s26-4 26-9"
        className="stroke-[var(--primary-foreground)] opacity-70"
        strokeWidth="2.5"
      />
      <circle
        cx="58"
        cy="56"
        r="15"
        className="fill-[var(--eco-orange)] stroke-[var(--primary-foreground)]"
        strokeWidth="3"
      />
      <path
        d="M53 52a5 5 0 1 1 7 4.6c-1.3.7-2 1.4-2 3M58 65h.01"
        className="stroke-[var(--primary-foreground)]"
        strokeWidth="3"
      />
    </svg>
  ),
};

const ECOSYSTEM_CARDS = [
  {
    theme: "orange",
    tint: "lav",
    badge: "পপুলার",
    icon: "paper",
    title: "প্রশ্নপত্র জেনারেটর",
    en: "Question Paper Generator",
    desc: "অধ্যায়ভিত্তিক MCQ ও CQ প্রশ্নপত্র দ্রুত তৈরি ও কাস্টমাইজেশন",
    chips: [
      { icon: "clock", text: "৩ মিনিট প্রস্তুত" },
      { icon: "plus", text: "কাস্টম টপিক" },
    ],
  },
  {
    theme: "purple",
    tint: "lav",
    badge: "অটোমেশন",
    icon: "omr",
    title: "OMR মূল্যায়ন",
    en: "OMR Evaluator",
    desc: "মোবাইল ও স্ক্যানার দিয়ে মুহূর্তে ওএমআর শিট স্বয়ংক্রিয় স্ক্যান",
    chips: [{ icon: "clock", text: "১-সেকেন্ড রেজাল্ট" }],
  },
  {
    theme: "orange",
    tint: "peach",
    badge: "লাইভ",
    icon: "exam",
    title: "অনলাইন পরীক্ষা",
    en: "Online Exam System",
    desc: "ব্যাচভিত্তিক রিয়েল-টাইম অনলাইন এক্সাম ও স্বয়ংক্রিয় রেজাল্ট",
    chips: [{ icon: "rank", text: "লাইভ র‍্যাঙ্কিং" }],
  },
  {
    theme: "purple",
    tint: "lav",
    badge: "স্মার্ট",
    icon: "lecture",
    title: "লেকচার শীট",
    en: "Lecture Sheet Builder",
    desc: "শিক্ষার্থীদের জন্য নিখুঁত ও প্রফেশনাল হ্যান্ডনোট ও লেকচার শীট",
    chips: [{ icon: "print", text: "প্রিন্ট-রেডি PDF" }],
  },
  {
    theme: "orange",
    tint: "peach",
    badge: "সহজ",
    icon: "routine",
    title: "ক্লাস রুটিন",
    en: "Class Routine Manager",
    desc: "স্মার্ট ও ঝামেলামুক্ত ক্লাস রুটিন তৈরি ও সময়সূচী ব্যবস্থাপনা",
    chips: [{ icon: "loop", text: "অটো রুটিন" }],
  },
  {
    theme: "purple",
    tint: "peach",
    badge: "বিশাল",
    icon: "bank",
    title: "সমৃদ্ধ প্রশ্নব্যাংক",
    en: "Question Bank",
    desc: "১০ লক্ষাধিক নির্ভুল প্রশ্ন, বোর্ড প্রশ্ন ও টপিকওয়াইজ ফিল্টারিং",
    chips: [{ icon: "help", text: "১০ লক্ষ+ প্রশ্নভান্ডার" }],
  },
];

function ArrowIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export default function AllInOneEcosystemSection({ onSubscribe }) {
  return (
    <section
      id="platform"
      className="eco-font-scope relative overflow-hidden text-[var(--eco-text)] [background:linear-gradient(var(--eco-grid-line)_1px,transparent_1px)_0_0/54px_54px,linear-gradient(90deg,var(--eco-grid-line)_1px,transparent_1px)_0_0/54px_54px,radial-gradient(ellipse_at_50%_100%,var(--eco-bg-glow)_0,transparent_60%),radial-gradient(ellipse_at_50%_0,var(--primary-foreground)_0,var(--eco-bg-tint)_70%)]"
    >
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12">
        {/* Top Tag Pill */}
        <div className="flex justify-center">
          <span className="inline-flex h-[31px] items-center justify-center gap-2 rounded-full border [border-width:1.5px] border-[var(--eco-tag-border)] bg-[var(--primary-foreground)] px-4 text-[14px] font-semibold text-[var(--eco-purple-dark)] [box-shadow:0_2px_10px_var(--eco-tag-shadow)]">
            <i
              className="h-2.5 w-2.5 rounded-full bg-[var(--eco-orange)] [box-shadow:0_0_0_3px_var(--eco-dot-halo)]"
              aria-hidden="true"
            />
            <span>অল-ইন-ওয়ান ইকোসিস্টেম</span>
          </span>
        </div>

        {/* Title */}
        <h2 className="mt-4 text-center text-[28px] font-bold leading-[1.25] text-[var(--eco-purple-dark)] sm:text-[36px] lg:text-[39px] lg:leading-[48px]">
          আপনার শিক্ষা প্রতিষ্ঠানের প্রয়োজনীয়
          <br />
          সব টুল{" "}
          <span className="relative inline-block">
            এক প্ল্যাটফর্মে।
            <svg
              className="pointer-events-none absolute -bottom-1 -left-0.5 h-[14px] w-[calc(100%+4px)]"
              viewBox="0 0 200 14"
              preserveAspectRatio="none"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M2 9C50 3 130 3 198 7"
                className="stroke-[var(--eco-orange)]"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            </svg>
          </span>
        </h2>

        {/* Subtitle */}
        <p className="mt-3 text-center text-[14.5px] leading-[23px] text-[var(--eco-subtitle)] sm:text-[15.5px] sm:leading-[24px]">
          শিক্ষকদের সময় বাঁচাতে ও প্রতিষ্ঠানের আধুনিকায়নে একটি পূর্ণাঙ্গ স্মার্ট
          সমাধান —
          <br className="hidden sm:inline" /> প্রশ্নপত্র তৈরি থেকে স্বয়ংক্রিয়
          মূল্যায়ন সবকিছু এক জায়গায়
        </p>

        {/* 6 Cards Grid */}
        <div className="mx-auto mt-10 grid max-w-[1140px] grid-cols-1 gap-x-[21px] gap-y-7 md:grid-cols-2 lg:grid-cols-3">
          {ECOSYSTEM_CARDS.map((card) => {
            const isOrange = card.theme === "orange";
            return (
              <article
                key={card.title}
                className={`relative flex min-h-[192px] flex-col rounded-[12px] border [border-width:1.5px] bg-[var(--primary-foreground)] [box-shadow:0_3px_14px_var(--eco-card-shadow)] ${
                  isOrange
                    ? "border-[var(--eco-orange-line)]"
                    : "border-[var(--eco-purple-line)]"
                }`}
              >
                <span
                  className={`absolute -top-2.5 left-2 flex h-[21px] items-center rounded-[7px] px-3 text-[12.5px] font-semibold text-[var(--primary-foreground)] ${
                    isOrange
                      ? "bg-[var(--eco-orange)]"
                      : "bg-[var(--eco-purple)]"
                  }`}
                >
                  {card.badge}
                </span>

                <div className="flex flex-1 gap-3.5 px-4 pb-3 pt-7">
                  <div
                    className={`grid h-[82px] w-[82px] flex-none place-items-center rounded-full ${
                      card.tint === "peach"
                        ? "bg-[var(--eco-icon-peach)]"
                        : "bg-[var(--eco-icon-lav)]"
                    }`}
                  >
                    {CARD_ICONS[card.icon]}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="-mt-1 text-[20px] font-bold leading-[24px] text-[var(--eco-text)]">
                      {card.title}
                    </h3>
                    <div className="text-[13px] leading-[18px] text-[var(--eco-muted)]">
                      {card.en}
                    </div>
                    <p className="mt-1.5 text-[12.5px] leading-[18px] text-[var(--eco-text)]">
                      {card.desc}
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-[7px]">
                      {card.chips.map((ch) => (
                        <span
                          key={ch.text}
                          className="inline-flex min-h-[21px] items-center gap-[5px] rounded-[7px] border border-[var(--eco-chip-border)] bg-[var(--primary-foreground)] px-2 py-0.5 text-[11.5px] text-[var(--eco-text)]"
                        >
                          {CHIP_ICONS[ch.icon]}
                          <span>{ch.text}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mx-4 flex h-[41px] items-center border-t border-[var(--eco-foot-border)]">
                  <button
                    type="button"
                    className="inline-flex cursor-pointer items-center gap-[5px] border-0 bg-transparent p-0 text-[14px] font-bold text-[var(--eco-orange)]"
                  >
                    <span>এক্সপ্লোর করুন</span>
                    <ArrowIcon />
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Bottom CTA & Trust Line */}
        <div className="mt-8 flex flex-col items-center">
          <button
            type="button"
            onClick={onSubscribe}
            className="inline-flex h-[42px] cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-[var(--eco-orange)] px-7 text-[14.5px] font-bold text-[var(--primary-foreground)] [box-shadow:0_6px_16px_var(--eco-cta-shadow)]"
          >
            <span>স্মার্ট প্রশ্নব্যাংক ব্যবহার শুরু করুন</span>
            <ArrowIcon />
          </button>

          <p className="mt-2.5 flex items-center justify-center gap-1.5 text-center text-[11.5px] text-[var(--eco-trust)]">
            <svg
              className="h-[13px] w-[13px] flex-none stroke-[var(--eco-trust)]"
              viewBox="0 0 24 24"
              fill="none"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
              <path d="M9 12l2 2 4-4" />
            </svg>
            <span>
              ৫,০০০+ শিক্ষকের বিশ্বস্ত প্ল্যাটফর্ম • কোনো ক্রেডিট কার্ড লাগে না
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
