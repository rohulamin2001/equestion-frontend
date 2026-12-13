const STEP1_ROWS = [
  { top: 8.5, label: "শ্রেণি:", value: "৯ম শ্রেণি" },
  { top: 32, label: "বিষয়:", value: "বিজ্ঞান (উদ্ভিদ বিজ্ঞান)" },
  { top: 55.5, label: "অধ্যায়:", value: "১ম - কোষ ও এর গঠন" },
];

const STEP2_ITEMS = [
  { top: 8.5, label: "সৃজনশীল (CQ)", selected: true },
  { top: 32, label: "বহুনির্বাচনি (MCQ)", selected: false },
  { top: 55.5, label: "সময় নির্ধারণ করুন", selected: false },
  { top: 79, label: "উদ্বেগ করুন", selected: false },
];

const STEP2_STATS = [
  { label: "প্রশ্ন সংখ্যা", value: "২৫" },
  { label: "পূর্ণমান", value: "১০০" },
  { label: "সময়", value: "৩ ঘণ্টা" },
];

const CORE_FEATURES = [
  {
    title: "নিখুঁত বাংলা ফন্ট",
    descDesktopLines: [
      "SolaimanLipi ও Kalpurush ফন্ট ভেঙে",
      "যাওয়ার ঝামেলা নেই, বোর্ড স্ট্যান্ডার্ড ফরম্যাট।",
    ],
    iconPath: (
      <path d="M5 6V4h14v2M12 4v16M9 20h6" />
    ),
  },
  {
    title: "স্বয়ংক্রিয় উত্তরপত্র",
    descDesktopLines: [
      "প্রতিটি প্রশ্নের সাথে নিখুঁত উত্তরপত্র ও ব্যাখ্যা",
      "স্বয়ংক্রিয়ভাবে প্রস্তুত।",
    ],
    iconPath: (
      <>
        <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
        <path d="M14 3v5h5M9 13h6M9 17h6" />
      </>
    ),
  },
  {
    title: "প্রতিষ্ঠান ব্র্যান্ডিং",
    descDesktopLines: [
      "আপনার স্কুল/কোচিংয়ের নাম, লোগো ও",
      "নির্দেশনা যুক্ত করার সুবিধা।",
    ],
    iconPath: (
      <>
        <path d="M12 2.5l2.4 1.6 2.9-.2 1.1 2.7 2.4 1.7-.8 2.8.8 2.8-2.4 1.7-1.1 2.7-2.9-.2L12 21.5l-2.4-1.6-2.9.2-1.1-2.7-2.4-1.7.8-2.8-.8-2.8 2.4-1.7 1.1-2.7 2.9.2z" />
        <path d="M8.5 12l2.5 2.5 4.5-4.5" />
      </>
    ),
  },
  {
    title: "NCTB নতুন কারিকুলাম ২০২৭-২০২৮",
    descDesktopLines: [
      "নতুন কারিকুলাম ও সকল শিক্ষা বোর্ডের প্রশ্নের",
      "বিশাল ভাণ্ডার।",
    ],
    iconPath: (
      <>
        <path d="M2 5c3-1 7-1 10 1 3-2 7-2 10-1v14c-3-1-7-1-10 1-3-2-7-2-10-1z" />
        <path d="M12 6v14" />
      </>
    ),
  },
];

function MiniCheckbox({ checked = false, className = "" }) {
  return (
    <span
      className={`relative inline-block h-2 w-2 flex-none rounded-[2px] border ${
        checked
          ? "border-[var(--qbe-purple)] bg-[var(--qbe-purple)]"
          : "border-[var(--qbe-cb-border)] bg-[var(--primary-foreground)]"
      } ${className}`}
      aria-hidden="true"
    >
      {checked && (
        <span className="absolute left-[2px] top-[0.5px] h-[4px] w-[2px] rotate-45 border-b border-r border-[var(--primary-foreground)]" />
      )}
    </span>
  );
}

