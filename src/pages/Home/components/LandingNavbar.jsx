import { LayoutDashboard, LogIn, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useUserContext } from "../../../context/UserContext";
import { NAV_LINKS } from "../data/landingContent";

export default function LandingNavbar({ onLogin }) {
  const [open, setOpen] = useState(false);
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

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const go = (href) => {
    setOpen(false);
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

        <nav className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((link) => {
            const isActiveRoute =
              link.href.startsWith("/") && pathname === link.href;
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  go(link.href);
                }}
                className={`rounded-lg px-3 py-2 text-sm font-semibold transition font-bengali ${
                  isActiveRoute
                    ? "text-purple-800 bg-purple-50"
                    : "text-muted-foreground hover:text-purple-800 hover:bg-purple-50"
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          <button
            type="button"
            onClick={handleAuthAction}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-5 py-2 text-sm font-bold text-white shadow-soft transition-all hover:opacity-95 active:scale-[0.98] cursor-pointer font-bengali bg-[var(--purple-600)] hover:bg-[var(--purple-700)]"
          >
            {isDashboardUser ? (
              <>
                <LayoutDashboard className="size-4" />
                <span>ড্যাশবোর্ড</span>
              </>
            ) : (
              <>
                <LogIn className="size-4" />
                <span>লগইন</span>
              </>
            )}
          </button>
        </div>

        <button
          type="button"
          className="lg:hidden inline-flex size-11 items-center justify-center rounded-xl landing-glass-chip text-foreground cursor-pointer"
          aria-expanded={open}
          aria-label={open ? "মেনু বন্ধ" : "মেনু খুলুন"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open && (
        <div
          className="lg:hidden border-t border-slate-200/80 bg-white/95 backdrop-blur-2xl px-4 py-4 space-y-1 max-h-[calc(100dvh-3.5rem)] overflow-y-auto shadow-xl"
          style={{
            backdropFilter: "blur(24px) saturate(180%)",
            WebkitBackdropFilter: "blur(24px) saturate(180%)",
          }}
        >
          {NAV_LINKS.map((link) => {
            const isActiveRoute =
              link.href.startsWith("/") && pathname === link.href;
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  go(link.href);
                }}
                className={`block rounded-xl px-3 py-3 text-sm font-bold font-bengali ${
                  isActiveRoute
                    ? "bg-purple-50 text-purple-800"
                    : "text-foreground hover:bg-purple-50"
                }`}
              >
                {link.label}
              </a>
            );
          })}
          <div className="pt-3 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                handleAuthAction();
              }}
              className="w-full min-h-11 inline-flex items-center justify-center gap-2 rounded-xl text-sm font-bold text-white font-bengali cursor-pointer bg-[var(--purple-600)] hover:bg-[var(--purple-700)]"
            >
              {isDashboardUser ? (
                <>
                  <LayoutDashboard className="size-4" />
                  <span>ড্যাশবোর্ড</span>
                </>
              ) : (
                <>
                  <LogIn className="size-4" />
                  <span>লগইন</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
