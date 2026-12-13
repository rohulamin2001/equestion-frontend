const FEATURE_CARDS = [
  {
    title: "সৃজনশীল ও MCQ প্রশ্নভাণ্ডার",
    desc: "হাজার হাজার উদ্দীপক, সৃজনশীল (CQ), বহুনির্বাচনি (MCQ) ও সংক্ষিপ্ত প্রশ্নের বিশাল ডাটাবেজ।",
    tag: "NCTB ২০২৭-২০২৮ সিলেবাস",
    iconBgClass: "bg-[var(--hero-purple-deep)]",
    tagBgClass: "bg-[var(--sqb-purple-soft)]",
    icon: (
      <>
        <path d="M11 21H5V3h9l5 5v3M14 3v5h5M8 12h3" />
        <circle cx="16.5" cy="17" r="2.5" />
        <path d="M16.5 13v1.5m0 5V21m-4-4H14m5 0h1.5" />
      </>
    ),
  },
  {
    title: "১-ক্লিকে উত্তরপত্র ও সমাধান",
    desc: "প্রশ্ন তৈরির সাথে সাথেই আলাদা ও নির্ভুল উত্তরপত্র (Answer Key) স্বয়ংক্রিয়ভাবে তৈরি হয়ে যায়।",
    tag: "সময় বাঁচবে ৯০%",
    iconBgClass: "bg-[var(--landing-orange)]",
    tagBgClass: "bg-[var(--sqb-orange-soft)]",
    icon: <path d="M5 3h9l5 5v13H5zM14 3v5h5M8.5 14.5l2.5 2.5 4.5-5" />,
  },
  {
    title: "নিজস্ব প্রাতিষ্ঠানিক ব্র্যান্ডিং",
    desc: "আপনার স্কুল, কলেজ বা কোচিংয়ের নাম, লোগো ও পরীক্ষার তথ্য দিয়ে প্রফেশনাল হেডার কাস্টমাইজেশন।",
    tag: "কাস্টম লোগো ও হেডার",
    iconBgClass: "bg-[var(--sqb-blue)]",
    tagBgClass: "bg-[var(--sqb-blue-soft)]",
    icon: (
      <>
        <path d="M3 21h18M6 21V8l6-4 6 4v13M3 21v-9h3m12 0h3v9M10 21v-4h4v4M9 13h1m4 0h1" />
        <circle cx="12" cy="9" r="1.3" />
      </>
    ),
  },
  {
    title: "নিখুঁত SolaimanLipi ও Kalpurush",
    desc: "ফন্ট ভেঙে যাওয়ার কোনো ভয় নেই; নিখুঁত বাংলা এবং গণিত/বিজ্ঞানের জটিল প্রতীক ও চিত্রসহ প্রিন্ট-রেডি ফরম্যাট।",
    tag: "১০০% ফন্ট ভাঙবে না",
    iconBgClass: "bg-[var(--sqb-teal)]",
    tagBgClass: "bg-[var(--sqb-teal-soft)]",
    textIcon: "অ",
  },
  {
    title: "অটো ও ম্যানুয়াল প্রশ্ন বাছাই",
    desc: "চাইলে সম্পূর্ণ প্রশ্নপত্র অটো-জেনারেট করুন অথবা নিজের পছন্দমতো প্রশ্ন বেছে নিয়ে কাস্টমাইজ করুন।",
    tag: "স্মার্ট কাস্টমাইজেশন",
    iconBgClass: "bg-[var(--sqb-coral)]",
    tagBgClass: "bg-[var(--sqb-coral-soft)]",
    icon: (
      <path d="M4 20L15 9m-2-2l4 4M18 3v3m-1.5-1.5h3M7 4v4M5 6h4M20 14v3m-1.5-1.5h3" />
    ),
  },
  {
    title: "প্রিন্ট-রেডি PDF ও অফলাইন প্রিন্ট",
    desc: "মোবাইল বা কম্পিউটার থেকে ১ ক্লিকে স্ট্যান্ডার্ড A4 সাইজের প্রিন্ট-রেডি PDF ডাউনলোড ও সরাসরি প্রিন্ট।",
    tag: "ডাউনলোড করুন PDF",
    iconBgClass: "bg-[var(--sqb-green)]",
    tagBgClass: "bg-[var(--sqb-green-soft)]",
    icon: <path d="M5 3h9l5 5v13H5zM14 3v5h5M12 11v7m-3-3l3 3 3-3" />,
  },
];

const SAMPLE_PAPERS = [
  {
    title: "৬ষ্ঠ-১০ম শ্রেণির নমুনা",
    iconColorClass: "text-[var(--sqb-violet)] bg-[var(--sqb-purple-soft)]",
  },
  {
    title: "এসএসসি প্রস্তুতি নমুনা",
    iconColorClass: "text-[var(--sqb-amber-deep)] bg-[var(--sqb-orange-soft)]",
  },
  {
    title: "এইচএসসি প্রস্তুতি নমুনা",
    iconColorClass: "text-[var(--sqb-red)] bg-[var(--sqb-red-soft)]",
  },
];

