"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Menu, X } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { useSusu } from "@/lib/susuvaultStore";

const NAV_LINKS = [
  { label: "How it works", href: "#how-it-works" },
  { label: "Protection", href: "#protection" },
  { label: "Circle preview", href: "#preview" },
] as const;

export function LandingNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { state, isHydrating } = useSusu();

  const isAuthenticated =
    !isHydrating && Boolean(state.user.email || state.user.walletAddress);

  return (
    <header className="sticky top-0 z-50 border-b border-[#38BDF8]/10 bg-gradient-to-r from-[#070D1A]/95 via-[#0B1120]/95 to-[#0A1833]/95 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-12">
          <BrandLogo variant="inline" theme="dark" href="/" />

          <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-slate-400 transition-colors duration-200 hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <Link
              href="/dashboard"
              className="fintech-press inline-flex items-center gap-2 rounded-xl bg-[#0B4DFF] px-5 py-2.5 text-sm font-semibold text-white ring-1 ring-inset ring-white/20 shadow-lg shadow-[#0B4DFF]/25 hover:bg-[#195BFF]"
            >
              Go to Dashboard
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="fintech-press rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2 text-sm font-semibold text-slate-200 hover:border-white/25 hover:bg-white/[0.09] hover:text-white"
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                className="fintech-press rounded-xl bg-[#0B4DFF] px-5 py-2 text-sm font-semibold text-white ring-1 ring-inset ring-white/20 shadow-lg shadow-[#0B4DFF]/25 hover:bg-[#195BFF]"
              >
                Create free account
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="landing-mobile-menu"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.05] text-white transition-colors hover:bg-white/10 md:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {mobileOpen && (
        <div
          id="landing-mobile-menu"
          className="border-t border-white/[0.08] bg-[#070D1A] px-5 pb-6 pt-4 shadow-2xl md:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col space-y-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-[15px] font-medium text-slate-300 transition-colors hover:bg-white/[0.06] hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="mt-4 flex flex-col gap-2.5 border-t border-white/[0.08] pt-4">
            {isAuthenticated ? (
              <Link
                href="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="fintech-press inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B4DFF] px-5 py-3 text-sm font-semibold text-white ring-1 ring-inset ring-white/20 hover:bg-[#195BFF]"
              >
                Go to Dashboard
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link
                  href="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="fintech-press block w-full rounded-xl bg-[#0B4DFF] px-5 py-3 text-center text-sm font-semibold text-white ring-1 ring-inset ring-white/20 hover:bg-[#195BFF]"
                >
                  Create free account
                </Link>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="fintech-press block w-full rounded-xl border border-white/15 bg-white/[0.04] px-5 py-3 text-center text-sm font-semibold text-white hover:bg-white/[0.08]"
                >
                  Sign in
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
