import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

const MOCKUP_WIDTH = 562;
const MOCKUP_HEIGHT = 456;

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

  return (
    <div id="home" className="hero-page">
      <div className="hero-grid" aria-hidden="true" />
      <div className="hero-in">
        <section className="hero-section">
          {/* Left column: badge, headline, description, buttons, trust line */}
          <div className="hero-left">
            <div className="hero-badge">
              <i
                className="hero-abs hero-badge-diamond-purple"
                aria-hidden="true"
              />
              <i
                className="hero-abs hero-badge-diamond-yellow"
                aria-hidden="true"
              />
              <span className="hero-badge-text" aria-hidden="true">
                ✨
              </span>
              <span className="hero-badge-text">
                NCTB ২০২৭–২০২৮ নতুন কারিকুলাম অনুযায়ী
              </span>
            </div>

            <h1 className="hero-title">
              <span className="hero-title-line">
                ঘণ্টার কাজ, <span className="hero-or">মাত্র ৩ মিনিটে:</span>
              </span>
              <span className="hero-title-line">
                বোর্ড-স্ট্যান্ডার্ড প্রশ্নপত্র তৈরির
              </span>
              <span className="hero-title-line">সহজ সমাধান</span>
            </h1>

            <p className="hero-desc">
              আর ঘণ্টার পর ঘণ্টা টাইপিং বা ফন্ট ভেঙে যাওয়ার ঝামেলা নয়। অধ্যায়
              ও টপিক নির্বাচন করুন, আর মাত্র ৩ মিনিটে পেয়ে যান নিখুঁত
              SolaimanLipi ও Kalpurush ফন্টের প্রিন্ট-রেডি প্রশ্নপত্র ও
              উত্তরপত্র।
            </p>

            <div className="hero-bts">
              <button
                type="button"
                className="hero-btn hero-b1"
                onClick={handlePackagesClick}
              >
                <span>প্যাকেজ দেখুন ও শুরু করুন</span>
                <span aria-hidden="true">→</span>
              </button>
              <button
                type="button"
                className="hero-btn hero-b2"
                onClick={handleDemoClick}
              >
                <svg
                  className="hero-play-icon"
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

            <div className="hero-trust">
              <span className="hero-tk" aria-hidden="true">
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
            className="hero-mockwrap"
            style={{ height: `${MOCKUP_HEIGHT * scale}px` }}
          >
            <div
              className="hero-mockbox"
              style={{ transform: `scale(${scale})` }}
            >
              <div className="hero-mockin">
                {/* Top-right decorative shapes */}
                <div
                  className="hero-abs hero-shape-top-purple"
                  aria-hidden="true"
                />
                <div
                  className="hero-abs hero-shape-top-orange"
                  aria-hidden="true"
                />
                <div
                  className="hero-abs hero-shape-top-amber"
                  aria-hidden="true"
                />

                {/* Bottom-left decorative shapes */}
                <div
                  className="hero-abs hero-shape-bottom-purple"
                  aria-hidden="true"
                />
                <div
                  className="hero-abs hero-shape-bottom-amber"
                  aria-hidden="true"
                />
                <div
                  className="hero-abs hero-shape-bottom-orange"
                  aria-hidden="true"
                />

                {/* Browser window */}
                <div className="hero-abs hero-browser" aria-hidden="true">
                  <div className="hero-browser-topbar" />
                  <i className="hero-abs hero-browser-dot hero-browser-dot-1" />
                  <i className="hero-abs hero-browser-dot hero-browser-dot-2" />
                  <i className="hero-abs hero-browser-dot hero-browser-dot-3" />
                  <div className="hero-abs hero-browser-address" />
                </div>

                {/* Question paper sheet */}
                <div className="hero-abs hero-paper" aria-hidden="true" />
                <div className="hero-abs hero-paper-title">
                  স্মার্ট প্রশ্নব্যাংক
                </div>
                <div className="hero-abs hero-paper-meta">
                  বার্ষিক পরীক্ষা ২০২৭ | বিষয়: বিজ্ঞান (উদ্ভিদ বিজ্ঞান) |
                  পূর্ণমান: ১০০, সময়: ৩ ঘণ্টা
                </div>
                <div
                  className="hero-abs hero-paper-divider"
                  aria-hidden="true"
                />

                {/* Question 1 */}
                <div
                  className="hero-abs hero-q-text"
                  style={{ left: "779px", top: "276px" }}
                >
                  ১.&nbsp;&nbsp;উদ্দীপকের চিত্রটি লক্ষ করো এবং প্রশ্নের উত্তর
                  দাও:
                </div>

                {/* Plant cell diagram */}
                <svg
                  className="hero-abs"
                  style={{ left: "880px", top: "296px" }}
                  width="125"
                  height="90"
                  viewBox="0 0 125 90"
                  role="img"
                  aria-label="উদ্ভিদ কোষের চিহ্নিত চিত্র"
                >
                  <path
                    className="hero-cell-wall"
                    d="M2 8 L6 3 L10 7 L72 3 L76 8 L74 84 L68 88 L10 86 L4 80Z"
                    strokeWidth="2"
                  />
                  <path
                    className="hero-cell-cyto"
                    d="M10 14 L68 11 L68 78 L12 80Z"
                  />
                  <ellipse
                    className="hero-cell-vacuole"
                    cx="45"
                    cy="45"
                    rx="14"
                    ry="26"
                  />
                  <circle className="hero-cell-nucleus" cx="26" cy="40" r="8" />
                  <circle
                    className="hero-cell-nucleolus"
                    cx="26"
                    cy="40"
                    r="3"
                  />
                  <ellipse
                    className="hero-cell-chloro"
                    cx="14"
                    cy="24"
                    rx="5"
                    ry="3"
                  />
                  <ellipse
                    className="hero-cell-chloro"
                    cx="62"
                    cy="62"
                    rx="5"
                    ry="3"
                  />
                  <ellipse
                    className="hero-cell-chloro"
                    cx="20"
                    cy="66"
                    rx="5"
                    ry="3"
                  />
                  <ellipse
                    className="hero-cell-organelle"
                    cx="60"
                    cy="24"
                    rx="4"
                    ry="3"
                  />
                  <path
                    className="hero-cell-pointer"
                    d="M76 10 L84 10 M70 24 L84 28 M70 40 L84 42 M72 56 L84 58 M60 70 L84 76"
                    strokeWidth=".8"
                  />
                  <g className="hero-cell-label">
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

                {/* Question 2 */}
                <div
                  className="hero-abs hero-q-text"
                  style={{ left: "779px", top: "393px" }}
                >
                  ২.&nbsp;&nbsp;উদ্দীপকের পরিলাম থুকে আগ বছে?
                </div>
                <div
                  className="hero-abs hero-q-text"
                  style={{ left: "794px", top: "406px" }}
                >
                  ক. কোষপ্রাচীর
                </div>
                <div
                  className="hero-abs hero-q-text"
                  style={{ left: "947px", top: "406px" }}
                >
                  খ. কোরোপ্লাস্ট
                </div>
                <div
                  className="hero-abs hero-q-text"
                  style={{ left: "794px", top: "418px" }}
                >
                  গ. গ্রকয়টি শ্বাভিয়
                </div>
                <div
                  className="hero-abs hero-q-text"
                  style={{ left: "947px", top: "418px" }}
                >
                  ঘ. কোষগহ্বর
                </div>

                {/* Question 3 */}
                <div
                  className="hero-abs hero-q-text"
                  style={{ left: "779px", top: "435px" }}
                >
                  ৩.&nbsp;&nbsp;উদ্ভিদ কোষ ডিগ্নিলপয়কে বিলের প্রপটি পগে হয়?
                </div>
                <div
                  className="hero-abs hero-q-text"
                  style={{ left: "794px", top: "448px" }}
                >
                  ক. নিউক্লিয়াস
                </div>
                <div
                  className="hero-abs hero-q-text"
                  style={{ left: "947px", top: "448px" }}
                >
                  খ. নিউক্লিয়াস
                </div>
                <div
                  className="hero-abs hero-q-text"
                  style={{ left: "794px", top: "460px" }}
                >
                  গ. সাইটোপ্লাজম
                </div>
                <div
                  className="hero-abs hero-q-text"
                  style={{ left: "947px", top: "460px" }}
                >
                  ঘ. সাইটোপ্লাজম
                </div>

                {/* Question 4 */}
                <div
                  className="hero-abs hero-q-text"
                  style={{ left: "779px", top: "477px" }}
                >
                  ৪.&nbsp;&nbsp;তাদ্দিন সণিয়ের সংশে জাহির নিস্পাণ করর্ছে?
                </div>
                <div
                  className="hero-abs hero-q-text"
                  style={{ left: "794px", top: "490px" }}
                >
                  ক. বৃত্তিতা
                </div>
                <div
                  className="hero-abs hero-q-text"
                  style={{ left: "947px", top: "490px" }}
                >
                  খ. বিশ্বমলোশেন
                </div>
                <div
                  className="hero-abs hero-q-text"
                  style={{ left: "794px", top: "502px" }}
                >
                  গ. উদ্ভিদর কোষ
                </div>
                <div
                  className="hero-abs hero-q-text"
                  style={{ left: "947px", top: "502px" }}
                >
                  ঘ. আদনিমাগের
                </div>

                {/* Bottom checkmark chips */}
                <div
                  className="hero-abs hero-chip"
                  style={{ left: "743px", top: "519px" }}
                >
                  <span className="hero-tk" aria-hidden="true">
                    ✓
                  </span>
                  <span>SolaimanLipi ফন্ট সমর্থিত</span>
                </div>
                <div
                  className="hero-abs hero-chip"
                  style={{ left: "906px", top: "519px" }}
                >
                  <span className="hero-tk" aria-hidden="true">
                    ✓
                  </span>
                  <span>১০০% প্রিন্ট-রেডি PDF</span>
                </div>
                <div
                  className="hero-abs hero-chip"
                  style={{ left: "1049px", top: "519px" }}
                >
                  <span className="hero-tk" aria-hidden="true">
                    ✓
                  </span>
                  <span>উত্তরপত্র সহ</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom 3 feature cards */}
        <section className="hero-cards">
          <div className="hero-card">
            <div className="hero-card-icon-box" aria-hidden="true">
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
            </div>
            <div>
              <div className="hero-card-title">
                গড় প্রশ্ন তৈরির সময়: ~৩ মিনিট
              </div>
              <div className="hero-card-sub">
                টাইপিং ও ফরম্যাটিংসহ প্রিন্ট-রেডি
              </div>
            </div>
          </div>

          <div className="hero-card">
            <div className="hero-card-icon-box" aria-hidden="true">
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
            </div>
            <div>
              <div className="hero-card-title">
                ১০০% বোর্ড-স্ট্যান্ডার্ড ফরম্যাট
              </div>
              <div className="hero-card-sub">
                SolaimanLipi ও Kalpurush ফন্ট সাপোর্ট
              </div>
            </div>
          </div>

          <div className="hero-card">
            <div className="hero-card-icon-box" aria-hidden="true">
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
            </div>
            <div>
              <div className="hero-card-title">NCTB ২০২৭–২০২৮ সিলেবাস</div>
              <div className="hero-card-sub">
                আপডেটেড প্রশ্নভাণ্ডার ও উত্তরপত্র
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
