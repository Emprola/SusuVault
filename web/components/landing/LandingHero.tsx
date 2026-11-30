import Link from "next/link";
import { ArrowDown, ArrowUpRight, ShieldCheck } from "lucide-react";
import { LandingHeroCard } from "./LandingHeroCard";

export function LandingHero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#070D1A] via-[#091124] to-[#0B1326] pb-12 pt-8 text-white sm:pb-16 sm:pt-10 lg:pb-18 lg:pt-12">
      {/* Subtle architectural grid lines & restrained cobalt spotlight */}
      <div aria-hidden="true" className="bg-vault-grid pointer-events-none absolute inset-0" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_75%_35%,rgba(11,77,255,0.2),rgba(56,189,248,0.06)_48%,transparent_75%)]"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10">
          {/* Left column: Hero copy */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#38BDF8]">
              <span aria-hidden="true" className="h-px w-5 bg-[#38BDF8]" />
              A SMARTER WAY TO SAVE TOGETHER
            </div>

            <h1 className="mt-4 text-[36px] font-extrabold leading-[1.06] tracking-[-0.03em] text-white sm:text-[46px] lg:text-[52px] xl:text-[56px]">
              Modern Ajo and Susu{" "}
              <span className="bg-gradient-to-r from-[#38BDF8] to-[#60A5FA] bg-clip-text text-transparent">
                without the treasurer risk.
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-slate-400 sm:text-base lg:text-[17px]">
              Save together with people you trust. SusuVault automates
              contributions and payouts, while transparent rules and built-in
              protections help your savings circle stay accountable.
            </p>

            <div className="mt-7 grid grid-cols-2 gap-3 sm:flex sm:flex-row sm:items-center">
              <Link
                href="/signup"
                className="fintech-press inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0B4DFF] px-4 py-3.5 text-sm font-semibold text-white ring-1 ring-inset ring-white/20 shadow-lg shadow-[#0B4DFF]/30 hover:-translate-y-0.5 hover:bg-[#195BFF] sm:px-6 sm:text-[15px]"
              >
                <span>Start saving together</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>

              <a
                href="#how-it-works"
                className="fintech-press inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.05] px-4 py-3.5 text-sm font-semibold text-white hover:border-white/25 hover:bg-white/[0.09] sm:px-6 sm:text-[15px]"
              >
                <span>See how it works</span>
                <ArrowDown
                  className="h-4 w-4 shrink-0 text-slate-400"
                  aria-hidden="true"
                />
              </a>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-medium text-slate-400">
              <span className="inline-flex items-center gap-1.5 text-slate-300">
                <ShieldCheck
                  className="h-4 w-4 shrink-0 text-[#38BDF8]"
                  aria-hidden="true"
                />
                Smart-contract enforced
              </span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span>Transparent payout order</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span>Automated settlement</span>
            </div>
          </div>

          {/* Right column: High-contrast crisp white Founders Circle card */}
          <div className="lg:col-span-6">
            <LandingHeroCard />
          </div>
        </div>

        {/* Bottom subtle architectural hairline */}
        <div className="mt-10 flex items-center gap-4 border-t border-white/[0.08] pt-5 lg:mt-12">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
            COMMUNITY SAVINGS, MADE CLEARER
          </p>
        </div>
      </div>
    </section>
  );
}
