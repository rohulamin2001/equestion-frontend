import { ArrowLeft, Clock, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { useUserContext } from "../../../context/UserContext";
import LandingFooter from "../../Home/components/LandingFooter";
import LandingNavbar from "../../Home/components/LandingNavbar";

const COMING_SOON_BG_STYLE = {
  background:
    "radial-gradient(ellipse 30% 45% at 0 0, var(--prc-glow-left), transparent), radial-gradient(ellipse 30% 40% at 100% 0, var(--prc-glow-right), transparent), linear-gradient(90deg, var(--prc-bg) 40%, transparent), repeating-linear-gradient(0deg, transparent 0 78px, var(--prc-grid-line) 0 80px), repeating-linear-gradient(90deg, transparent 0 78px, var(--prc-grid-line) 0 80px), var(--prc-bg)",
};

export default function ComingSoonPage({ title, description, icon: Icon }) {
  const { openAuthDrawer } = useUserContext();
  const BadgeIcon = Icon || Sparkles;

  return (
    <div
      className="landing-font-scope relative min-h-screen text-[var(--cls-ink)] font-bengali flex flex-col"
      style={COMING_SOON_BG_STYLE}
    >
      <LandingNavbar onLogin={() => openAuthDrawer("login")} />

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-16 sm:py-24">
        <section className="relative w-full max-w-2xl overflow-hidden rounded-[20px] border border-[var(--landing-border-soft)] bg-[var(--primary-foreground)] p-7 sm:p-11 text-center shadow-[0_10px_28px_var(--prc-card-shadow)]">
          <span
            aria-hidden="true"
            className="absolute inset-x-0 top-0 block h-[4px]"
            style={{
              background:
                "linear-gradient(90deg, var(--hero-heading) 0%, var(--prc-purple) 60%, var(--landing-orange) 100%)",
            }}
          />

          <div className="mx-auto mb-5 inline-flex size-14 items-center justify-center rounded-[14px] border border-[var(--prc-lavender)]/40 bg-[var(--subj-badge-bg)] text-[var(--hero-heading)]">
            <BadgeIcon className="size-7" aria-hidden="true" />
          </div>

          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--qbe-orange-soft)] px-4 py-1 text-xs sm:text-[13px] font-bold text-[var(--qbe-orange-text)]">
              <Clock className="size-3.5 text-[var(--landing-orange)]" aria-hidden="true" />
              <span>কামিং সুন • Coming Soon</span>
            </span>
          </div>

          <h1 className="mt-4 text-2xl sm:text-3xl lg:text-[34px] font-extrabold text-[var(--hero-heading)] leading-snug">
            {title}
          </h1>

          <p className="mt-3 text-sm sm:text-base text-[var(--prc-subtitle)] leading-relaxed max-w-lg mx-auto">
            {description}
          </p>

          <p className="mt-2 text-xs sm:text-sm text-[var(--prc-muted)]">
            এই পাতাটির কাজ দ্রুত চলছে। খুব শীঘ্রই বিস্তারিত তথ্য এখানে যুক্ত করা হবে।
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 rounded-[8px] bg-[var(--hero-heading)] hover:bg-[var(--hero-purple-deep)] px-5 py-2.5 text-sm font-medium text-[var(--primary-foreground)] shadow-xs transition"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              <span>হোম পেজে ফিরে যান</span>
            </Link>

            <Link
              to="/contact"
              className="inline-flex items-center justify-center rounded-[8px] border border-[var(--landing-orange)] bg-[var(--landing-orange)] hover:brightness-95 px-5 py-2.5 text-sm font-medium text-[var(--primary-foreground)] shadow-xs transition"
            >
              যোগাযোগ করুন
            </Link>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}
