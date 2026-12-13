const STEP1_ROWS = [
  { label: "শ্রেণি:", value: "৯ম শ্রেণি" },
  { label: "বিষয়:", value: "বিজ্ঞান (উদ্ভিদ বিজ্ঞান)" },
  { label: "অধ্যায়:", value: "১ম - কোষ ও এর গঠন" },
];

const STEP2_ITEMS = [
  { label: "সৃজনশীল (CQ)", selected: true },
  { label: "বহুনির্বাচনি (MCQ)", selected: false },
  { label: "সময় নির্ধারণ করুন", selected: false },
  { label: "উদ্বেগ করুন", selected: false },
];

const STEP2_STATS = [
  { label: "প্রশ্ন সংখ্যা", value: "২৫" },
  { label: "পূর্ণমান", value: "১০০" },
  { label: "সময়", value: "৩ ঘণ্টা" },
];

const CORE_FEATURES = [
  {
    title: "নিখুঁত বাংলা ফন্ট",
    desc: "SolaimanLipi ও Kalpurush ফন্ট ভেঙে যাওয়ার ঝামেলা নেই, বোর্ড স্ট্যান্ডার্ড ফরম্যাট।",
    iconPath: <path d="M5 6V4h14v2M12 4v16M9 20h6" />,
  },
  {
    title: "স্বয়ংক্রিয় উত্তরপত্র",
    desc: "প্রতিটি প্রশ্নের সাথে নিখুঁত উত্তরপত্র ও ব্যাখ্যা স্বয়ংক্রিয়ভাবে প্রস্তুত।",
    iconPath: (
      <>
        <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
        <path d="M14 3v5h5M9 13h6M9 17h6" />
      </>
    ),
  },
  {
    title: "প্রতিষ্ঠান ব্র্যান্ডিং",
    desc: "আপনার স্কুল/কোচিংয়ের নাম, লোগো ও নির্দেশনা যুক্ত করার সুবিধা।",
    iconPath: (
      <>
        <path d="M12 2.5l2.4 1.6 2.9-.2 1.1 2.7 2.4 1.7-.8 2.8.8 2.8-2.4 1.7-1.1 2.7-2.9-.2L12 21.5l-2.4-1.6-2.9.2-1.1-2.7-2.4-1.7.8-2.8-.8-2.8 2.4-1.7 1.1-2.7 2.9.2z" />
        <path d="M8.5 12l2.5 2.5 4.5-4.5" />
      </>
    ),
  },
  {
    title: "NCTB নতুন কারিকুলাম ২০২৭-২০২৮",
    desc: "নতুন কারিকুলাম ও সকল শিক্ষা বোর্ডের প্রশ্নের বিশাল ভাণ্ডার।",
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
      className={`relative inline-block h-2.5 w-2.5 flex-none rounded-[2px] border ${
        checked
          ? "border-[var(--qbe-purple)] bg-[var(--qbe-purple)]"
          : "border-[var(--qbe-cb-border)] bg-[var(--primary-foreground)]"
      } ${className}`}
      aria-hidden="true"
    >
      {checked && (
        <span className="absolute left-[2.5px] top-[0.5px] h-[5px] w-[2.5px] rotate-45 border-b border-r border-[var(--primary-foreground)]" />
      )}
    </span>
  );
}

