import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useUserContext } from "../../../context/UserContext";

export default function LandingNavbar({ onLogin }) {
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { userProfile } = useUserContext();
  const isDashboardUser = Boolean(
    userProfile && userProfile.role !== "Affiliate",
  );

  const handleAuthAction = () => {
    if (isDashboardUser) {
      navigate("/dashboard");
      return;
    }
    onLogin?.();
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const go = (href) => {
    if (href.startsWith("/")) {
      navigate(href);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (pathname !== "/") {
      navigate(href === "#home" ? "/" : `/${href}`);
      return;
    }
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const isPricingActive = pathname === "/pricing";

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-all duration-300 ${
        scrolled
          ? "border-purple-200/60 shadow-md shadow-purple-900/5"
          : "border-slate-200/50 shadow-sm"
      }`}
      style={{
        backgroundColor: scrolled
          ? "rgba(255, 255, 255, 0.95)"
          : "rgba(255, 255, 255, 0.92)",
        backdropFilter: "blur(20px) saturate(180%)",
        WebkitBackdropFilter: "blur(20px) saturate(180%)",
      }}
    >
      <div className="mx-auto flex h-14 xs:h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            go("#home");
          }}
          className="flex min-w-0 items-center gap-3"
        >
          <div className="flex aspect-square size-9 sm:size-10 items-center justify-center rounded-xl transition-all duration-300 shrink-0">
            <img
              src="/logo.svg"
              alt="Logo"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="grid flex-1 text-left text-base sm:text-lg md:text-[20px] leading-tight">
            <span className="truncate font-extrabold text-[#270950] font-sans pt-1">
              <span className="text-[#ED6B18]">স্মার্ট</span> প্রশ্নব্যাংক
            </span>
          </div>
        </a>

        <nav className="flex items-center gap-2 sm:gap-3 shrink-0">
          <a
            href="/pricing"
            onClick={(e) => {
              e.preventDefault();
              go("/pricing");
            }}
            className={`inline-flex items-center justify-center rounded-xl px-3.5 py-2 sm:px-5 sm:py-2 text-xs sm:text-sm font-bold text-[var(--primary-foreground)] bg-[var(--landing-orange)] shadow-sm transition-all hover:brightness-105 active:scale-[0.98] font-bengali ${
              isPricingActive ? "ring-2 ring-[var(--landing-orange)]/40 ring-offset-1" : ""
            }`}
          >
            প্রাইসিং
          </a>

          <button
            type="button"
            onClick={handleAuthAction}
            className="inline-flex items-center justify-center rounded-xl px-3.5 py-2 sm:px-5 sm:py-2 text-xs sm:text-sm font-bold text-[var(--primary-foreground)] bg-[var(--purple-600)] hover:bg-[var(--purple-700)] shadow-soft transition-all active:scale-[0.98] cursor-pointer font-bengali"
          >
            {isDashboardUser ? "ড্যাশবোর্ড" : "লগইন করুন"}
          </button>
        </nav>
      </div>
    </header>
  );
}
