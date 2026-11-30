import Link from "next/link";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { formatNaira, padCount } from "@/lib/format";

interface DashboardHeroCardProps {
  totalActiveSavings: number;
  walletBalance: number;
  activeCount: number;
  completedCount: number;
  hideBalances: boolean;
  onToggleHide: () => void;
}

function splitNaira(amount: number): [string, string] {
  const formatted = formatNaira(amount, true);
  const dotIdx = formatted.lastIndexOf(".");
  if (dotIdx === -1) return [formatted, ""];
  return [formatted.slice(0, dotIdx), formatted.slice(dotIdx)];
}

export function DashboardHeroCard({
  totalActiveSavings,
  walletBalance,
  activeCount,
  completedCount,
  hideBalances,
  onToggleHide,
}: DashboardHeroCardProps) {
  const [savingsMajor, savingsKobo] = splitNaira(totalActiveSavings);
  const [walletMajor, walletKobo] = splitNaira(walletBalance);

  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B4DFF] via-[#0E56E8] to-[#0284C7] p-5 sm:p-6 text-white ring-1 ring-inset ring-white/20 shadow-[0_20px_50px_-15px_rgba(11,77,255,0.45)] space-y-5">
      <div aria-hidden="true" className="bg-vault-grid pointer-events-none absolute inset-0 opacity-70" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-14 -top-14 h-48 w-48 rounded-full bg-white/10 blur-2xl"
      />

      <div className="relative flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-blue-100/85">
            Total active savings
          </p>
          <p className="mt-1 font-display text-3xl sm:text-[34px] font-extrabold tracking-[-0.03em] leading-tight tabular-nums">
            {hideBalances ? (
              "••••••••"
            ) : (
              <>
                {savingsMajor}
                <span className="text-lg sm:text-xl font-bold text-blue-100/70">
                  {savingsKobo}
                </span>
              </>
            )}
          </p>
          <p className="text-xs text-blue-100/80 mt-0.5">
            Across your active circles
          </p>
        </div>
        <button
          type="button"
          onClick={onToggleHide}
          aria-label={hideBalances ? "Show balances" : "Hide balances"}
          className="fintech-press rounded-xl border border-white/15 bg-white/10 p-2 text-white hover:bg-white/20"
        >
          {hideBalances ? (
            <Eye className="h-4 w-4" />
          ) : (
            <EyeOff className="h-4 w-4" />
          )}
        </button>
      </div>

      <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-white/15 pt-4">
        <div>
          <p className="text-[11px] font-medium text-blue-100/80">
            Available wallet balance
          </p>
          <p className="text-xl font-extrabold tracking-[-0.02em] mt-0.5 tabular-nums">
            {hideBalances ? (
              "••••••"
            ) : (
              <>
                {walletMajor}
                <span className="text-sm font-semibold text-blue-100/70">
                  {walletKobo}
                </span>
              </>
            )}
          </p>
          <p className="text-[11px] text-blue-100/75">
            Funds currently available to use
          </p>
        </div>

        <Link
          href="/wallet"
          className="fintech-press inline-flex items-center justify-center gap-1.5 rounded-full border border-white/20 bg-[#38BDF8]/15 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-black/15 hover:bg-[#38BDF8]/25"
        >
          View wallet
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="relative border-t border-white/15 pt-3.5 grid grid-cols-2 gap-4">
        <div>
          <p className="text-[11px] font-medium text-blue-100/80">
            Active circles
          </p>
          <p className="text-lg font-extrabold mt-0.5 tabular-nums">
            {padCount(activeCount)}
          </p>
        </div>
        <div className="border-l border-white/15 pl-4">
          <p className="text-[11px] font-medium text-blue-100/80">
            Completed circles
          </p>
          <p className="text-lg font-extrabold mt-0.5 tabular-nums">
            {padCount(completedCount)}
          </p>
        </div>
      </div>
    </section>
  );
}