export default function QuickWorkflowSection() {
  const stepCardClass =
    "rounded-[14px] border border-[var(--qbe-card-border)] bg-[var(--primary-foreground)] p-[17.5px] [box-shadow:0_4px_16px_var(--qbe-step-shadow)] min-[1121px]:h-[267.5px]";
  const previewBoxClass =
    "relative mx-auto mt-[13.75px] h-[130px] w-[308px] max-w-full overflow-hidden rounded-[8px] border min-[1121px]:mx-0 min-[1121px]:w-auto";

  return (
    <section className="qbe-font-scope text-[var(--landing-ink-black)] [background:linear-gradient(135deg,var(--landing-bg-snow)_0%,var(--qbe-bg-end)_100%)]">
      <div className="mx-auto w-auto px-4 pt-8 pb-[22px] min-[1121px]:w-[1085px] min-[1121px]:px-0 min-[1121px]:pt-[43.5px]">
        {/* Section Header */}
        <div className="text-center">
          <span className="inline-block h-[22.5px] rounded-full bg-[var(--qbe-orange-soft)] px-[10px] text-[14.5px] font-semibold leading-[22.5px] text-[var(--qbe-orange-text)]">
            সহজ ও দ্রুত কার্যপ্রণালী
          </span>
        </div>

        <h2 className="mt-[7.5px] text-center text-[26px] font-bold leading-[34px] tracking-[-0.3px] text-[var(--landing-ink-black)] min-[1121px]:text-[32px] min-[1121px]:leading-[40px]">
          <span className="text-[var(--landing-orange)]">মাত্র ৩টি সহজ ধাপে</span>{" "}
          আপনার প্রশ্নপত্র তৈরি করুন
        </h2>

        <p className="mt-[4.5px] text-center text-[15px] leading-[22px] text-[var(--qbe-muted)]">
          কোনো টাইপিংয়ের ঝামেলা ছাড়াই কয়েক ক্লিকে পেয়ে যান বোর্ড-স্ট্যান্ডার্ড
          প্রিন্ট-রেডি প্রশ্নপত্র ও উত্তরপত্র
        </p>

        {/* 3 Step Cards */}
        <div className="mt-[26.5px] grid grid-cols-1 gap-[22px] min-[1121px]:grid-cols-[687fr_703fr_693fr]">
          {/* Step 01 */}
          <div className={stepCardClass}>
            <span className="inline-block h-[22px] rounded-full bg-[var(--landing-orange)] px-3 align-top text-[12.5px] font-semibold leading-[22px] text-[var(--primary-foreground)]">
              ধাপ ০১
            </span>
            <h3 className="mt-[6px] text-[19px] font-bold leading-[24px] text-[var(--landing-ink-black)]">
              শ্রেণি, বিষয় ও অধ্যায় নির্বাচন
            </h3>
            <p className="mt-[1.75px] text-[13.2px] leading-[17.5px] text-[var(--qbe-muted)]">
              ৬ষ্ঠ থেকে দ্বাদশ শ্রেণির যেকোনো বিষয় এবং নির্দিষ্ট অধ্যায় বা
              টপিক
              <br className="hidden min-[1121px]:inline" /> কয়েক সেকেন্ডে সিলেক্ট
              করুন।
            </p>

            <div className={`${previewBoxClass} border-[var(--qbe-orange-preview-border)] [background:linear-gradient(135deg,var(--qbe-orange-preview-start),var(--qbe-orange-preview-end))]`}>
              <div className="absolute left-[57.5px] top-[14px] h-[102px] w-[193.5px] rounded-[8px] bg-[var(--primary-foreground)] [box-shadow:0_3px_10px_var(--qbe-mini-shadow)]">
                {STEP1_ROWS.map((row) => (
                  <div
                    key={row.label}
                    className="absolute left-[9px] right-[9px] flex h-[17px] items-center"
                    style={{ top: `${row.top}px` }}
                  >
                    <MiniCheckbox checked className="mr-[5px]" />
                    <span className="w-[29px] text-[11px]">{row.label}</span>
                    <div className="absolute left-[41px] flex h-[17px] w-[134.5px] items-center justify-between rounded-[5px] border border-[var(--qbe-field-border)] pl-[6px] pr-[7px] text-[10.5px]">
                      <span>{row.value}</span>
                      <i
                        className="h-1 w-1 -translate-y-px rotate-45 border-b border-r border-[var(--qbe-chevron-color)]"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                ))}

                <div className="absolute left-[50px] top-[80.5px] flex gap-[5px]">
                  <span className="h-[13px] rounded-full bg-[var(--landing-gray-pale)] px-[6px] text-[9.5px] leading-[13px] text-[var(--landing-gray-dim)]">
                    কোষ
                  </span>
                  <span className="h-[13px] rounded-full bg-[var(--qbe-orange-tag-bg)] px-[6px] text-[9.5px] leading-[13px] text-[var(--qbe-orange-tag-text)]">
                    কোষ ও এর গঠন
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Step 02 */}
          <div className={stepCardClass}>
            <span className="inline-block h-[22px] rounded-full bg-[var(--qbe-purple)] px-3 align-top text-[12.5px] font-semibold leading-[22px] text-[var(--primary-foreground)]">
              ধাপ ০২
            </span>
            <h3 className="mt-[6px] text-[19px] font-bold leading-[24px] text-[var(--landing-ink-black)]">
              প্রশ্নের ধরন ও কাস্টমাইজেশন
            </h3>
            <p className="mt-[1.75px] text-[13.2px] leading-[17.5px] text-[var(--qbe-muted)]">
              সৃজনশীল (CQ), বহুনির্বাচনি (MCQ), বা সংক্ষিপ্ত প্রশ্ন বেছে নিন এবং
              <br className="hidden min-[1121px]:inline" /> মার্কস ও সময় নির্ধারণ
              করুন।
            </p>

            <div className={`${previewBoxClass} border-[var(--qbe-purple-line)] bg-[var(--qbe-purple-soft)]`}>
              {/* Left checklist card */}
              <div className="absolute left-[18px] top-[14px] h-[102px] w-[153.5px] rounded-[8px] bg-[var(--primary-foreground)] [box-shadow:0_3px_10px_var(--qbe-mini-shadow)]">
                {STEP2_ITEMS.map((item) => (
                  <div
                    key={item.label}
                    className={`absolute left-[6.5px] flex h-[17px] w-[140.5px] items-center rounded-[5px] border pl-[5px] pr-1 text-[10.5px] ${
                      item.selected
                        ? "border-[var(--qbe-purple)] bg-[var(--qbe-purple-sel-bg)] [border-width:1.5px]"
                        : "border-[var(--landing-border-soft)]"
                    }`}
                    style={{ top: `${item.top}px` }}
                  >
                    <MiniCheckbox checked={item.selected} className="mr-[5px]" />
                    <span>{item.label}</span>
                    <span className="ml-auto h-[12.5px] w-[44px] rounded-[3px] bg-[var(--qbe-purple)] text-center text-[8.5px] leading-[12.5px] text-[var(--primary-foreground)]">
                      + যোগ করুন
                    </span>
                  </div>
                ))}
              </div>

              {/* Right top stats card */}
              <div className="absolute left-[180.5px] top-[14px] flex h-[39.5px] w-[118px] justify-around rounded-[8px] bg-[var(--primary-foreground)] pt-[6px] text-center [box-shadow:0_3px_10px_var(--qbe-mini-shadow)]">
                {STEP2_STATS.map((stat) => (
                  <div key={stat.label}>
                    <small className="block text-[7.5px] leading-[10px] text-[var(--qbe-stat-label)]">
                      {stat.label}
                    </small>
                    <strong className="block text-[11px] leading-[14px]">
                      {stat.value}
                    </strong>
                  </div>
                ))}
              </div>

              {/* Right bottom sample question card */}
              <div className="absolute left-[180.5px] top-[58.5px] h-[57.5px] w-[118px] overflow-hidden rounded-[8px] bg-[var(--primary-foreground)] px-[6px] py-[5px] text-[6.5px] leading-[8.2px] [box-shadow:0_3px_10px_var(--qbe-mini-shadow)]">
                <b>১. উদ্ভীদকের পরিণাম থেকে আগ বাছে?</b>
                <br />
                ক. কোত্তারটির <span className="inline-block w-[14px]" /> খ.
                কোরাপ্রাপ্ট
                <br />
                গ. প্রকৃতি শক্তির <span className="inline-block w-[14px]" /> ঘ.
                কোরেহরের
                <br />
                <b>৩. উদ্ভিন কোন তিত্তলাভাতে বিলের প্রাটি গণে হয়?</b>
                <br />
                ক. নিউট্রিচাস <span className="inline-block w-[14px]" /> খ.
                নিউট্রিচাস
                <br />
                গ. সাইটাল্লাঞ্জ <span className="inline-block w-[14px]" /> ঘ.
                সাইটাল্লাঞ্জ
                <span
                  className="absolute right-[3px] top-[5px] h-[17px] w-[3px] rounded-[2px] bg-[var(--qbe-scrollbar)]"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>

          {/* Step 03 */}
          <div className={stepCardClass}>
            <span className="inline-block h-[22px] rounded-full bg-[var(--qbe-green)] px-3 align-top text-[12.5px] font-semibold leading-[22px] text-[var(--primary-foreground)]">
              ধাপ ০৩
            </span>
            <h3 className="mt-[6px] text-[19px] font-bold leading-[24px] text-[var(--landing-ink-black)]">
              ১-ক্লিকে PDF ডাউনলোড ও প্রিন্ট
            </h3>
            <p className="mt-[1.75px] text-[13.2px] leading-[17.5px] text-[var(--qbe-muted)]">
              আপনার স্কুল বা কোচিংয়ের নাম ও লোগো যুক্ত করে উত্তরপত্রসহ
              <br className="hidden min-[1121px]:inline" /> প্রিন্ট-রেডি PDF
              ডাউনলোড করুন।
            </p>

            <div className={`${previewBoxClass} border-[var(--qbe-green-line)] bg-[var(--qbe-green-soft)]`}>
              <div className="absolute left-[101px] top-[14px] h-[102px] w-[110px] rounded-[6px] bg-[var(--primary-foreground)] text-center [box-shadow:0_3px_10px_var(--qbe-mini-shadow)] [clip-path:polygon(0_0,90%_0,100%_13%,100%_100%,0_100%)]">
                <span
                  className="pointer-events-none absolute right-0 top-0 h-[13px] w-5 bg-[var(--landing-gray-pale)] [clip-path:polygon(0_0,100%_100%,0_100%)]"
                  aria-hidden="true"
                />
                <div className="mx-auto mt-[9px] h-5 w-5 rounded-full border border-[var(--qbe-green)] text-[11px] font-bold leading-[17px] text-[var(--qbe-green)] [border-width:1.5px]">
                  ✓
                </div>
                <h4 className="mt-[3px] text-[11px] font-bold leading-[14px]">
                  ডাউনলোড সম্পন্ন
                </h4>
                <p className="text-[8.5px] leading-[12px] text-[var(--qbe-muted)]">
                  প্রশ্নপত্র ও উত্তরপত্র PDF
                </p>
                <div className="absolute left-[11px] top-[71.5px] h-[19.5px] w-[88px] rounded-[4px] bg-[var(--qbe-green)] text-[9.5px] font-semibold leading-[19.5px] text-[var(--primary-foreground)]">
                  ⤓ ডাউনলোড PDF
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Core Features (4 columns) */}
        <h2 className="mt-[35px] text-center text-[24px] font-bold leading-[32px] text-[var(--landing-ink-black)]">
          স্মার্ট প্রশ্নব্যাংকের মূল সুবিধাসমূহ
        </h2>

        <div className="mt-[19px] grid grid-cols-1 gap-6 min-[601px]:grid-cols-2 min-[1121px]:ml-[-0.5px] min-[1121px]:grid-cols-[repeat(4,278px)] min-[1121px]:gap-0">
          {CORE_FEATURES.map((feat) => (
            <div key={feat.title} className="flex items-start gap-[10.5px]">
              <div
                className="flex h-[33px] w-[33px] flex-none items-center justify-center rounded-[8px] bg-[var(--qbe-ic-bg)] text-[var(--qbe-ic-color)]"
                aria-hidden="true"
              >
                <svg
                  className="h-[17px] w-[17px]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {feat.iconPath}
                </svg>
              </div>
              <div>
                <h4 className="text-[16px] font-bold leading-[18px] text-[var(--landing-ink-black)]">
                  {feat.title}
                </h4>
                <p className="mt-[5px] w-[208px] text-[13px] leading-[16.5px] text-[var(--qbe-muted)]">
                  {feat.descDesktopLines[0]}
                  <br className="hidden min-[1121px]:inline" />{" "}
                  {feat.descDesktopLines[1]}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom CTA Button (plain button, no link) + Note */}
        <div className="mt-[27.5px] text-center">
          <button
            type="button"
            className="inline-block h-[41px] w-[228px] cursor-pointer rounded-[9px] border-0 bg-[var(--qbe-orange-cta-bg)] text-[17px] font-semibold leading-[41px] text-[var(--primary-foreground)] [box-shadow:0_6px_16px_var(--qbe-orange-cta-shadow)]"
          >
            ফ্রি ডেমো দেখুন ও শুরু করুন →
          </button>
          <p className="mt-[9px] text-[13px] leading-[20px] text-[var(--qbe-muted)]">
            ১ মিনিটে ফ্রি অ্যাকাউন্ট তৈরি করুন • কোনো ক্রেডিট কার্ড লাগবে না
          </p>
        </div>
      </div>
    </section>
  );
}
