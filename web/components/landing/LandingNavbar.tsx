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
  const { state, walletMeta, isHydrating } = useSusu();

  const isAuthenticated =
    !isHydrating &&
    Boolean(walletMeta || state.user.email || state.user.walletAddress);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-12">
          <BrandLogo variant="inline" theme="light" href="/" />

          <nav
            aria-label="Primary"
            className="hidden items-center gap-8 md:flex"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-[15px] font-medium text-slate-600 transition-colors hover:text-[#0B1120]"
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
              className="inline-flex items-center gap-2 rounded-xl bg-[#0B4DFF] px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-[#0B4DFF]/20 transition-colors hover:bg-[#0940D6]"
            >
              Go to Dashboard
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-xl border border-[#0B1120]/25 bg-white px-5 py-3 text-sm font-semibold text-[#0B1120] transition-colors hover:border-[#0B1120]/50 hover:bg-slate-50"
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                className="rounded-xl bg-[#0B1120] px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-slate-900/15 transition-colors hover:bg-[#0B4DFF]"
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
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#0B1120] transition-colors hover:bg-slate-50 md:hidden"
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
          className="border-t border-slate-100 bg-white px-5 pb-6 pt-4 shadow-lg shadow-slate-900/5 md:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col space-y-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-[15px] font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-[#0B1120]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="mt-4 flex flex-col gap-2.5 border-t border-slate-100 pt-4">
            {isAuthenticated ? (
              <Link
                href="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B4DFF] px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-[#0B4DFF]/20 transition-colors hover:bg-[#0940D6]"
              >
                Go to Dashboard
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link
                  href="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="block w-full rounded-xl bg-[#0B4DFF] px-5 py-3 text-center text-sm font-semibold text-white shadow-sm shadow-[#0B4DFF]/20 transition-colors hover:bg-[#0940D6]"
                >
                  Create free account
                </Link>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="block w-full rounded-xl border border-slate-300 px-5 py-3 text-center text-sm font-semibold text-[#0B1120] transition-colors hover:bg-slate-50"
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
