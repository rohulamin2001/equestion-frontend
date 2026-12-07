import { Building2, Clock3, Quote, ShieldCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { SAMPLE_QUOTES, TRUST_STATS } from "../data/landingContent";
import { SectionHeading } from "./ui";

function StatCounter({ value, suffix, label }) {
  const reduceMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [display, setDisplay] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    if (reduceMotion) return;

    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || started.current) return;
        started.current = true;
        const duration = 1200;
        const start = performance.now();
        const tick = (now) => {
          const t = Math.min(1, (now - start) / duration);
          setDisplay(Math.floor(value * t));
          if (t < 1) requestAnimationFrame(tick);
          else setDisplay(value);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [value, reduceMotion]);

  const shown = reduceMotion ? value : display;

  return (
    <div ref={ref} className="text-center font-bengali">
      <p
        className="text-3xl sm:text-4xl font-black bg-clip-text text-transparent"
        style={{ backgroundImage: "var(--landing-hero-gradient)" }}
      >
        {shown.toLocaleString("bn-BD")}
        {suffix}
      </p>
      <p className="mt-1 text-sm text-muted-foreground font-semibold">
        {label}
      </p>
    </div>
  );
}

export default function TrustSection() {
  return (
    <section
      id="trust"
      className="relative py-12 sm:py-16 md:py-20 lg:py-24 px-4 sm:px-6"
    >
      <div className="mx-auto max-w-7xl space-y-8 sm:space-y-10">
        <SectionHeading
          eyebrow="শিক্ষক ও প্রতিষ্ঠানের আস্থা"
          title="শিক্ষা ব্যবস্থাপনায় প্রযুক্তির স্মার্ট সমাধান"
          description="প্রতিদিন শত শত শিক্ষক ও প্রতিষ্ঠান আমাদের SaaS প্রশ্নব্যাংক ব্যবহার করে মূল্যবান সময় বাঁচাচ্ছেন।"
        />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 rounded-2xl sm:rounded-3xl border border-purple-200/70 bg-glass-elevated p-6 sm:p-8 shadow-soft">
          {TRUST_STATS.map((stat) => (
            <StatCounter key={stat.label} {...stat} />
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {SAMPLE_QUOTES.map((item) => (
            <article
              key={item.role}
              className="rounded-2xl sm:rounded-3xl border border-border bg-glass-elevated p-5 sm:p-6 shadow-soft flex flex-col justify-between space-y-4 font-bengali"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-purple-50 border border-purple-200/80 px-2.5 py-0.5 text-[11px] font-bold text-purple-800">
                    <Clock3 className="size-3" />
                    {item.metric}
                  </span>
                  <Quote className="size-4 text-purple-400 shrink-0" />
                </div>

                <p className="text-sm sm:text-base text-foreground leading-relaxed font-medium">
                  “{item.quote}”
                </p>
              </div>

              <footer className="pt-3 border-t border-border/80 flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
                    <Building2 className="size-3.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-bold text-foreground truncate">
                      {item.role}
                    </p>
                    <p className="text-[11px] text-muted-foreground truncate">
                      {item.location}
                    </p>
                  </div>
                </div>
                <ShieldCheck className="size-4 text-emerald-600 shrink-0" />
              </footer>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
