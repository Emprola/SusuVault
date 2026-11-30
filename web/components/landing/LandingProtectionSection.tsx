import { Check, Info, ShieldCheck, Wallet } from "lucide-react";

export function LandingProtectionSection() {
  return (
    <section
      id="protection"
      className="relative scroll-mt-16 overflow-hidden bg-[#0B1120] py-20 text-white lg:py-28"
    >
      <div aria-hidden="true" className="bg-vault-grid pointer-events-none absolute inset-0" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(11,77,255,0.16),transparent_70%)]"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        {/* Centered header */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#38BDF8]">
            PROTECTION BY DESIGN
          </p>

          <h2 className="mt-4 text-3xl font-extrabold tracking-[-0.03em] text-white sm:text-4xl lg:text-[44px] lg:leading-[1.08]">
            Built-in protection.
            <br />
            <span className="text-[#38BDF8]">Greater peace of mind.</span>
          </h2>

          <p className="mt-4 text-[15px] leading-relaxed text-slate-400 sm:text-lg">
            Every savings circle operates with agreed rules and financial
            safeguards designed to help members fulfil their commitments.
          </p>
        </div>

        {/* 2-column side-by-side equal-height protection cards */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:mt-16 lg:gap-8">
          {/* Card 1: Security Deposit */}
          <article className="flex flex-col justify-between rounded-3xl border border-[#38BDF8]/20 bg-gradient-to-br from-[#111A2E] to-[#13213C] p-7 text-white shadow-[0_20px_50px_-20px_rgba(0,0,0,0.55)] sm:p-9">
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#38BDF8]/20 bg-[#38BDF8]/10 text-[#38BDF8]">
                  <ShieldCheck className="h-6 w-6" aria-hidden="true" />
                </span>
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                  01 / SECURITY DEPOSIT
                </span>
              </div>

              <h3 className="mt-7 text-2xl font-extrabold tracking-[-0.025em] text-white sm:text-[26px]">
                A buffer for unexpected delays.
              </h3>

              <p className="mt-3.5 text-[15px] leading-relaxed text-slate-300 sm:text-base">
                Members may be required to provide a security deposit that
                serves as a financial buffer when a contribution is late or
                missed. Its amount and release conditions are established by the
                circle&apos;s agreed rules.
              </p>
            </div>

            <div className="mt-8 flex items-center gap-2 border-t border-white/10 pt-5 text-xs font-semibold text-slate-300 sm:text-sm">
              <Check
                className="h-4 w-4 shrink-0 text-[#38BDF8]"
                strokeWidth={2.5}
                aria-hidden="true"
              />
              Agreed before the circle becomes active
            </div>
          </article>

          {/* Card 2: Payout Holdback (Carbon Navy with Sky Accent Edge) */}
          <article className="flex flex-col justify-between rounded-3xl border border-white/10 border-t-2 border-t-[#38BDF8] bg-[#101A2F] p-7 text-white ring-1 ring-inset ring-white/[0.05] shadow-[0_20px_50px_-20px_rgba(0,0,0,0.55)] sm:p-9">
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-[#16233E] text-[#38BDF8]">
                  <Wallet className="h-6 w-6" aria-hidden="true" />
                </span>
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                  02 / PAYOUT HOLDBACK
                </span>
              </div>

              <h3 className="mt-7 text-2xl font-extrabold tracking-[-0.025em] text-white sm:text-[26px]">
                Protection that follows your payout.
              </h3>

              <p className="mt-3.5 text-[15px] leading-relaxed text-slate-300 sm:text-base">
                When a member receives an early payout, an agreed portion may be
                held back until their remaining contribution obligations are
                fulfilled. This helps reduce the risk of later missed payments
                affecting the circle.
              </p>
            </div>

            <div className="mt-8 flex items-center gap-2 border-t border-white/10 pt-5 text-xs font-semibold text-slate-300 sm:text-sm">
              <Check
                className="h-4 w-4 shrink-0 text-[#38BDF8]"
                strokeWidth={2.5}
                aria-hidden="true"
              />
              Released according to agreed conditions
            </div>
          </article>
        </div>

        {/* Clean architectural disclaimer bar */}
        <div className="mx-auto mt-8 flex max-w-3xl items-start justify-center gap-2.5 rounded-2xl border border-white/[0.08] bg-white/[0.03] px-5 py-3.5 text-xs leading-relaxed text-slate-400 sm:items-center sm:text-sm">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8] sm:mt-0"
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
