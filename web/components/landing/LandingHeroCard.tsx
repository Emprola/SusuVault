import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

const HERO_AVATARS = [
  { label: "D", className: "bg-amber-100 text-amber-800" },
  { label: "A", className: "bg-sky-100 text-sky-700" },
  { label: "T", className: "bg-rose-100 text-rose-700" },
  { label: "+3", className: "bg-indigo-100 text-indigo-700" },
] as const;

export function LandingHeroCard() {
  return (
    <div className="relative mx-auto w-full max-w-[490px] pb-4 pt-4 sm:pb-6 sm:pt-7 lg:ml-auto lg:mr-0">
      {/* Restrained cobalt ambient light behind the crisp white card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 rounded-[40px] bg-[radial-gradient(circle_at_50%_45%,rgba(11,77,255,0.28),rgba(56,189,248,0.12)_48%,transparent_72%)] blur-2xl"
      />

      {/* Floating top-right verification pill — clear of card text */}
      <div className="relative z-20 mb-3 ml-auto flex w-fit items-center gap-2.5 rounded-2xl border border-[#0B4DFF]/10 bg-[#F7F9FF] px-3.5 py-2 text-[#0B1120] shadow-[0_14px_30px_-10px_rgba(0,0,0,0.45)] sm:absolute sm:-right-3 sm:top-0 sm:mb-0">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#0B4DFF]">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
        </span>
        <div>
          <p className="text-xs font-bold leading-tight text-[#0B1120]">
            Automated payouts
          </p>
          <p className="text-[11px] leading-tight text-slate-500">
            Clear rules, every round
          </p>
        </div>
      </div>

      {/* Main crisp white Founders Circle card */}
      <div className="relative z-10 rounded-3xl border border-[#0B4DFF]/10 bg-[#F7F9FF] p-5 text-[#0B1120] shadow-[0_24px_60px_-15px_rgba(0,0,0,0.55)] ring-1 ring-[#38BDF8]/10 sm:p-7">
        {/* Top brand bar */}
        <div className="flex items-center justify-between gap-2">
          <BrandLogo variant="inline" theme="light" size="sm" />
          <span className="rounded-full border border-emerald-200/80 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
            Active cycle
          </span>
        </div>

        {/* Circle title & avatars */}
        <div className="mt-5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              YOUR SAVINGS CIRCLE
            </p>
            <p className="mt-0.5 truncate font-display text-lg font-bold tracking-[-0.02em] text-[#0B1120] sm:text-xl">
              Founders Circle
            </p>
          </div>

          <div className="flex shrink-0 -space-x-1.5">
            {HERO_AVATARS.map((avatar) => (
              <span
                key={avatar.label}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ring-2 ring-white ${avatar.className}`}
              >
                {avatar.label}
              </span>
            ))}
          </div>
        </div>

        {/* Pool summary ledger box */}
        <div className="mt-5 rounded-2xl border border-slate-200/70 bg-[#F8FAFC] p-4 sm:p-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
            POOL PER ROUND
          </p>
          <p className="mt-1 font-display text-3xl font-extrabold tracking-[-0.03em] text-[#0B1120] tabular-nums sm:text-[34px]">
            ₦300,000
            <span className="text-lg font-bold text-slate-400">.00</span>
          </p>
          <p className="mt-1 text-xs font-medium text-slate-500 tabular-nums">
            6 members · ₦50,000 each
          </p>
        </div>

        {/* Round progress */}
        <div className="mt-5">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-slate-500">Round progress</span>
            <span className="font-bold text-[#0B1120] tabular-nums">3 of 6</span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-[#0B4DFF] to-[#38BDF8]" />
          </div>
        </div>

        {/* 2-column ledger footer */}
        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
              CONTRIBUTIONS
            </p>
            <p className="mt-1 text-lg font-bold text-[#0B1120] tabular-nums">
              5<span className="text-sm font-medium text-slate-400"> / 6</span>
            </p>
            <p className="mt-0.5 text-xs font-semibold text-emerald-600 tabular-nums">
              5 received
            </p>
          </div>

          <div className="border-l border-slate-100 pl-3 sm:pl-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
              NEXT PAYOUT
            </p>
            <p className="mt-1 text-lg font-bold text-[#0B1120] tabular-nums">
              Dec 15
            </p>
            <p className="mt-0.5 text-xs text-slate-500">Round 3 recipient</p>
          </div>
        </div>

        {/* Clean integrated ledger footer row */}
        <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/80 px-3.5 py-2.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0B1120] font-mono text-[11px] font-bold text-white">
              N
            </span>
            <div>
              <p className="text-xs font-bold leading-tight text-[#0B1120]">
                Your turn is tracked
              </p>
              <p className="text-[11px] leading-tight text-slate-500">
                Every member, one payout
              </p>
            </div>
          </div>
          <ArrowUpRight className="h-4 w-4 text-[#0B4DFF]" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
