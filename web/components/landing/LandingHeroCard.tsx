import { ArrowUpRight } from "lucide-react";

const HERO_AVATARS = [
  { label: "D", className: "bg-amber-100 text-amber-800" },
  { label: "A", className: "bg-sky-100 text-sky-700" },
  { label: "T", className: "bg-rose-100 text-rose-700" },
  { label: "+3", className: "bg-indigo-100 text-indigo-700" },
] as const;

export function LandingHeroCard() {
  return (
    <div className="relative mx-auto w-full max-w-[490px] pb-7 pt-5 sm:pb-9 sm:pt-7 lg:ml-auto lg:mr-0">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-[36px] bg-gradient-to-tr from-[#0B4DFF]/10 via-sky-300/15 to-transparent blur-2xl"
      />

      {/* Floating top-right status pill */}
      <div className="relative z-20 mb-3 ml-auto flex w-fit items-center gap-2.5 rounded-2xl border border-slate-200/80 bg-white/95 px-3.5 py-2.5 shadow-lg shadow-slate-900/[0.06] backdrop-blur sm:absolute sm:-right-3 sm:top-0 sm:mb-0">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#0B4DFF]">
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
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

      {/* Main Founders Circle preview card */}
      <div className="relative z-10 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xl shadow-slate-900/[0.06] sm:p-7">
        {/* Top brand bar */}
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#0B1120]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo-dark.png"
              alt="SusuVault mark"
              className="h-full w-full scale-[2.05] object-cover object-[50%_38%]"
            />
          </span>
          <span className="text-sm font-bold tracking-tight text-[#0B1120]">
            SusuVault
          </span>
        </div>

        {/* Circle title & avatars */}
        <div className="mt-5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              YOUR SAVINGS CIRCLE
            </p>
            <p className="mt-0.5 truncate text-lg font-bold text-[#0B1120] sm:text-xl">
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

        {/* Pool summary box */}
        <div className="mt-5 rounded-2xl border border-slate-100 bg-[#F4F7FC] p-4 sm:p-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
            POOL PER ROUND
          </p>
          <p className="mt-1 text-3xl font-extrabold tracking-tight text-[#0B1120] sm:text-[34px]">
            ₦300,000
          </p>
          <p className="mt-1 text-xs font-medium text-slate-500">
            6 members · ₦50,000 each
          </p>
        </div>

        {/* Round progress */}
        <div className="mt-5">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-slate-500">Round progress</span>
            <span className="font-bold text-[#0B1120]">3 of 6</span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-[#38BDF8] to-[#0B4DFF]" />
          </div>
        </div>

        {/* 2-column footer */}
        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
              CONTRIBUTIONS
            </p>
            <p className="mt-1 text-lg font-bold text-[#0B1120]">
              5<span className="text-sm font-medium text-slate-400"> / 6</span>
            </p>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-emerald-600">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />5
              received
            </p>
          </div>

          <div className="border-l border-slate-100 pl-3 sm:pl-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
              NEXT PAYOUT
            </p>
            <p className="mt-1 text-lg font-bold text-[#0B1120]">Dec 15</p>
            <p className="mt-0.5 text-xs text-slate-500">Round 3 recipient</p>
          </div>
        </div>

        {/* Bottom recorded strip */}
        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs text-slate-400">
          <span className="pl-0 sm:pl-44">All rules recorded</span>
          <ArrowUpRight className="h-3.5 w-3.5 text-[#0B4DFF]" aria-hidden="true" />
        </div>
      </div>

      {/* Single clean floating bottom-left pill */}
      <div className="relative z-20 mt-3 flex w-fit items-center gap-2.5 rounded-2xl border border-slate-200/80 bg-white/95 px-3.5 py-2.5 shadow-lg shadow-slate-900/[0.06] backdrop-blur sm:absolute sm:-left-4 sm:bottom-0 sm:mt-0">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#0B1120] text-xs font-bold text-white">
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
    </div>
  );
}
