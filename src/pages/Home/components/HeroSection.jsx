import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

const MOCKUP_WIDTH = 562;
const MOCKUP_HEIGHT = 456;

const MCQ_QUESTIONS = [
  {
    top: 393,
    stem: "২.\u00A0\u00A0উদ্দীপকের পরিলাম থুকে আগ বছে?",
    rows: [
      { top: 406, leftLabel: "ক. কোষপ্রাচীর", rightLabel: "খ. কোরোপ্লাস্ট" },
      {
        top: 418,
        leftLabel: "গ. গ্রকয়টি শ্বাভিয়",
        rightLabel: "ঘ. কোষগহ্বর",
      },
    ],
  },
  {
    top: 435,
    stem: "৩.\u00A0\u00A0উদ্ভিদ কোষ ডিগ্নিলপয়কে বিলের প্রপটি পগে হয়?",
    rows: [
      { top: 448, leftLabel: "ক. নিউক্লিয়াস", rightLabel: "খ. নিউক্লিয়াস" },
      { top: 460, leftLabel: "গ. সাইটোপ্লাজম", rightLabel: "ঘ. সাইটোপ্লাজম" },
    ],
  },
  {
    top: 477,
    stem: "৪.\u00A0\u00A0তাদ্দিন সণিয়ের সংশে জাহির নিস্পাণ করর্ছে?",
    rows: [
      { top: 490, leftLabel: "ক. বৃত্তিতা", rightLabel: "খ. বিশ্বমলোশেন" },
      { top: 502, leftLabel: "গ. উদ্ভিদর কোষ", rightLabel: "ঘ. আদনিমাগের" },
    ],
  },
];

const HERO_CHIPS = [
  { left: 743, label: "SolaimanLipi ফন্ট সমর্থিত" },
  { left: 906, label: "১০০% প্রিন্ট-রেডি PDF" },
  { left: 1049, label: "উত্তরপত্র সহ" },
];

const FEATURE_CARDS = [
  {
    title: "গড় প্রশ্ন তৈরির সময়: ~৩ মিনিট",
    subtitle: "টাইপিং ও ফরম্যাটিংসহ প্রিন্ট-রেডি",
    icon: (
      <svg
        width="23"
        height="23"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <circle cx="12" cy="12" r="9.5" />
        <path d="M12 6.5V12l3.5 2.2" />
      </svg>
    ),
  },
  {
    title: "১০০% বোর্ড-স্ট্যান্ডার্ড ফরম্যাট",
    subtitle: "SolaimanLipi ও Kalpurush ফন্ট সাপোর্ট",
    icon: (
      <svg
        width="23"
        height="23"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <path d="M6 2.5h8l5 5V21.5H6z" />
        <path d="M14 2.5v5h5M9 12h7M9 15.5h7M9 19h5" />
      </svg>
    ),
  },
  {
    title: "NCTB ২০২৭–২০২৮ সিলেবাস",
    subtitle: "আপডেটেড প্রশ্নভাণ্ডার ও উত্তরপত্র",
    icon: (
      <svg
        width="23"
        height="23"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <path d="M2 5c4-1 7-.5 10 2 3-2.500 6-3 10-2v14c-4-1-7-.5-10 2-3-2.500-6-3-10-2zM12 7v14" />
      </svg>
    ),
  },
];

