"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, User, Users, Wallet } from "lucide-react";
import { getInitials } from "@/lib/format";
import { useSusu } from "@/lib/susuvaultStore";
import { BrandLogo } from "./BrandLogo";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/circles", label: "Circles", icon: Users },
  { href: "/wallet", label: "Wallet", icon: Wallet },
  { href: "/profile", label: "Profile", icon: User },
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { state, toast } = useSusu();

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);
  const displayName = state.user.name || "SusuVault Member";

  return (
    <div className="relative min-h-screen bg-[#0B1120] text-white">
      {/* Subtle top ambient cobalt wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_65%_45%_at_55%_0%,rgba(11,77,255,0.14),transparent_70%)]"
      />

      {/* Desktop sidebar rail */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-gradient-to-b from-[#0A1833] via-[#09152C] to-[#070D1A] border-r border-[#38BDF8]/10 px-4 py-6 justify-between z-30">
        <div className="space-y-7">
          <div className="px-2 space-y-1.5">
            <BrandLogo variant="inline" theme="dark" href="/dashboard" />
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-slate-500">
              Savings Workspace
            </p>
          </div>

          <nav className="space-y-1" aria-label="Primary navigation">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
              const active = isActive(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`fintech-press relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                    active
                      ? "bg-[#0B4DFF]/15 text-white ring-1 ring-inset ring-[#38BDF8]/25"
                      : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-100"
                  }`}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#38BDF8]"
                    />
                  )}
                  <Icon
                    className={`h-[18px] w-[18px] ${
                      active ? "text-[#38BDF8]" : "text-slate-400"
                    }`}
                    strokeWidth={active ? 2.25 : 1.85}
                  />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-white/[0.07] pt-4">
          <Link
            href="/profile"
            className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-[#111A2E]/90 p-3 ring-1 ring-inset ring-white/[0.04] transition-colors hover:border-white/15"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0B4DFF]/20 font-display text-xs font-bold text-[#38BDF8]">
              {getInitials(displayName)}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">
                {displayName}
              </p>
              <p className="text-[11px] text-slate-400 truncate">
                {state.user.email || "Stellar Testnet"}
              </p>
            </div>
          </Link>
        </div>
      </aside>

      <main className="relative md:pl-64">
        <div className="w-full max-w-[430px] md:max-w-4xl mx-auto px-4 md:px-10 pt-5 pb-28 md:py-8">
          {children}
        </div>
      </main>

      {toast && (
        <div
          role="status"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 rounded-full border border-white/15 bg-[#111A2E]/95 backdrop-blur-md text-white px-5 py-2.5 text-xs font-semibold shadow-2xl ring-1 ring-inset ring-[#38BDF8]/30"
        >
          {toast}
        </div>
      )}

      {/* Frosted mobile bottom dock */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-white/[0.08] bg-[#091020]/90 backdrop-blur-xl px-3 pb-3 pt-2"
      >
        <div className="max-w-[410px] mx-auto grid grid-cols-4 gap-1">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                className={`fintech-press flex flex-col items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-semibold ${
                  active
                    ? "bg-[#0B4DFF]/20 text-[#38BDF8] ring-1 ring-inset ring-[#38BDF8]/30"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={active ? 2.3 : 1.85} />
                <span>{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
