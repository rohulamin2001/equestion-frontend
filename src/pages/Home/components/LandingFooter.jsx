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
  return (
    <footer className="fmain-footer">
      <div className="fmain-footer-in">
        <div className="fmain-footer-grid">
          {/* Left brand column */}
          <div className="fmain-footer-brand-col">
            <div className="fmain-footer-brand-row">
              <img
                src="/logo.svg"
                alt="স্মার্ট প্রশ্নব্যাংক"
                className="fmain-footer-logo-img"
              />
              <div>
                <div className="fmain-footer-brand-name">
                  <span className="fmain-footer-brand-orange">স্মার্ট</span>{" "}
                  <span className="fmain-footer-brand-purple">প্রশ্নব্যাংক</span>
                </div>
                <div className="fmain-footer-domain">smartproshnobank.com</div>
              </div>
            </div>

            <div className="fmain-footer-tagline">
              স্মার্ট প্রস্তুতি, নিশ্চিত সফলতা
            </div>

            <div className="fmain-footer-socials">
              <span className="fmain-soc" aria-label="Facebook">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle className="fmain-fb-circle" cx="12" cy="12" r="11" />
                  <path
                    className="fmain-soc-white"
                    d="M13.3 19v-6.2h2.1l.4-2.4h-2.5V9c0-.7.3-1.2 1.3-1.2h1.3V5.7c-.2 0-1-.1-1.9-.1-1.9 0-3.1 1.1-3.1 3.2v1.6H8.8v2.4h2.1V19z"
                  />
                </svg>
              </span>

              <span className="fmain-soc" aria-label="YouTube">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <rect
                    className="fmain-yt-rect"
                    x="1"
                    y="5"
                    width="22"
                    height="14"
                    rx="4.5"
                  />
                  <path className="fmain-soc-white" d="M10 9l5 3-5 3z" />
                </svg>
              </span>

              <span className="fmain-soc" aria-label="WhatsApp">
                <svg viewBox="0 0 32 32" aria-hidden="true">
                  <path
                    className="fmain-wa-footer-stroke"
                    d="M16 5.5a10.3 10.3 0 0 0-8.9 15.5L5.6 26.4l5.5-1.4A10.3 10.3 0 1 0 16 5.5z"
                    fill="none"
                    strokeWidth="2.2"
                  />
                  <path
                    className="fmain-wa-footer-fill"
                    d="M12.4 11c.3-.6.8-.5 1.1.2l.8 1.7c.1.3 0 .6-.3 1l-.6.7c.9 1.7 2.1 2.8 3.8 3.5l.8-.9c.3-.3.6-.3.9-.2l1.7.9c.5.2.6.6.2 1-.7 1.2-1.9 1.6-3.1 1.2-3.3-1-5.5-3.3-6.4-6.2-.2-1 .1-2 .7-2.9z"
                  />
                </svg>
              </span>
            </div>
          </div>

          {/* 4 text columns */}
          {FOOTER_TEXT_COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="fmain-col-heading">{col.title}</h3>
              <ul className="fmain-col-list">
                {col.items.map((item) => (
                  <li key={item} className="fmain-col-item">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="fmain-footer-divider" aria-hidden="true" />

        <div className="fmain-footer-bottom">
          <div>
            © ২০২৪-২০২৬ স্মার্ট প্রশ্নব্যাংক (smartproshnobank.com)। সর্বস্বত্ব
            সংরক্ষিত।
          </div>

          <div className="fmain-footer-legal">
            <span>শর্তাবলী</span>
            <span className="fmain-sep" aria-hidden="true" />
            <span>গোপনীয়তা নীতি</span>
            <span className="fmain-sep" aria-hidden="true" />
            <span>রিফান্ড পলিসি</span>
            <span className="fmain-sep" aria-hidden="true" />
            <span>Trade License No: ২৩৭৪</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
