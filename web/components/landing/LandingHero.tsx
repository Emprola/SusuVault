import Link from "next/link";
import { ArrowDown, ArrowUpRight, Check } from "lucide-react";
import { LandingHeroCard } from "./LandingHeroCard";

export function LandingHero() {
  return (
    <section className="relative overflow-hidden bg-[#F8FAFC] pb-10 pt-8 sm:pb-14 sm:pt-10 lg:pb-16 lg:pt-12">
      {/* Subtle radial sky-blue glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_65%_-5%,rgba(56,189,248,0.18),rgba(11,77,255,0.06)_45%,transparent_75%)]"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10">
          {/* Left column: Hero copy */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#0B4DFF]">
              <span
                aria-hidden="true"
                className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#38BDF8]/25"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8]" />
              </span>
              A SMARTER WAY TO SAVE TOGETHER
            </div>

            <h1 className="mt-4 text-[36px] font-extrabold leading-[1.06] tracking-[-0.03em] text-[#0B1120] sm:text-[46px] lg:text-[52px] xl:text-[56px]">
              Modern Ajo and Susu{" "}
              <span className="text-[#0B4DFF]">
                without the treasurer risk.
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-slate-600 sm:text-base lg:text-[17px]">
              Save together with people you trust. SusuVault automates
              contributions and payouts, while transparent rules and built-in
              protections help your savings circle stay accountable.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:flex sm:flex-row sm:items-center">
              <Link
                href="/signup"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0B4DFF] px-4 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#0B4DFF]/25 transition-colors hover:bg-[#0940D6] sm:px-6 sm:text-[15px]"
              >
                <span>Start saving together</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>

              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm font-semibold text-[#0B1120] shadow-xs transition-colors hover:border-slate-300 hover:bg-slate-50 sm:px-6 sm:text-[15px]"
              >
                <span>See how it works</span>
                <ArrowDown
                  className="h-4 w-4 shrink-0 text-slate-500"
                  aria-hidden="true"
                />
              </a>
            </div>

            <p className="mt-6 flex items-center gap-2 text-xs font-medium text-slate-500 sm:text-sm">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[#0B4DFF]">
                <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
              </span>
              Built for trusted savings circles. Powered by transparent rules.
            </p>
          </div>

          {/* Right column: Founders Circle preview card */}
          <div className="lg:col-span-6">
            <LandingHeroCard />
          </div>
        </div>

        {/* Bottom subtle divider label */}
        <div className="mt-10 flex items-center gap-4 border-t border-slate-200/70 pt-5 lg:mt-12">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
            COMMUNITY SAVINGS, MADE CLEARER
          </p>
        </div>
      </div>
    </section>
  );
}
