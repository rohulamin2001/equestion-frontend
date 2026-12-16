const CTA_PILLS = [
  "১০০% বোর্ড-স্ট্যান্ডার্ড ফরম্যাট",
  "SolaimanLipi & Kalpurush ফন্ট",
  "মাত্র ৩ মিনিটে প্রিন্ট-রেডি PDF",
];

export default function CTASection({ onSubscribe }) {
  return (
    <section className="fmain-font-scope bg-[var(--fmain-page-bg)] px-4 py-9 sm:px-6 sm:py-[68px]">
      <div className="relative mx-auto flex min-h-[338px] max-w-[1085px] flex-col items-center justify-center overflow-hidden rounded-[16px] border border-[var(--fmain-card-border)] bg-[var(--primary-foreground)] px-4 py-7 text-center [box-shadow:0_11px_25px_var(--fmain-card-shadow)] sm:rounded-[20px] sm:px-7 sm:py-9 lg:px-[104px] lg:py-10">
        {/* Top-right corner geometric decoration */}
        <svg
          className="pointer-events-none absolute right-0 top-0 h-[96px] w-[96px] opacity-90 sm:h-[145px] sm:w-[145px] sm:opacity-100 lg:h-[204px] lg:w-[204px]"
          viewBox="1764 -2 407 408"
          aria-hidden="true"
        >
          <path
            className="fill-[var(--fmain-deco-yellow)]"
            fillRule="evenodd"
            d="M2164 174 L2135 192 L2131 193 L2129 195 L2111 204 L2109 204 L2100 209 L2085 214 L2082 216 L2074 218 L2071 220 L2043 228 L2042 229 L2042 232 L2044 233 L2045 239 L2066 283 L2073 293 L2080 306 L2085 312 L2090 321 L2096 328 L2097 331 L2101 335 L2113 352 L2142 384 L2166 406 L2171 406 L2171 174Z M1765 -2 L1765 4 L1770 10 L1799 39 L1830 65 L1838 70 L1846 77 L1877 97 L1890 104 L1892 104 L1894 106 L1907 112 L1909 114 L1911 114 L1914 116 L1916 116 L1918 118 L1923 119 L1930 123 L1932 123 L1934 126 L1937 126 L1939 114 L1942 107 L1943 100 L1945 97 L1947 88 L1949 85 L1952 74 L1958 61 L1959 56 L1975 23 L1986 5 L1986 -2Z"
          />
          <path
            className="fill-[var(--fmain-deco-orange)]"
            fillRule="evenodd"
            d="M1981 3 L1981 5 L1972 19 L1960 43 L1960 45 L1956 52 L1955 57 L1952 62 L1936 110 L1936 114 L1934 119 L1934 127 L1962 137 L1970 138 L1973 140 L1977 140 L1982 142 L1986 142 L1987 143 L1996 144 L1997 145 L2002 145 L2003 146 L2019 147 L2020 148 L2020 157 L2021 158 L2023 175 L2025 180 L2027 193 L2031 204 L2032 211 L2035 217 L2036 223 L2039 228 L2039 232 L2046 232 L2050 230 L2053 230 L2066 225 L2075 223 L2078 221 L2086 219 L2089 217 L2104 212 L2133 198 L2135 196 L2139 195 L2170 176 L2171 174 L2171 118 L2170 117 L2161 118 L2151 124 L2149 124 L2130 133 L2124 134 L2118 137 L2115 137 L2102 141 L2098 141 L2097 142 L2079 144 L2078 145 L2067 145 L2066 146 L2023 145 L2022 144 L2022 136 L2021 135 L2021 118 L2020 117 L2020 99 L2021 98 L2021 87 L2022 86 L2022 74 L2023 73 L2023 68 L2025 63 L2026 53 L2028 49 L2031 35 L2033 32 L2038 17 L2043 8 L2044 -1 L1984 -1Z"
          />
          <path
            className="fill-[var(--fmain-deco-purple-light)]"
            fillRule="evenodd"
            d="M1934 125 L1934 135 L1933 136 L1932 146 L1931 147 L1930 157 L1929 158 L1929 165 L1928 166 L1928 172 L1927 173 L1927 182 L1926 183 L1926 194 L1925 195 L1925 242 L1926 243 L1975 242 L1976 241 L1984 241 L1985 240 L2006 238 L2007 237 L2011 237 L2012 236 L2016 236 L2017 235 L2021 235 L2022 234 L2031 233 L2032 232 L2042 232 L2042 224 L2039 219 L2038 213 L2035 207 L2035 204 L2031 193 L2028 176 L2026 171 L2026 166 L2025 165 L2025 160 L2023 153 L2023 144 L2015 144 L2014 143 L2007 143 L2006 142 L1995 141 L1990 139 L1977 137 L1974 135 L1966 134 L1942 125Z"
          />
          <path
            className="fill-[var(--fmain-purple-deep)]"
            fillRule="evenodd"
            d="M2041 1 L2032 20 L2032 23 L2030 26 L2026 38 L2026 41 L2023 50 L2023 54 L2022 55 L2022 59 L2021 60 L2021 65 L2020 66 L2019 82 L2018 83 L2018 101 L2017 102 L2018 135 L2019 136 L2019 147 L2020 148 L2068 149 L2069 148 L2081 148 L2082 147 L2088 147 L2089 146 L2106 144 L2118 140 L2121 140 L2131 136 L2134 136 L2141 132 L2148 130 L2168 120 L2170 118 L2170 26 L2167 25 L2167 22 L2164 15 L2156 6 L2149 3 L2148 0 L2146 -1 L2043 -1Z"
          />
        </svg>

        {/* Bottom-left corner geometric decoration */}
        <svg
          className="pointer-events-none absolute bottom-0 left-0 h-[96px] w-[96px] opacity-90 sm:h-[145px] sm:w-[145px] sm:opacity-100 lg:h-[204px] lg:w-[204px]"
          viewBox="-3 268 408 407"
          aria-hidden="true"
        >
          <path
            className="fill-[var(--fmain-deco-yellow)]"
            fillRule="evenodd"
            d="M184 668 L184 675 L405 675 L405 670 L399 663 L386 651 L376 640 L337 607 L292 577 L288 576 L276 568 L274 568 L268 564 L266 564 L253 557 L251 557 L244 553 L236 551 L235 549 L232 549 L232 552 L228 563 L227 570 L223 580 L223 583 L209 621 L203 632 L203 634 L200 638 L200 640 L197 646 L195 648 L194 652Z M-2 269 L-2 354 L-3 355 L-3 376 L-2 377 L-2 501 L4 501 L31 484 L57 471 L59 471 L63 468 L65 468 L78 462 L83 461 L88 458 L94 457 L97 455 L112 450 L115 450 L122 447 L128 446 L128 443 L127 443 L124 439 L120 427 L114 414 L112 412 L112 410 L107 400 L104 396 L104 394 L100 389 L100 387 L96 382 L94 377 L85 364 L84 361 L81 358 L70 341 L52 318 L44 310 L37 301 L8 273 L3 269Z"
          />
          <path
            className="fill-[var(--fmain-deco-orange)]"
            fillRule="evenodd"
            d="M-2 499 L-2 557 L5 557 L15 552 L17 550 L21 549 L23 547 L28 546 L33 543 L38 542 L50 537 L54 537 L66 533 L78 532 L84 530 L92 530 L93 529 L107 529 L108 528 L124 528 L125 529 L142 529 L143 530 L146 530 L147 531 L147 545 L148 546 L148 582 L147 583 L147 596 L146 597 L146 603 L144 609 L144 614 L143 615 L143 619 L142 620 L139 635 L137 638 L136 644 L134 647 L130 659 L126 666 L126 675 L184 675 L187 673 L195 658 L197 656 L204 640 L206 638 L206 636 L212 625 L217 610 L221 602 L226 587 L226 584 L230 574 L233 560 L235 556 L235 546 L231 546 L221 542 L215 541 L212 539 L201 537 L193 534 L184 533 L180 531 L169 530 L168 529 L158 528 L157 527 L150 527 L149 526 L149 519 L148 518 L148 513 L146 507 L145 497 L143 493 L142 484 L138 473 L137 466 L134 460 L134 456 L132 453 L129 443 L122 443 L111 447 L108 447 L93 452 L90 454 L84 455 L79 458 L74 459 L71 461 L59 465 L55 468 L53 468 L27 481Z"
          />
          <path
            className="fill-[var(--fmain-deco-purple-light)]"
            fillRule="evenodd"
            d="M242 431 L200 432 L199 433 L181 434 L180 435 L173 435 L172 436 L161 437 L160 438 L145 440 L135 443 L127 443 L127 451 L131 460 L131 464 L134 470 L135 477 L139 488 L140 497 L142 501 L143 511 L144 512 L145 522 L146 523 L146 530 L153 530 L154 531 L159 531 L165 533 L176 534 L180 536 L189 537 L197 540 L208 542 L211 544 L217 545 L227 549 L235 549 L235 540 L236 539 L237 528 L239 522 L241 501 L242 500 L242 491 L243 490 L244 446 L243 445 L243 432Z"
          />
          <path
            className="fill-[var(--fmain-purple-deep)]"
            fillRule="evenodd"
            d="M148 527 L145 527 L144 526 L129 526 L128 525 L104 525 L103 526 L90 526 L89 527 L81 527 L74 529 L68 529 L67 530 L58 531 L54 533 L43 535 L40 537 L37 537 L34 539 L29 540 L-1 555 L-2 557 L-2 577 L-1 578 L-2 644 L-1 645 L-1 651 L2 652 L2 654 L6 661 L12 667 L18 670 L19 673 L26 675 L126 675 L129 672 L129 670 L133 663 L136 653 L138 650 L143 635 L143 632 L146 623 L146 619 L147 618 L148 607 L149 606 L150 586 L151 585 L151 545 L150 544 L150 532Z"
          />
        </svg>

        <div className="relative z-[1] flex w-full flex-col items-center">
          <div className="inline-flex min-h-[31px] items-center justify-center rounded-[16px] border border-[var(--fmain-badge-border)] bg-[var(--fmain-badge-bg)] px-[18px] py-1 text-[15px] font-semibold leading-[1.35] text-[var(--fmain-purple-heading)]">
            আজই যুক্ত হোন স্মার্ট প্রশ্নব্যাংকে
          </div>

          <h2 className="mt-[14px] text-[clamp(25px,3.3vw,45px)] font-bold leading-[1.3] tracking-[-0.5px]">
            <span className="text-[var(--fmain-purple-deep)]">
              প্রশ্ন টাইপিংয়ের পুরোনো
            </span>{" "}
            <span className="text-[var(--landing-orange)]">
              ঝামেলাকে বিদায় জানান
            </span>
          </h2>

          <p className="mt-2 text-[clamp(14px,1.3vw,17px)] leading-[1.45] text-[var(--fmain-subtitle)]">
            NCTB সিলেবাস অনুযায়ী অধ্যায় ও টপিক নির্বাচন করুন, আর মাত্র ৩ মিনিটে
            তৈরি করুন বোর্ড-স্ট্যান্ডার্ড প্রশ্নপত্র ও উত্তরপত্র।
          </p>

          <div className="mt-[22px] flex flex-wrap items-center justify-center gap-3">
            {CTA_PILLS.map((label) => (
              <div
                key={label}
                className="inline-flex h-[29px] items-center justify-center gap-[6px] whitespace-nowrap rounded-[15px] border border-[var(--fmain-pill-border)] bg-[var(--fmain-pill-bg)] px-[14px] text-[13px] text-[var(--fmain-pill-text)]"
              >
                <svg
                  className="h-3 w-3 flex-none text-[var(--landing-gray-dim)]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M4 12.5l5 5L20 6.5" />
                </svg>
                <span>{label}</span>
              </div>
            ))}
          </div>

          <div className="mt-[25px] flex w-full flex-wrap items-center justify-center gap-[17px] sm:w-auto">
            <button
              type="button"
              className="inline-flex h-[43px] w-full cursor-pointer items-center justify-center gap-[7px] rounded-[7px] border-0 bg-[var(--landing-orange)] px-6 text-[14.5px] font-semibold text-[var(--primary-foreground)] [box-shadow:0_5px_11px_var(--hero-orange-shadow)] transition hover:brightness-95 sm:w-auto sm:text-[16px]"
              onClick={onSubscribe}
            >
              <span>বোর্ড-স্ট্যান্ডার্ড প্রশ্ন তৈরি শুরু করুন</span>
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M4 12h16M14 6l6 6-6 6" />
              </svg>
            </button>

            <a
              href="https://wa.me/8801986876600"
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-[43px] w-full cursor-pointer items-center justify-center gap-2 rounded-[7px] border [border-width:1.5px] border-[var(--fmain-wa-btn-border)] bg-[var(--primary-foreground)] px-[22px] text-[14.5px] font-bold text-[var(--fmain-wa-btn-text)] no-underline [box-shadow:0_2px_5px_var(--fmain-wa-btn-shadow)] sm:w-auto sm:text-[17px]"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 32 32"
                aria-hidden="true"
              >
                <circle
                  className="fill-[var(--fmain-wa-green)]"
                  cx="16"
                  cy="16"
                  r="15"
                />
                <path
                  className="stroke-[var(--primary-foreground)]"
                  d="M16 6.5a9.4 9.4 0 0 0-8.1 14.2L6.7 25.5l4.9-1.3A9.4 9.4 0 1 0 16 6.5z"
                  fill="none"
                  strokeWidth="1.8"
                />
                <path
                  className="fill-[var(--primary-foreground)]"
                  d="M12.7 11.6c.3-.5.7-.4 1 .2l.7 1.5c.1.3 0 .6-.3.9l-.5.6c.8 1.5 1.9 2.5 3.4 3.2l.7-.8c.2-.3.5-.3.8-.2l1.5.8c.4.2.5.5.2.9-.6 1.1-1.7 1.4-2.8 1.1-3-.9-5-3-5.8-5.6-.2-.9.1-1.8.6-2.6z"
                />
              </svg>
              <span>WhatsApp সাপোর্ট: ০১৯৮৬৮৭৬৬০০</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
