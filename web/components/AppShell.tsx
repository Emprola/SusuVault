"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FlaskConical, Home, User, Users, Wallet } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { useSusu } from "@/lib/susuvaultStore";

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

  return (
    <div className="min-h-screen bg-[#0B1120] text-white">
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-[#070C18] border-r border-slate-800/80 px-5 py-6 justify-between z-30">
        <div className="space-y-8">
          <BrandLogo variant="inline" href="/dashboard" />
          <nav className="space-y-1.5" aria-label="Primary navigation">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
              const active = isActive(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-3 rounded-full px-4 py-3 text-sm font-semibold transition-colors ${
                    active
                      ? "bg-[#38BDF8] text-[#0B1120]"
                      : "text-slate-300 hover:bg-slate-800/60 hover:text-white"
                  }`}
                >
                  <Icon
                    className="h-5 w-5"
                    strokeWidth={active ? 2.4 : 1.9}
                  />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 border-t border-slate-800/80 pt-4">
          <Link
            href="/contract-check"
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#38BDF8] hover:bg-slate-800/60 transition-colors"
          >
            <FlaskConical className="h-4 w-4" />
            <span>Testnet Contract Check</span>
          </Link>
          <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-3">
            <p className="text-sm font-semibold text-white truncate">
              {state.user.name}
            </p>
            <p className="text-xs text-slate-400 truncate">{state.user.email}</p>
          </div>
        </div>
      </aside>

      <main className="md:pl-64">
        <div className="w-full max-w-[430px] md:max-w-4xl mx-auto px-4 md:px-10 pt-5 pb-28 md:py-8">
          {children}
        </div>
      </main>

      {toast && (
        <div
          role="status"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 rounded-full bg-white text-[#0B1120] px-5 py-2.5 text-xs font-semibold shadow-xl border border-[#38BDF8]/40"
        >
          {toast}
        </div>
      )}

      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-3 inset-x-0 z-40 px-4"
      >
        <div className="max-w-[400px] mx-auto rounded-full bg-[#060B16]/95 backdrop-blur border border-slate-800/90 px-2 py-2 grid grid-cols-4 gap-1 shadow-2xl">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-full py-2 text-[11px] font-semibold transition-colors ${
                  active
                    ? "bg-[#38BDF8] text-[#0B1120]"
                    : "text-[#38BDF8] hover:text-white"
                }`}
              >
                <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 1.9} />
                <span>{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