export default function QuickWorkflowSection() {
  const stepCardClass =
    "flex h-full flex-col rounded-[16px] border border-[var(--landing-card-border)] bg-[var(--primary-foreground)] p-5 sm:p-6 [box-shadow:0_4px_16px_var(--qbe-step-shadow)]";
  const previewBoxClass =
    "relative mt-auto min-h-[172px] w-full overflow-hidden rounded-[10px] border p-3.5";

  return (
    <section className="qbe-font-scope text-[var(--landing-ink-black)] [background:linear-gradient(135deg,var(--landing-bg-snow)_0%,var(--qbe-bg-end)_100%)]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12">
        {/* Section Header */}
        <div className="text-center">
          <span className="inline-block rounded-full bg-[var(--qbe-orange-soft)] px-3 py-0.5 text-[14.5px] font-semibold leading-[22px] text-[var(--qbe-orange-text)]">
            সহজ ও দ্রুত কার্যপ্রণালী
          </span>
        </div>

        <h2 className="mt-2.5 text-center text-[26px] font-bold leading-[34px] tracking-[-0.3px] text-[var(--landing-ink-black)] sm:text-[32px] sm:leading-[42px]">
          <span className="text-[var(--landing-orange)]">
            মাত্র ৩টি সহজ ধাপে
          </span>{" "}
          আপনার প্রশ্নপত্র তৈরি করুন
        </h2>

        <p className="mt-1.5 text-center text-[15px] leading-[22px] text-[var(--qbe-muted)]">
          কোনো টাইপিংয়ের ঝামেলা ছাড়াই কয়েক ক্লিকে পেয়ে যান
          বোর্ড-স্ট্যান্ডার্ড প্রিন্ট-রেডি প্রশ্নপত্র ও উত্তরপত্র
        </p>

        {/* 3 Step Cards */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Step 01 */}
          <div className={stepCardClass}>
            <div>
              <span className="inline-block rounded-full bg-[var(--landing-orange)] px-3 py-0.5 text-[12.5px] font-semibold leading-[20px] text-[var(--primary-foreground)]">
                ধাপ ০১
              </span>
              <h3 className="mt-2 text-[20px] font-bold leading-[26px] text-[var(--landing-ink-black)]">
                শ্রেণি, বিষয় ও অধ্যায় নির্বাচন
              </h3>
              <p className="mb-4 mt-1.5 text-[14px] leading-[20px] text-[var(--qbe-muted)]">
                ৬ষ্ঠ থেকে দ্বাদশ শ্রেণির যেকোনো বিষয় এবং নির্দিষ্ট অধ্যায় বা
                টপিক কয়েক সেকেন্ডে সিলেক্ট করুন।
              </p>
            </div>

            <div
              className={`${previewBoxClass} flex items-center justify-center border-[var(--qbe-orange-preview-border)] [background:linear-gradient(135deg,var(--qbe-orange-preview-start),var(--qbe-orange-preview-end))]`}
            >
              <div className="w-full max-w-[276px] space-y-2 rounded-[10px] bg-[var(--primary-foreground)] p-3.5 [box-shadow:0_3px_10px_var(--qbe-mini-shadow)]">
                {STEP1_ROWS.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center gap-2 text-[11.5px]"
                  >
                    <MiniCheckbox checked />
                    <span className="w-[38px] flex-none text-[var(--landing-ink-black)]">
                      {row.label}
                    </span>
                    <div className="flex h-[22px] min-w-0 flex-1 items-center justify-between rounded-[5px] border border-[var(--qbe-field-border)] px-2 text-[11px]">
                      <span className="truncate">{row.value}</span>
                      <i
                        className="ml-1 h-1.5 w-1.5 flex-none -translate-y-[1px] rotate-45 border-b border-r border-[var(--qbe-chevron-color)]"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                ))}

                <div className="flex flex-wrap gap-1.5 pl-[54px] pt-0.5">
                  <span className="rounded-full bg-[var(--landing-gray-pale)] px-2.5 py-0.5 text-[10px] leading-[14px] text-[var(--landing-gray-dim)]">
                    কোষ
                  </span>
                  <span className="rounded-full bg-[var(--qbe-orange-tag-bg)] px-2.5 py-0.5 text-[10px] leading-[14px] text-[var(--qbe-orange-tag-text)]">
                    কোষ ও এর গঠন
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Step 02 */}
          <div className={stepCardClass}>
            <div>
              <span className="inline-block rounded-full bg-[var(--qbe-purple)] px-3 py-0.5 text-[12.5px] font-semibold leading-[20px] text-[var(--primary-foreground)]">
                ধাপ ০২
              </span>
              <h3 className="mt-2 text-[20px] font-bold leading-[26px] text-[var(--landing-ink-black)]">
                প্রশ্নের ধরন ও কাস্টমাইজেশন
              </h3>
              <p className="mb-4 mt-1.5 text-[14px] leading-[20px] text-[var(--qbe-muted)]">
                সৃজনশীল (CQ), বহুনির্বাচনি (MCQ), বা সংক্ষিপ্ত প্রশ্ন বেছে নিন
                এবং মার্কস ও সময় নির্ধারণ করুন।
              </p>
            </div>

            <div
              className={`${previewBoxClass} grid grid-cols-1 gap-2.5 border-[var(--qbe-purple-line)] bg-[var(--qbe-purple-soft)] sm:grid-cols-[1.35fr_1fr]`}
            >
              {/* Left checklist card */}
              <div className="flex flex-col justify-between gap-1.5 rounded-[10px] bg-[var(--primary-foreground)] p-2.5 [box-shadow:0_3px_10px_var(--qbe-mini-shadow)]">
                {STEP2_ITEMS.map((item) => (
                  <div
                    key={item.label}
                    className={`flex items-center gap-1.5 whitespace-nowrap rounded-[5px] border px-2 py-1 text-[10.5px] ${
                      item.selected
                        ? "border-[var(--qbe-purple)] bg-[var(--qbe-purple-sel-bg)] [border-width:1.5px]"
                        : "border-[var(--landing-border-soft)]"
                    }`}
                  >
                    <MiniCheckbox checked={item.selected} />
                    <span className="min-w-0 truncate">{item.label}</span>
                    <span className="ml-auto flex-none rounded-[3px] bg-[var(--qbe-purple)] px-1.5 py-[1px] text-[8.5px] leading-[12px] text-[var(--primary-foreground)]">
                      + যোগ করুন
                    </span>
                  </div>
                ))}
              </div>

              {/* Right column: stats + sample question */}
              <div className="flex min-w-0 flex-col gap-2">
                <div className="flex justify-around rounded-[10px] bg-[var(--primary-foreground)] px-2 py-2 text-center [box-shadow:0_3px_10px_var(--qbe-mini-shadow)]">
                  {STEP2_STATS.map((stat) => (
                    <div key={stat.label}>
                      <small className="block text-[8.5px] leading-[11px] text-[var(--qbe-stat-label)]">
                        {stat.label}
                      </small>
                      <strong className="block text-[12px] leading-[16px]">
                        {stat.value}
                      </strong>
                    </div>
                  ))}
                </div>

                <div className="relative flex-1 overflow-hidden rounded-[10px] bg-[var(--primary-foreground)] p-2.5 text-[7.5px] leading-[10.5px] [box-shadow:0_3px_10px_var(--qbe-mini-shadow)]">
                  <div className="pr-1.5">
                    <b>১. উদ্ভীদকের পরিণাম থেকে আগ বাছে?</b>
                    <div className="flex justify-between">
                      <span>ক. কোত্তারটির</span>
                      <span>খ. কোরাপ্রাপ্ট</span>
                    </div>
                    <div className="flex justify-between">
                      <span>গ. প্রকৃতি শক্তির</span>
                      <span>ঘ. কোরেহরের</span>
                    </div>
                    <b className="mt-1 block">
                      ৩. উদ্ভিন কোন তিত্তলাভাতে বিলের প্রাটি গণে হয়?
                    </b>
                    <div className="flex justify-between">
                      <span>ক. নিউট্রিচাস</span>
                      <span>খ. নিউট্রিচাস</span>
                    </div>
                  </div>
                  <span
                    className="absolute right-[4px] top-[6px] h-[20px] w-[3px] rounded-[2px] bg-[var(--qbe-scrollbar)]"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Step 03 */}
          <div className={stepCardClass}>
            <div>
              <span className="inline-block rounded-full bg-[var(--qbe-green)] px-3 py-0.5 text-[12.5px] font-semibold leading-[20px] text-[var(--primary-foreground)]">
                ধাপ ০৩
              </span>
              <h3 className="mt-2 text-[20px] font-bold leading-[26px] text-[var(--landing-ink-black)]">
                ১-ক্লিকে PDF ডাউনলোড ও প্রিন্ট
              </h3>
              <p className="mb-4 mt-1.5 text-[14px] leading-[20px] text-[var(--qbe-muted)]">
                আপনার স্কুল বা কোচিংয়ের নাম ও লোগো যুক্ত করে উত্তরপত্রসহ
                প্রিন্ট-রেডি PDF ডাউনলোড করুন।
              </p>
            </div>

            <div
              className={`${previewBoxClass} flex items-center justify-center border-[var(--qbe-green-line)] bg-[var(--qbe-green-soft)]`}
            >
              <div className="relative w-[148px] rounded-[8px] bg-[var(--primary-foreground)] px-3.5 pb-3.5 pt-4 text-center [box-shadow:0_3px_10px_var(--qbe-mini-shadow)] [clip-path:polygon(0_0,88%_0,100%_14%,100%_100%,0_100%)]">
                <span
                  className="pointer-events-none absolute right-0 top-0 h-[18px] w-[18px] bg-[var(--landing-gray-pale)] [clip-path:polygon(0_0,100%_100%,0_100%)]"
                  aria-hidden="true"
                />
                <div className="mx-auto flex h-7 w-7 items-center justify-center rounded-full border border-[var(--qbe-green)] text-[13px] font-bold text-[var(--qbe-green)] [border-width:1.5px]">
                  ✓
                </div>
                <h4 className="mt-2 text-[13px] font-bold leading-[17px]">
                  ডাউনলোড সম্পন্ন
                </h4>
                <p className="mt-0.5 text-[10px] leading-[14px] text-[var(--qbe-muted)]">
                  প্রশ্নপত্র ও উত্তরপত্র PDF
                </p>
                <div className="mt-2.5 rounded-[5px] bg-[var(--qbe-green)] py-1.5 text-[11px] font-semibold leading-[14px] text-[var(--primary-foreground)]">
                  ⤓ ডাউনলোড PDF
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Core Features (4 columns) */}
        <h2 className="mt-10 text-center text-[24px] font-bold leading-[32px] text-[var(--landing-ink-black)]">
          স্মার্ট প্রশ্নব্যাংকের মূল সুবিধাসমূহ
        </h2>

        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-7">
          {CORE_FEATURES.map((feat) => (
            <div key={feat.title} className="flex items-start gap-3">
              <div
                className="flex h-9 w-9 flex-none items-center justify-center rounded-[8px] bg-[var(--qbe-ic-bg)] text-[var(--qbe-ic-color)]"
                aria-hidden="true"
              >
                <svg
                  className="h-[18px] w-[18px]"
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
              <div className="min-w-0">
                <h4 className="text-[16px] font-bold leading-[20px] text-[var(--landing-ink-black)]">
                  {feat.title}
                </h4>
                <p className="mt-1.5 text-[13.5px] leading-[19px] text-[var(--qbe-muted)]">
                  {feat.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom CTA Button (plain button, no link) + Note */}
        <div className="mt-8 text-center">
          <button
            type="button"
            className="inline-flex h-[44px] cursor-pointer items-center justify-center rounded-[9px] border-0 bg-[var(--qbe-orange-cta-bg)] px-7 text-[17px] font-semibold text-[var(--primary-foreground)] [box-shadow:0_6px_16px_var(--qbe-orange-cta-shadow)]"
          >
            ফ্রি ডেমো দেখুন ও শুরু করুন →
          </button>
          <p className="mt-2.5 text-[13px] leading-[20px] text-[var(--qbe-muted)]">
            ১ মিনিটে ফ্রি অ্যাকাউন্ট তৈরি করুন • কোনো ক্রেডিট কার্ড লাগবে না
          </p>
        </div>
      </div>
    </section>
  );
}
