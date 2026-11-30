import { ArrowLeftRight, ArrowUpRight, Check, Plus } from "lucide-react";

const PAYOUT_ROWS = [
  { order: "1", initial: "D", name: "David", done: true, tone: "bg-blue-100 text-[#0B4DFF]" },
  { order: "2", initial: "A", name: "Ada", done: true, tone: "bg-indigo-100 text-indigo-700" },
  { order: "3", initial: "T", name: "Tunde", done: false, tone: "bg-amber-100 text-amber-800" },
] as const;

export function LandingStepsSection() {
  return (
    <section id="how-it-works" className="scroll-mt-20 bg-white py-20 lg:py-28">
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
            SIMPLE BY DESIGN
          </div>

          <h2 className="mt-4 text-3xl font-extrabold tracking-[-0.025em] text-[#0B1120] sm:text-4xl lg:text-[44px] lg:leading-[1.1]">
            Saving together is{" "}
            <span className="text-[#0B4DFF]">that simple.</span>
          </h2>

          <p className="mt-4 text-[15px] leading-relaxed text-slate-600 sm:text-lg">
            From joining your circle to receiving your payout, SusuVault keeps
            the process organised and transparent.
          </p>
        </div>

        {/* 3-column horizontal grid */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3 lg:mt-16 lg:gap-8">
          {/* Step 01 */}
          <article className="flex flex-col rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm shadow-slate-900/[0.03] sm:p-7">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold tracking-[0.14em] text-[#0B4DFF]">01</span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#0B4DFF]">
                <Plus className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
              </span>
            </div>

            <div className="mt-5 flex h-48 flex-col justify-center rounded-2xl bg-[#F4F7FC] p-4">
              <div className="rounded-xl border border-slate-200/70 bg-white p-3.5 shadow-xs">
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                  <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                  <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                  <span className="ml-1.5 text-[10px] font-semibold text-slate-500">New circle</span>
                </div>
                <div className="mt-2.5 space-y-1.5">
                  <div className="h-1.5 w-3/4 rounded-full bg-slate-100" />
                  <div className="h-1.5 w-1/2 rounded-full bg-slate-100" />
                </div>
                <div className="mt-3 rounded-lg border border-slate-200 px-2.5 py-2">
                  <p className="text-[9px] text-slate-400">Circle name</p>
                  <p className="text-xs font-semibold text-[#0B1120]">My Savings Circle</p>
                </div>
                <div className="mt-2.5 rounded-lg bg-[#0B4DFF] py-2 text-center text-[11px] font-semibold text-white">
                  Create circle
                </div>
              </div>
            </div>

            <h3 className="mt-6 text-lg font-bold text-[#0B1120]">Create or join a circle</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Start your own savings circle or accept an invitation to join one with people you trust.
            </p>
          </article>

          {/* Step 02 */}
          <article className="flex flex-col rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm shadow-slate-900/[0.03] sm:p-7">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold tracking-[0.14em] text-[#0B4DFF]">02</span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#0B4DFF]">
                <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>

            <div className="mt-5 flex h-48 flex-col justify-center rounded-2xl bg-[#F4F7FC] p-4">
              <div className="rounded-xl border border-slate-200/70 bg-white p-3.5 shadow-xs">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-[#0B1120]">Payout order</p>
                  <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[9px] font-semibold text-[#0B4DFF]">
                    In review
                  </span>
                </div>
                <ul className="mt-3 space-y-2">
                  {PAYOUT_ROWS.map((row) => (
                    <li key={row.order} className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2">
                        <span className="w-3 text-[11px] font-semibold text-slate-400">{row.order}</span>
                        <span className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold ${row.tone}`}>
                          {row.initial}
                        </span>
                        <span className={row.done ? "font-medium text-[#0B1120]" : "rounded bg-sky-100 px-1.5 py-0.5 font-semibold text-[#0B4DFF]"}>
                          {row.name}
                        </span>
                      </span>
                      {row.done ? (
                        <Check className="h-3.5 w-3.5 text-slate-400" strokeWidth={2.5} aria-hidden="true" />
                      ) : (
                        <span className="text-[11px] tracking-widest text-slate-400">···</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <h3 className="mt-6 text-lg font-bold text-[#0B1120]">Agree, contribute and stay on track</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Submit your payout preferences, agree on the payout order and make contributions according to your circle&apos;s schedule.
            </p>
          </article>

          {/* Step 03 */}
          <article className="flex flex-col rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm shadow-slate-900/[0.03] sm:p-7">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold tracking-[0.14em] text-[#0B4DFF]">03</span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#0B4DFF]">
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>

            <div className="mt-5 flex h-48 flex-col justify-center rounded-2xl bg-[#F4F7FC] p-4">
              <div className="rounded-xl border border-slate-200/70 bg-white p-4 text-center shadow-xs">
                <span className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100/80 text-emerald-600">
                  <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
                </span>
                <p className="mt-2.5 text-[9px] font-bold uppercase tracking-[0.14em] text-emerald-600">
                  PAYOUT COMPLETE
                </p>
                <p className="mt-0.5 text-xl font-extrabold tracking-tight text-[#0B1120]">₦300,000</p>
                <p className="mt-0.5 text-[10px] text-slate-400">Received by Ada N.</p>
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-[10px]">
                  <span className="text-slate-400">Circle payout</span>
                  <span className="font-bold text-emerald-600">Confirmed</span>
                </div>
              </div>
            </div>

            <h3 className="mt-6 text-lg font-bold text-[#0B1120]">Receive your payout</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              When the round&apos;s contributions and contract conditions are satisfied, the agreed recipient receives the pooled funds.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
