import { Info, ShieldCheck, Wallet } from "lucide-react";

export function LandingProtectionSection() {
  return (
    <section
      id="protection"
      className="scroll-mt-20 border-y border-slate-100 bg-[#F8FAFC] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        {/* Centered header */}
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#0B4DFF]">
            <span
              aria-hidden="true"
              className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#38BDF8]/25"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8]" />
            </span>
            PROTECTION BY DESIGN
          </div>

          <h2 className="mt-4 text-3xl font-extrabold tracking-[-0.025em] text-[#0B1120] sm:text-4xl lg:text-[44px] lg:leading-[1.1]">
            Built-in protection.
            <br />
            <span className="text-[#0B4DFF]">Greater peace of mind.</span>
          </h2>

          <p className="mt-4 text-[15px] leading-relaxed text-slate-600 sm:text-lg">
            Every savings circle operates with agreed rules and financial
            safeguards designed to help members fulfil their commitments.
          </p>
        </div>

        {/* 2-column side-by-side equal-height protection cards */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:mt-16 lg:gap-8">
          {/* Card 1: Security Deposit (Crisp White) */}
          <article className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-7 shadow-sm shadow-slate-900/[0.04] sm:p-9">
            <div>
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-[#0B4DFF]">
                <ShieldCheck className="h-6 w-6" aria-hidden="true" />
              </span>

              <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
                01 / SECURITY DEPOSIT
              </p>

              <h3 className="mt-2.5 text-2xl font-extrabold tracking-tight text-[#0B1120] sm:text-[26px]">
                A buffer for unexpected delays.
              </h3>

              <p className="mt-3.5 text-[15px] leading-relaxed text-slate-600 sm:text-base">
                Members may be required to provide a security deposit that
                serves as a financial buffer when a contribution is late or
                missed. Its amount and release conditions are established by the
                circle&apos;s agreed rules.
              </p>
            </div>

            <div className="mt-8 flex items-center gap-2.5 border-t border-slate-100 pt-5 text-xs font-semibold text-slate-500 sm:text-sm">
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full bg-[#38BDF8]"
              />
              Agreed before the circle becomes active
            </div>
          </article>

          {/* Card 2: Payout Holdback (Deep Ink Navy) */}
          <article className="flex flex-col justify-between rounded-3xl border border-white/10 bg-[#0B1120] p-7 text-white shadow-xl shadow-slate-900/15 sm:p-9">
            <div>
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#16223A] text-[#38BDF8]">
                <Wallet className="h-6 w-6" aria-hidden="true" />
              </span>

              <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
                02 / PAYOUT HOLDBACK
              </p>

              <h3 className="mt-2.5 text-2xl font-extrabold tracking-tight text-white sm:text-[26px]">
                Protection that follows your payout.
              </h3>

              <p className="mt-3.5 text-[15px] leading-relaxed text-slate-300 sm:text-base">
                When a member receives an early payout, an agreed portion may be
                held back until their remaining contribution obligations are
                fulfilled. This helps reduce the risk of later missed payments
                affecting the circle.
              </p>
            </div>

            <div className="mt-8 flex items-center gap-2.5 border-t border-white/10 pt-5 text-xs font-semibold text-slate-300 sm:text-sm">
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full bg-[#38BDF8]"
              />
              Released according to agreed conditions
            </div>
          </article>
        </div>

        {/* Clean info disclaimer bar */}
        <div className="mx-auto mt-8 flex max-w-3xl items-start justify-center gap-2.5 px-2 text-xs leading-relaxed text-slate-500 sm:items-center sm:text-sm">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-[#0B4DFF] sm:mt-0"
            aria-hidden="true"
          />
          <p>
            Protection rules are transparent and agreed upon before a circle
            becomes active. They help manage risk but cannot eliminate every
            possibility of default.
          </p>
        </div>
      </div>
    </section>
  );
}
