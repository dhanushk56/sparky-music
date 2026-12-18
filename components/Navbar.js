"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect, useRef } from "react";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/commands", label: "Commands" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/premium", label: "Premium" },
  { href: "/reviews", label: "Reviews" },
  { href: "/partners", label: "Partners" },
];

const LEGAL_LINKS = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/support", label: "Support" },
];

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [legalOpen, setLegalOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const pathname = usePathname();
  const menuRef = useRef(null);
  const buttonRef = useRef(null);
  const legalRef = useRef(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((data) => setUser(data.user || null))
      .catch(() => setUser(null))
      .finally(() => setLoadingUser(false));
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setLegalOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!legalOpen) return;

    const handlePointerDown = (event) => {
      if (legalRef.current?.contains(event.target)) return;
      setLegalOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [legalOpen]);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handlePointerDown = (event) => {
      const target = event.target;
      if (menuRef.current?.contains(target) || buttonRef.current?.contains(target)) return;
      setMobileMenuOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [mobileMenuOpen]);

  return (
    <nav className="fixed top-0 inset-x-0 z-[70] px-4 sm:px-6 lg:px-8 pt-4">
      <div className="mx-auto max-w-[1240px]">
        <div className="relative rounded-[26px] glass-nav">
          <div className="pointer-events-none absolute inset-0 rounded-[26px] bg-[radial-gradient(circle_at_15%_10%,rgba(183,168,214,0.09),transparent_44%),radial-gradient(circle_at_86%_120%,rgba(140,122,180,0.06),transparent_52%)]"></div>
          <div className="relative h-[66px] px-4 sm:px-6 flex items-center justify-between">
            <Link className="flex items-center gap-2.5 min-w-0" href="/" onClick={() => setMobileMenuOpen(false)}>
              <div className="logo-emblem h-[34px] w-[34px] rounded-full flex items-center justify-center font-orbitron font-black text-lg">
                S
              </div>
              <span className="text-[#f0ecf5] font-orbitron font-bold tracking-tight text-[22px] leading-none">
                Sparky Music
              </span>
            </Link>

            <div className="hidden lg:flex items-center gap-1.5">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  className="px-4 py-2 rounded-xl text-sm font-semibold transition-colors duration-300 text-[#c9c4d4] hover:text-[#f4f0f9] hover:bg-white/[0.05]"
                  href={link.href}
                >
                  {link.label}
                </Link>
              ))}
              <div ref={legalRef} className="relative">
                <button
                  type="button"
                  onClick={() => setLegalOpen((v) => !v)}
                  aria-expanded={legalOpen}
                  aria-haspopup="menu"
                  className="flex items-center gap-1 px-4 py-2 rounded-xl text-sm font-semibold transition-colors duration-300 text-[#c9c4d4] hover:text-[#f4f0f9] hover:bg-white/[0.05]"
                >
                  Legal
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${legalOpen ? "rotate-180" : ""}`}
                    aria-hidden="true"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>
                <div
                  role="menu"
                  className={`absolute right-0 top-full z-20 mt-2 w-44 rounded-2xl border border-white/10 bg-[#16131f] p-2 shadow-[0_12px_36px_rgba(0,0,0,0.32)] transition-all duration-200 ${legalOpen ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0 pointer-events-none"}`}
                >
                  {LEGAL_LINKS.map((link) => (
                    <Link
                      key={link.href}
                      role="menuitem"
                      className="block px-4 py-2 rounded-xl text-sm font-semibold text-[#c9c4d4] hover:text-[#f4f0f9] hover:bg-white/[0.05] transition-colors duration-200"
                      href={link.href}
                      onClick={() => setLegalOpen(false)}
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <div className="hidden lg:block">
                <AccountControl user={user} loading={loadingUser} />
              </div>
              <button
                ref={buttonRef}
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="lg:hidden h-9 w-9 sm:h-10 sm:w-10 rounded-xl border border-white/10 bg-white/[0.04] text-[#ece8f2] flex items-center justify-center hover:bg-white/[0.07] transition-colors duration-300"
                aria-label="Toggle menu"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 transition-transform duration-300" style={{ transform: mobileMenuOpen ? "rotate(90deg)" : "rotate(0deg)" }}>
                  {mobileMenuOpen ? (
                    <path d="M18 6 6 18 M6 6l12 12" />
                  ) : (
                    <path d="M4 5h16 M4 12h16 M4 19h16" />
                  )}
                </svg>
              </button>
            </div>
          </div>

          <div
            ref={menuRef}
            className="lg:hidden absolute top-full left-0 right-0 mt-2 rounded-[26px] bg-[#16131f] border border-white/10 shadow-[0_12px_36px_rgba(0,0,0,0.32)] overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              maxHeight: mobileMenuOpen ? "760px" : "0px",
              opacity: mobileMenuOpen ? 1 : 0,
              transform: mobileMenuOpen ? "translateY(0)" : "translateY(-8px)",
              pointerEvents: mobileMenuOpen ? "auto" : "none",
            }}
          >
            <div className="p-4 flex flex-col gap-2">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  className="px-4 py-2 rounded-xl text-sm font-semibold hover:bg-white/[0.05] transition-colors duration-300"
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              <div className="mt-1 border-t border-white/10 pt-2">
                <p className="px-4 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#8a8499]">
                  Legal
                </p>
                {LEGAL_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    className="block px-4 py-2 rounded-xl text-sm font-semibold hover:bg-white/[0.05] transition-colors duration-300"
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
              <div className="mt-2">
                <AccountControl user={user} loading={loadingUser} mobile onNavigate={() => setMobileMenuOpen(false)} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}

function AccountControl({ user, loading, mobile = false, onNavigate }) {
  if (loading) {
    return (
      <div
        className={`${mobile ? "w-full" : ""} h-10 w-24 rounded-xl bg-white/5 animate-pulse`}
      />
    );
  }

  if (!user) {
    return (
      <Link
        className={`${mobile ? "flex w-full" : "inline-flex"} items-center justify-center rounded-xl bg-gold-primary px-5 py-2.5 text-sm font-semibold text-[#1c1726] shadow-[0_6px_20px_rgba(140,122,180,0.22)] hover:bg-gold-primary/90 hover:-translate-y-px transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]`}
        href="/login"
        onClick={onNavigate}
      >
        Login
      </Link>
    );
  }

  return (
    <div className={`flex items-center gap-2 ${mobile ? "w-full flex-wrap" : ""}`}>
      <img
        src={user.avatar}
        alt=""
        className="h-8 w-8 rounded-full border border-white/15"
      />
      <span className="text-[#ece8f2] text-sm font-semibold truncate max-w-[110px]">
        {user.username}
      </span>
      <a
        href="/api/auth/logout"
        onClick={onNavigate}
        className="ml-auto text-xs font-semibold text-[#a9a3b7] hover:text-[#ece8f2] transition-colors duration-300 px-3 py-1.5 rounded-lg hover:bg-white/[0.05]"
      >
        Logout
      </a>
    </div>
  );
}