export default function HeroSection({ onDemo, onSubscribe }) {
  const navigate = useNavigate();
  const wrapRef = useRef(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;

    const updateScale = () => {
      const nextScale = Math.min(1, el.clientWidth / MOCKUP_WIDTH);
      setScale(nextScale > 0 ? nextScale : 1);
    };

    updateScale();

    let observer;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(updateScale);
      observer.observe(el);
    }
    window.addEventListener("resize", updateScale);

    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener("resize", updateScale);
    };
  }, []);

  const handlePackagesClick = () => {
    navigate("/pricing");
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleDemoClick = () => {
    if (onDemo) {
      onDemo();
      return;
    }
    if (onSubscribe) {
      onSubscribe();
    }
  };

  const qTextClass =
    "absolute whitespace-nowrap text-[10.5px] leading-[13px] text-[var(--hero-ink-dark)]";

  return (
    <div
      id="home"
      className="hero-font-scope relative overflow-hidden [background:linear-gradient(135deg,var(--landing-bg-snow),var(--hero-bg-mid)_60%,var(--hero-bg-end))]"
    >
      {/* Grid overlay */}
      <div
        className="pointer-events-none absolute inset-0 opacity-70 [background-image:linear-gradient(var(--hero-grid-line)_1px,transparent_1px),linear-gradient(90deg,var(--hero-grid-line)_1px,transparent_1px)] [background-size:60px_60px] [-webkit-mask-image:linear-gradient(90deg,transparent_35%,var(--hero-grid-mask)_80%)] [mask-image:linear-gradient(90deg,transparent_35%,var(--hero-grid-mask)_80%)]"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-[1288px]">
        <section className="grid grid-cols-1 px-4 py-6 min-[901px]:grid-cols-[1fr_562px] min-[901px]:pt-[51px] min-[901px]:pr-[81px] min-[901px]:pb-[35px] min-[901px]:pl-[30px]">
          {/* Left column: badge, headline, description, buttons, trust line */}
          <div className="mt-0 min-[901px]:mt-[22px]">
            <div className="relative inline-flex h-[30px] items-center gap-[5px] rounded-[15px] border border-[var(--hero-badge-border)] bg-[var(--primary-foreground)] px-5 text-[14px] text-[var(--hero-badge-text)] [box-shadow:0_2px_6px_var(--hero-shadow-soft)]">
              <i
                className="pointer-events-none absolute left-[260px] top-[-11px] h-10 w-10 rotate-45 rounded-[8px] bg-[var(--hero-diamond-purple)] opacity-70"
                aria-hidden="true"
              />
              <i
                className="pointer-events-none absolute left-[271px] top-[14px] h-[34px] w-[34px] rotate-45 rounded-[8px] bg-[var(--hero-diamond-yellow)] opacity-80"
                aria-hidden="true"
              />
              <span className="relative" aria-hidden="true">
                ✨
              </span>
              <span className="relative">
                NCTB ২০২৭–২০২৮ নতুন কারিকুলাম অনুযায়ী
              </span>
            </div>

            <h1 className="mt-[17px] text-[32px] font-extrabold leading-[40px] text-[var(--hero-heading)] min-[901px]:text-[49px] min-[901px]:leading-[56px]">
              <span className="block">
                ঘণ্টার কাজ,{" "}
                <span className="text-[var(--landing-orange)]">
                  মাত্র ৩ মিনিটে:
                </span>
              </span>
              <span className="block">
                বোর্ড-স্ট্যান্ডার্ড প্রশ্নপত্র তৈরির
              </span>
              <span className="block">সহজ সমাধান</span>
            </h1>

            <p className="mt-[9px] max-w-[520px] text-[16px] leading-[25.5px] text-[var(--hero-text-muted)] min-[901px]:text-[17px]">
              ঘণ্টার পর ঘণ্টা টাইপিং ও ফরম্যাটিংয়ের ঝামেলা নয়। শুধু অধ্যায় ও
              টপিক নির্বাচন করুন, মাত্র ৩ মিনিটে তৈরি করুন মানসম্মত,
              প্রিন্ট-রেডি প্রশ্নপত্র ও উত্তরপত্র।
            </p>

            <div className="mt-[27px] flex flex-wrap gap-[14px]">
              <button
                type="button"
                className="flex h-[41px] w-full cursor-pointer items-center justify-center gap-[6px] whitespace-nowrap rounded-[7px] border-0 bg-[var(--landing-orange)] p-0 text-[15px] font-semibold text-[var(--primary-foreground)] [box-shadow:0_6px_14px_var(--hero-orange-shadow)] xs:w-[218px]"
                onClick={handlePackagesClick}
              >
                <span>প্যাকেজ দেখুন ও শুরু করুন</span>
                <span aria-hidden="true">→</span>
              </button>
              <button
                type="button"
                className="flex h-[41px] w-full cursor-pointer items-center justify-center gap-[9px] whitespace-nowrap rounded-[7px] border border-[var(--hero-btn-secondary-border)] bg-[var(--primary-foreground)] p-0 text-[16px] font-semibold text-[var(--landing-ink-navy)] xs:w-[255px]"
                onClick={handleDemoClick}
              >
                <svg
                  className="text-[var(--hero-ink-dark)]"
                  width="19"
                  height="19"
                  viewBox="0 0 20 20"
                  aria-hidden="true"
                >
                  <circle
                    cx="10"
                    cy="10"
                    r="8.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />
                  <path d="M8 6.3v7.4l6-3.7z" fill="currentColor" />
                </svg>
                <span>কীভাবে কাজ করে (ভিডিও দেখুন)</span>
              </button>
            </div>

            <div className="mt-4 flex gap-[7px] text-[14px] text-[var(--hero-text-muted)]">
              <span
                className="text-[14px] not-italic text-[var(--hero-green)]"
                aria-hidden="true"
              >
                ✓
              </span>
              <span>
                ৫,০০০+ শিক্ষক ও শিক্ষাপ্রতিষ্ঠানের বিশ্বস্ত প্ল্যাটফর্ম
              </span>
            </div>
          </div>

          {/* Right column: proportional browser + question paper mockup */}
          <div
            ref={wrapRef}
            className="relative mt-7 w-full min-[901px]:mt-0 min-[901px]:w-[562px]"
            style={{ height: `${MOCKUP_HEIGHT * scale}px` }}
          >
            <div
              className="absolute left-0 top-0 h-[456px] w-[562px] origin-top-left"
              style={{ transform: `scale(${scale})` }}
            >
              <div className="absolute left-[-645px] top-[-129px] h-[725px] w-[1288px]">
                {/* Top-right decorative shapes */}
                <div
                  className="absolute left-[1082px] top-[129px] h-[150px] w-[125px] rounded-t-[34px] bg-[var(--hero-purple-deep)]"
                  aria-hidden="true"
                />
                <div
                  className="absolute left-[1160px] top-[205px] h-[90px] w-[90px] rotate-45 rounded-[18px] bg-[var(--landing-orange)]"
                  aria-hidden="true"
                />
                <div
                  className="absolute left-[1175px] top-[198px] h-[90px] w-[90px] rotate-45 rounded-[18px] opacity-95 [background:linear-gradient(135deg,var(--hero-amber-light),var(--hero-amber-dark))]"
                  aria-hidden="true"
                />

                {/* Bottom-left decorative shapes */}
                <div
                  className="absolute left-[664px] top-[446px] h-[100px] w-[100px] rotate-45 rounded-[20px] bg-[var(--hero-purple-deep)]"
                  aria-hidden="true"
                />
                <div
                  className="absolute left-[671px] top-[482px] h-[103px] w-[128px] rounded-[24px] bg-[var(--hero-amber-light)]"
                  aria-hidden="true"
                />
                <div
                  className="absolute left-[671px] top-[470px] h-[80px] w-[80px] rounded-[18px] bg-[var(--landing-orange)]"
                  aria-hidden="true"
                />

                {/* Browser window */}
                <div
                  className="absolute left-[692px] top-[151px] h-[411px] w-[495px] overflow-hidden rounded-[14px] border border-[var(--landing-border-soft)] bg-[var(--primary-foreground)] [box-shadow:0_8px_24px_var(--hero-browser-shadow)]"
                  aria-hidden="true"
                >
                  <div className="h-[28px] border-b border-[var(--hero-browser-topbar-border)] bg-[var(--hero-browser-topbar-bg)]" />
                  <i className="absolute left-[12px] top-[10px] h-[9px] w-[9px] rounded-full bg-[var(--hero-browser-dot)]" />
                  <i className="absolute left-[26px] top-[10px] h-[9px] w-[9px] rounded-full bg-[var(--hero-browser-dot)]" />
                  <i className="absolute left-[40px] top-[10px] h-[9px] w-[9px] rounded-full bg-[var(--hero-browser-dot)]" />
                  <div className="absolute left-[121px] top-[8px] h-[13px] w-[253px] rounded-[4px] bg-[var(--hero-browser-address)]" />
                </div>

                {/* Question paper sheet */}
                <div
                  className="absolute left-[753px] top-[197px] h-[345px] w-[373px] bg-[var(--primary-foreground)] [box-shadow:0_1px_6px_var(--hero-paper-shadow)]"
                  aria-hidden="true"
                />
                <div className="absolute left-[753px] top-[219px] w-[373px] whitespace-nowrap text-center text-[17px] font-bold leading-[22px] text-[var(--landing-ink-black)]">
                  স্মার্ট প্রশ্নব্যাংক
                </div>
                <div className="absolute left-[780px] top-[243px] whitespace-nowrap text-[10.5px] text-[var(--hero-ink-dark)]">
                  বার্ষিক পরীক্ষা ২০২৭ | বিষয়: বিজ্ঞান (উদ্ভিদ বিজ্ঞান) |
                  পূর্ণমান: ১০০, সময়: ৩ ঘণ্টা
                </div>
                <div
                  className="absolute left-[773px] top-[265px] w-[321px] border-t border-[var(--hero-paper-divider)]"
                  aria-hidden="true"
                />

                {/* Question 1 */}
                <div
                  className={qTextClass}
                  style={{ left: "779px", top: "276px" }}
                >
                  ১.&nbsp;&nbsp;উদ্দীপকের চিত্রটি লক্ষ করো এবং প্রশ্নের উত্তর
                  দাও:
                </div>

                {/* Plant cell diagram */}
                <svg
                  className="absolute left-[880px] top-[296px]"
                  width="125"
                  height="90"
                  viewBox="0 0 125 90"
                  role="img"
                  aria-label="উদ্ভিদ কোষের চিহ্নিত চিত্র"
                >
                  <path
                    className="fill-[var(--hero-cell-wall-fill)] stroke-[var(--hero-cell-wall-stroke)]"
                    d="M2 8 L6 3 L10 7 L72 3 L76 8 L74 84 L68 88 L10 86 L4 80Z"
                    strokeWidth="2"
                  />
                  <path
                    className="fill-[var(--hero-cell-cyto-fill)]"
                    d="M10 14 L68 11 L68 78 L12 80Z"
                  />
                  <ellipse
                    className="fill-[var(--hero-cell-vacuole-fill)] stroke-[var(--hero-cell-vacuole-stroke)]"
                    cx="45"
                    cy="45"
                    rx="14"
                    ry="26"
                  />
                  <circle
                    className="fill-[var(--hero-cell-nucleus-fill)] stroke-[var(--hero-cell-nucleus-stroke)]"
                    cx="26"
                    cy="40"
                    r="8"
                  />
                  <circle
                    className="fill-[var(--hero-cell-nucleus-stroke)]"
                    cx="26"
                    cy="40"
                    r="3"
                  />
                  <ellipse
                    className="fill-[var(--hero-cell-chloro-fill)]"
                    cx="14"
                    cy="24"
                    rx="5"
                    ry="3"
                  />
                  <ellipse
                    className="fill-[var(--hero-cell-chloro-fill)]"
                    cx="62"
                    cy="62"
                    rx="5"
                    ry="3"
                  />
                  <ellipse
                    className="fill-[var(--hero-cell-chloro-fill)]"
                    cx="20"
                    cy="66"
                    rx="5"
                    ry="3"
                  />
                  <ellipse
                    className="fill-[var(--hero-cell-organelle-fill)]"
                    cx="60"
                    cy="24"
                    rx="4"
                    ry="3"
                  />
                  <path
                    className="stroke-[var(--hero-cell-pointer)]"
                    d="M76 10 L84 10 M70 24 L84 28 M70 40 L84 42 M72 56 L84 58 M60 70 L84 76"
                    strokeWidth=".8"
                  />
                  <g className="fill-[var(--hero-ink-dark)] text-[8.5px]">
                    <text x="86" y="13">
                      কোষপ্রাচীর
                    </text>
                    <text x="86" y="31">
                      ক্লোরোপ্লাস্ট
                    </text>
                    <text x="86" y="45">
                      নিউক্লিয়াস
                    </text>
                    <text x="86" y="61">
                      সাইটোপ্লাজম
                    </text>
                    <text x="86" y="79">
                      কোষগহ্বর
                    </text>
                  </g>
                </svg>

                {/* Questions 2-4 */}
                {MCQ_QUESTIONS.map((q) => (
                  <div key={q.top}>
                    <div
                      className={qTextClass}
                      style={{ left: "779px", top: `${q.top}px` }}
                    >
                      {q.stem}
                    </div>
                    {q.rows.map((row) => (
                      <div key={row.top}>
                        <div
                          className={qTextClass}
                          style={{ left: "794px", top: `${row.top}px` }}
                        >
                          {row.leftLabel}
                        </div>
                        <div
                          className={qTextClass}
                          style={{ left: "947px", top: `${row.top}px` }}
                        >
                          {row.rightLabel}
                        </div>
                      </div>
                    ))}
                  </div>
                ))}

                {/* Bottom checkmark chips */}
                {HERO_CHIPS.map((chip) => (
                  <div
                    key={chip.label}
                    className="absolute top-[519px] flex h-[27px] items-center gap-[6px] whitespace-nowrap rounded-[6px] border border-[var(--hero-chip-border)] bg-[var(--primary-foreground)] px-[10px] text-[12.5px] text-[var(--hero-badge-text)] [box-shadow:0_2px_5px_var(--hero-chip-shadow)]"
                    style={{ left: `${chip.left}px` }}
                  >
                    <span
                      className="text-[14px] not-italic text-[var(--hero-green)]"
                      aria-hidden="true"
                    >
                      ✓
                    </span>
                    <span>{chip.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Bottom 3 feature cards */}
        <section className="grid grid-cols-1 gap-[22px] px-4 pb-6 min-[901px]:grid-cols-3 min-[901px]:px-[101px] min-[901px]:pb-[34px]">
          {FEATURE_CARDS.map((card) => (
            <div
              key={card.title}
              className="flex h-[71px] items-center gap-[13px] rounded-[10px] border border-[var(--hero-card-border)] bg-[var(--primary-foreground)] px-4 [box-shadow:0_2px_6px_var(--hero-shadow-soft)]"
            >
              <div
                className="flex h-[37px] w-[37px] flex-none items-center justify-center rounded-[8px] bg-[var(--hero-card-icon-bg)] text-[var(--hero-purple-deep)]"
                aria-hidden="true"
              >
                {card.icon}
              </div>
              <div>
                <div className="text-[17px] font-semibold leading-[23px] text-[var(--landing-ink-navy)]">
                  {card.title}
                </div>
                <div className="text-[14px] leading-[20px] text-[var(--landing-gray-dim)]">
                  {card.subtitle}
                </div>
              </div>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