export default function SmartFeaturesSection({ onSubscribe }) {
  return (
    <section className="sqb-font-scope text-[var(--sqb-text)] [background:linear-gradient(180deg,var(--sqb-bg-start),var(--sqb-bg-end))]">
      <div className="mx-auto w-[min(1146px,calc(100%-32px))] pt-[38px] pb-10">
        {/* Header */}
        <header className="mb-9 text-center">
          <span className="inline-block rounded-[50px] border border-[var(--sqb-badge-border)] px-[15px] py-[3px] text-[16px] font-semibold text-[var(--sqb-badge-text)] [background:linear-gradient(90deg,var(--sqb-purple-soft),var(--sqb-badge-cream))]">
            ফিচার ও সুবিধাসমূহ
          </span>
          <h2 className="mt-3 text-[26px] font-bold leading-[1.3] min-[621px]:text-[34px]">
            কী কী সুবিধা পাচ্ছেন স্মার্ট প্রশ্নব্যাংকে?
          </h2>
          <p className="mt-1 text-[18px] text-[var(--sqb-muted)]">
            শিক্ষক ও শিক্ষাপ্রতিষ্ঠানের প্রশ্নপত্র তৈরির জটিলতা দূর করতে তৈরি
            সব স্মার্ট ফিচার
          </p>
        </header>

        {/* Feature Cards (3 columns x 2 rows) */}
        <div className="grid grid-cols-1 gap-[23px] min-[621px]:grid-cols-2 min-[961px]:grid-cols-3">
          {FEATURE_CARDS.map((card) => (
            <article
              key={card.title}
              className="flex min-h-[153px] flex-col rounded-[12px] border border-[var(--sqb-border)] bg-[var(--primary-foreground)] px-[18px] pt-[18px] pb-[17px] [box-shadow:var(--sqb-card-shadow)]"
            >
              <div className="mb-[9px] flex items-center gap-2.5">
                <span
                  className={`grid h-[37px] w-[37px] flex-shrink-0 place-items-center rounded-[8px] text-[24px] font-bold text-[var(--primary-foreground)] ${card.iconBgClass}`}
                  aria-hidden="true"
                >
                  {card.textIcon ? (
                    card.textIcon
                  ) : (
                    <svg
                      className="h-6 w-6 fill-none stroke-current"
                      viewBox="0 0 24 24"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      {card.icon}
                    </svg>
                  )}
                </span>
                <h3 className="text-[19px] font-bold leading-[1.3]">
                  {card.title}
                </h3>
              </div>

              <p className="mb-2.5 text-[14px] leading-[1.45] text-[var(--sqb-text)]">
                {card.desc}
              </p>

              <div className="mt-auto">
                <span
                  className={`inline-block rounded-[50px] px-2.5 py-[2px] text-[12.5px] font-medium ${card.tagBgClass}`}
                >
                  {card.tag}
                </span>
              </div>
            </article>
          ))}
        </div>

        {/* Sample Question Papers */}
        <h3 className="mt-10 mb-2 text-[19px] font-bold">
          নমুনা প্রশ্নপত্র ও ডেমো
        </h3>

        <div className="grid grid-cols-1 gap-[15px] min-[961px]:grid-cols-3">
          {SAMPLE_PAPERS.map((sample) => (
            <div
              key={sample.title}
              className="flex items-center gap-[9px] rounded-[10px] border border-[var(--sqb-border)] bg-[var(--primary-foreground)] p-3 [box-shadow:var(--sqb-sample-shadow)]"
            >
              <span
                className={`grid h-[25px] w-[25px] flex-none place-items-center rounded-[6px] ${sample.iconColorClass}`}
                aria-hidden="true"
              >
                <svg
                  className="h-[17px] w-[17px] fill-none stroke-current"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 3h9l5 5v13H5zM14 3v5h5M8 13h8M8 17h8" />
                </svg>
              </span>
              <strong className="text-[14.5px] font-bold">
                {sample.title}
              </strong>
              <button
                type="button"
                className="ml-auto cursor-pointer rounded-[6px] border border-[var(--sqb-btn-border)] bg-[var(--primary-foreground)] px-[11px] py-[2px] text-[13px] font-medium text-[var(--sqb-text)]"
              >
                PDF ডাউনলোড করুন
              </button>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="mt-7 text-center">
          <button
            type="button"
            onClick={onSubscribe}
            className="cursor-pointer rounded-[9px] border-0 bg-[var(--landing-orange)] px-5 py-[9px] text-[17px] font-bold text-[var(--primary-foreground)] [box-shadow:0_6px_14px_var(--hero-orange-shadow)]"
          >
            ফ্রিতে এখনই একটি প্রশ্ন তৈরি করুন &nbsp;→
          </button>
          <p className="mt-[5px] text-[13px] text-[var(--sqb-muted)]">
            কোনো ক্রেডিট কার্ড ছাড়াই ৫ মিনিটে প্রথম প্রশ্নপত্র তৈরি করুন
          </p>
        </div>
      </div>
    </section>
  );
}
