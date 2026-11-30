import { ArrowUpRight, Calendar, Check } from "lucide-react";

const CIRCLE_MEMBERS = [
  { initial: "D", paid: true },
  { initial: "A", paid: true },
  { initial: "T", paid: true },
  { initial: "M", paid: true },
  { initial: "S", paid: true },
  { initial: "J", paid: false },
] as const;

export function LandingSyncSection() {
  return (
    <section
      id="preview"
      className="relative scroll-mt-20 overflow-hidden bg-[#0B1120] py-20 text-white lg:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_55%_at_25%_30%,rgba(56,189,248,0.14),rgba(11,77,255,0.08)_45%,transparent_75%)]"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left column: Copy */}
          <div className="lg:col-span-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#38BDF8]">
              YOUR CIRCLE, IN SYNC
            </p>

            <h2 className="mt-4 text-3xl font-extrabold tracking-[-0.025em] text-white sm:text-4xl lg:text-[44px] lg:leading-[1.1]">
              Your savings circle.
              <br />
              <span className="text-[#38BDF8]">All in sync.</span>
            </h2>

            <p className="mt-4 text-[15px] leading-relaxed text-slate-300 sm:text-lg">
              Keep track of contributions, upcoming payouts and circle progress,
              all in one place. Everyone knows what is due, what has been paid
              and whose turn is next.
            </p>

            <a
              href="#how-it-works"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-[#38BDF8] transition-colors hover:text-sky-300"
            >
              Explore how it works
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          {/* Right column: Elevated dark-framed Founders Savings Circle preview */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-4 shadow-2xl shadow-black/30 backdrop-blur-xs sm:p-6">
              {/* Preview header */}
              <div className="mb-3.5 flex items-center justify-between px-1 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                <span className="text-slate-300">PRODUCT PREVIEW</span>
                <span>ILLUSTRATIVE DATA</span>
              </div>

              {/* Inner crisp white card */}
              <div className="space-y-5 rounded-2xl border border-slate-200/70 bg-white p-5 text-[#0B1120] shadow-lg sm:p-6">
                {/* Circle identity */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-sm font-bold text-[#0B4DFF]">
                      FC
                    </span>
                    <div>
                      <h3 className="text-base font-bold text-[#0B1120] sm:text-lg">
                        Founders Savings Circle
                      </h3>
                      <p className="text-xs text-slate-500">
                        Monthly · Created by David
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Active
                  </span>
                </div>

                {/* Pool per round + Members */}
                <div className="flex items-end justify-between gap-4 border-b border-slate-100 pb-5">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                      POOL PER ROUND
                    </p>
                    <p className="mt-1 text-3xl font-extrabold tracking-tight text-[#0B1120] sm:text-[34px]">
                      ₦300,000
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-extrabold text-[#0B1120]">6/6</p>
                    <p className="text-xs text-slate-500">Members</p>
                  </div>
                </div>

                {/* Contribution + Current round */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-slate-400">Contribution</p>
                    <p className="mt-1 text-sm font-bold text-[#0B1120] sm:text-base">
                      ₦50,000{" "}
                      <span className="text-xs font-normal text-slate-400">
                        / member
                      </span>
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Current round</p>
                    <p className="mt-1 text-sm font-bold text-[#0B1120] sm:text-base">
                      Round 3{" "}
                      <span className="text-xs font-normal text-slate-400">
                        of 6
                      </span>
                    </p>
                  </div>
                </div>

                {/* Circle progress inner box */}
                <div className="rounded-xl bg-[#F8FAFC] p-3.5 sm:p-4">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-[#0B1120]">Circle progress</span>
                    <span className="text-[#0B4DFF]">50%</span>
                  </div>
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200/70">
                    <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-[#38BDF8] to-[#0B4DFF]" />
                  </div>
                </div>

                {/* Contribution status */}
                <div className="flex flex-col justify-between gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs font-bold text-[#0B1120]">
                      Contribution status
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      5 of 6 members have contributed
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {CIRCLE_MEMBERS.map((member) => (
                      <span
                        key={member.initial}
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                          member.paid
                            ? "bg-sky-100 text-[#0B4DFF]"
                            : "border border-slate-200 bg-slate-100 text-slate-400"
                        }`}
                      >
                        {member.initial}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Upcoming payout */}
                <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#0B4DFF]">
                      <Calendar className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                        UPCOMING PAYOUT
                      </p>
                      <p className="text-sm font-bold text-[#0B1120]">
                        December 15
                      </p>
                    </div>
                  </div>

                  <span className="rounded-lg bg-blue-50 px-3 py-1 text-xs font-semibold text-[#0B4DFF]">
                    Round 3
                  </span>
                </div>
              </div>

              {/* Bottom caption inside frame */}
              <p className="mt-3.5 flex items-center gap-2 px-1 text-xs font-medium text-slate-300">
                <Check
                  className="h-3.5 w-3.5 shrink-0 text-emerald-400"
                  strokeWidth={2.75}
                  aria-hidden="true"
                />
                A clear view of the circle, from contributions to payout.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
