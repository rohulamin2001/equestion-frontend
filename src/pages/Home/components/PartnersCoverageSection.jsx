import { useNavigate } from "react-router-dom";
import bdMapImg from "../../../assets/landing/partners/bd-map.png";
import googleLogo from "../../../assets/landing/partners/google.png";
import muktoLogo from "../../../assets/landing/partners/mukto.png";
import nagadLogo from "../../../assets/landing/partners/nagad.png";
import ryzeLogo from "../../../assets/landing/partners/ryze.png";
import waltonLogo from "../../../assets/landing/partners/walton.png";

const PARTNER_LOGOS = [
  { src: muktoLogo, alt: "Banglalink Mukto", width: 157 },
  { src: nagadLogo, alt: "Nagad", width: 135 },
  { src: googleLogo, alt: "Google for Education", width: 123 },
  { src: waltonLogo, alt: "Walton", width: 162 },
  { src: ryzeLogo, alt: "Ryze", width: 112 },
];

const COVERAGE_STATS = [
  {
    title: "৬৪টি জেলা",
    subtitle: "সমগ্র দেশজুড়ে অ্যাক্সেস",
    icon: (
      <>
        <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" />
        <circle cx="12" cy="9.5" r="2.5" />
      </>
    ),
  },
  {
    title: "৫,০০০+ স্কুল, কলেজ ও মাদ্রাসা",
    subtitle: "সরকারি ও বেসরকারি প্রতিষ্ঠান",
    icon: (
      <path d="M3 21h18M5 21V10l7-5 7 5v11M9 21v-6h6v6M12 5V2" />
    ),
  },
  {
    title: "১০ লক্ষ+ শিক্ষার্থীর মূল্যায়ন",
    subtitle: "বোর্ড-স্ট্যান্ডার্ড ও নতুন কারিকুলাম",
    icon: (
      <>
        <circle cx="9" cy="8" r="3.5" />
        <path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" />
        <path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5c2.2.7 3.5 2.6 3.5 5.5" />
      </>
    ),
  },
];

const TEACHER_FEATURES = [
  {
    variant: "purple",
    title: "১-ক্লিকে বোর্ড-স্ট্যান্ডার্ড প্রশ্ন ও উত্তরপত্র",
    tag: "NCTB ২০২৭-২০২৮",
    desc: "NCTB ২০২৭-২০২৮ নতুন কারিকুলাম ও সকল সাধারণ, মাদ্রাসা ও কারিগরি শিক্ষা বোর্ডের প্রশ্ন ও সমাধান।",
    icon: (
      <>
        <path d="M6 3h8l4 4v14H6z" />
        <path d="M14 3v4h4M9 12h6M9 16h6" />
      </>
    ),
  },
  {
    variant: "orange",
    title: "বাংলালিংক 'মুক্ত' ও নগদ-এ সহজ পেমেন্ট",
    tag: "মুক্ত ও নগদ পেমেন্ট",
    desc: "বাংলালিংক মুক্ত পে ও নগদ দিয়ে দেশের যেকোনো প্রান্ত থেকে তাৎক্ষণিক সুরক্ষিত সাবস্ক্রিপশন ও অ্যাক্সেস।",
    icon: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2.5" />
        <path d="M3 10h18M7 15h4" />
      </>
    ),
  },
  {
    variant: "blue",
    title: "ওয়ালটন ও গুগল ক্লাউড টেকনোলজি",
    tag: "১০০% নির্ভুল বাংলা",
    desc: "উচ্চ গতির টেকনোলজি ব্যাকএন্ডে ফন্ট ভাঙার ঝামেলা ছাড়াই ১ মিনিটে ডাউনলোড ও প্রিন্ট-রেডি PDF।",
    icon: (
      <path d="M7 18a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 9.5a4.2 4.2 0 0 1-.5 8.5z" />
    ),
  },
];

const ICON_VARIANT_CLASS = {
  purple: "bg-[var(--partners-purple-soft)] text-[var(--partners-purple)]",
  orange: "bg-[var(--partners-orange-soft)] text-[var(--landing-orange)]",
  blue: "bg-[var(--partners-blue-soft)] text-[var(--partners-blue)]",
};

export default function PartnersCoverageSection({ onDemo }) {
  const navigate = useNavigate();

  const handlePackagesClick = () => {
    navigate("/pricing");
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <section className="partners-font-scope bg-[var(--partners-bg)] leading-[1.5] text-[var(--partners-text)] antialiased">
      <div className="mx-auto max-w-[1180px] px-5 pt-12 pb-10">
        {/* Header */}
        <header className="text-center">
          <span className="inline-block rounded-full border border-[var(--landing-card-border)] bg-[var(--primary-foreground)] px-[22px] py-[6px] text-[14px] text-[var(--partners-text)] [box-shadow:var(--partners-shadow)]">
            জাতীয় স্তরে আমাদের অংশীদারত্ব ও বিশ্বস্ততা
          </span>

          <h2 className="mx-auto mt-7 mb-[14px] max-w-[880px] text-[clamp(26px,4.2vw,44px)] font-bold leading-[1.3]">
            দেশের শীর্ষ ৫,০০০+ শিক্ষাপ্রতিষ্ঠান ও জাতীয় পার্টনারদের আস্থায়
            স্মার্ট প্রশ্নব্যাংক
          </h2>

          <p className="text-[clamp(14px,1.6vw,18px)] text-[var(--partners-text)]">
            বাংলালিংক &apos;মুক্ত&apos;, নগদ, গুগল, ওয়ালটন ও রাইজ-এর প্রযুক্তি ও
            পেমেন্ট সহযোগিতায় সারা দেশে বিস্তৃত শিক্ষাবান্ধব উদ্যোগ
          </p>
        </header>

        {/* Partners Divider & Logo Grid */}
        <div className="mt-11 mb-[22px] flex items-center gap-[18px] text-[14px] text-[var(--partners-muted)]">
          <span
            className="h-px flex-1 bg-[var(--landing-card-border)]"
            aria-hidden="true"
          />
          <span>আমাদের গর্বিত পার্টনার ও টেকনোলজি সহযোগী</span>
          <span
            className="h-px flex-1 bg-[var(--landing-card-border)]"
            aria-hidden="true"
          />
        </div>

        <div
          className="grid grid-cols-2 gap-[18px] min-[601px]:grid-cols-3 min-[901px]:grid-cols-5"
          aria-label="পার্টনার"
        >
          {PARTNER_LOGOS.map((partner) => (
            <div
              key={partner.alt}
              className="flex h-[130px] items-center justify-center rounded-[14px] border border-[var(--landing-card-border)] bg-[var(--primary-foreground)] [box-shadow:var(--partners-shadow)]"
            >
              <img
                src={partner.src}
                alt={partner.alt}
                className="block h-auto max-w-[80%]"
                style={{ width: `${partner.width}px` }}
                loading="lazy"
              />
            </div>
          ))}
        </div>

        {/* Main 2-Column Grid */}
        <div className="mt-[52px] grid grid-cols-1 gap-10 min-[901px]:grid-cols-2 min-[901px]:gap-[56px]">
          {/* Left Column: Nationwide Scale & Coverage */}
          <div>
            <h3 className="mb-[14px] text-[22px] font-semibold [font-family:var(--partners-heading-font)]">
              The Nationwide Scale &amp; Coverage
            </h3>

            <div className="grid grid-cols-1 items-center gap-4 min-[601px]:grid-cols-[1fr_1.15fr]">
              <div>
                <img
                  src={bdMapImg}
                  alt="বাংলাদেশের মানচিত্র — ৬৪ জেলা"
                  width={270}
                  className="mx-auto block h-auto w-full max-w-[270px]"
                  loading="lazy"
                />
              </div>

              <div>
                <h4 className="mb-4 text-[26px] font-bold leading-[1.3]">
                  ৬৪ জেলায় ছড়িয়ে থাকা জাতীয় প্ল্যাটফর্ম
                </h4>

                {COVERAGE_STATS.map((stat) => (
                  <div key={stat.title} className="mb-[14px] flex gap-3">
                    <svg
                      className="mt-[3px] h-[26px] w-[26px] flex-none fill-none stroke-[var(--partners-purple)]"
                      viewBox="0 0 24 24"
                      strokeWidth="1.7"
                      aria-hidden="true"
                    >
                      {stat.icon}
                    </svg>
                    <div>
                      <b className="block text-[18px] font-bold">
                        {stat.title}
                      </b>
                      <span className="text-[14px] text-[var(--partners-muted)]">
                        {stat.subtitle}
                      </span>
                    </div>
                  </div>
                ))}

                <div className="flex items-center gap-3 border-t border-[var(--landing-card-border)] pt-[14px] text-[14px] font-semibold">
                  <svg
                    className="h-10 w-10 flex-none fill-none stroke-[var(--partners-purple)]"
                    viewBox="0 0 40 40"
                    strokeWidth="1.6"
                    aria-hidden="true"
                  >
                    <path d="M4 28V12c5-2 11-1 16 2 5-3 11-4 16-2v16c-5-2-11-1-16 2-5-3-11-4-16-2z" />
                    <path d="M20 14v16" />
                    <path d="M16 9a4 4 0 1 1 5 3.8V15" />
                    <circle cx="21" cy="18.5" r=".6" />
                  </svg>
                  <span>স্মার্ট প্রশ্নব্যাংক — সারা দেশের শিক্ষকদের আস্থায়</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: How the Partnership Empowers Teachers */}
          <div>
            <h3 className="mb-[14px] text-[22px] font-semibold [font-family:var(--partners-heading-font)]">
              How the Partnership Empowers Teachers
            </h3>

            <div className="flex flex-col gap-4">
              {TEACHER_FEATURES.map((feat) => (
                <article
                  key={feat.title}
                  className="flex gap-4 rounded-[14px] border border-[var(--landing-card-border)] bg-[var(--primary-foreground)] px-[18px] py-4 [box-shadow:var(--partners-shadow)]"
                >
                  <div
                    className={`grid h-[52px] w-[52px] flex-none place-items-center rounded-[12px] ${ICON_VARIANT_CLASS[feat.variant]}`}
                    aria-hidden="true"
                  >
                    <svg
                      className="h-[26px] w-[26px] fill-none stroke-current"
                      viewBox="0 0 24 24"
                      strokeWidth="1.8"
                    >
                      {feat.icon}
                    </svg>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex flex-col items-start justify-between gap-2.5 min-[601px]:flex-row min-[601px]:items-center">
                      <h4 className="text-[17px] font-bold leading-[1.35]">
                        {feat.title}
                      </h4>
                      <span className="flex-none whitespace-nowrap rounded-full bg-[var(--partners-tag-bg)] px-[10px] py-[3px] text-[12px] text-[var(--partners-tag-text)]">
                        {feat.tag}
                      </span>
                    </div>
                    <p className="text-[14px] text-[var(--partners-muted)]">
                      {feat.desc}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom CTA Card */}
        <div className="mt-12 rounded-[18px] border border-[var(--landing-card-border)] bg-[var(--primary-foreground)] px-5 pt-7 pb-[22px] text-center [box-shadow:var(--partners-shadow)]">
          <div className="flex flex-wrap items-center justify-center gap-9">
            <button
              type="button"
              onClick={handlePackagesClick}
              className="inline-flex cursor-pointer items-center gap-2.5 rounded-[8px] border-0 bg-[var(--landing-orange)] px-8 py-[14px] text-[18px] font-semibold text-[var(--primary-foreground)] [box-shadow:0_6px_16px_var(--partners-btn-shadow)] transition-all duration-200 hover:-translate-y-px hover:bg-[var(--partners-orange-dark)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[var(--partners-focus-ring)]"
            >
              <span>প্যাকেজ দেখুন ও আজই শুরু করুন</span>
              <span aria-hidden="true">→</span>
            </button>

            <button
              type="button"
              onClick={onDemo}
              className="cursor-pointer border-0 border-b-2 border-b-[var(--landing-card-border)] bg-transparent pb-0.5 text-[18px] font-semibold text-[var(--partners-text)] transition-colors hover:border-b-[var(--partners-text)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[var(--partners-focus-ring)]"
            >
              ফ্রি ডেমো প্রশ্ন তৈরি করুন
            </button>
          </div>

          <small className="mt-[18px] block text-[14px] text-[var(--partners-muted)]">
            সারা দেশের ৫,০০০+ শিক্ষক ও শিক্ষাপ্রতিষ্ঠানের অংশীদার হোন • কোনো
            জটিলতা ছাড়াই ৫ মিনিটে প্রথম প্রশ্নপত্র প্রস্তুত
          </small>
        </div>
      </div>
    </section>
  );
}
