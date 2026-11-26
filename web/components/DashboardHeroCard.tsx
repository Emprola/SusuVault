import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { formatNaira, padCount } from "@/lib/format";

interface DashboardHeroCardProps {
  totalActiveSavings: number;
  walletBalance: number;
  activeCount: number;
  completedCount: number;
  hideBalances: boolean;
  onToggleHide: () => void;
}

export function DashboardHeroCard({
  totalActiveSavings,
  walletBalance,
  activeCount,
  completedCount,
  hideBalances,
  onToggleHide,
}: DashboardHeroCardProps) {
  return (
    <section className="rounded-2xl bg-[#38BDF8] text-[#0B1120] p-5 space-y-4 shadow-xl shadow-sky-500/10">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-[#0B1120]/80">
            Total active savings
          </p>
          <p className="text-[28px] font-extrabold tracking-tight leading-tight mt-0.5">
            {hideBalances ? "••••••••" : formatNaira(totalActiveSavings)}
          </p>
          <p className="text-[11px] text-[#0B1120]/75 mt-0.5">
            Across your active circles
          </p>
        </div>
        <button
          type="button"
          onClick={onToggleHide}
          aria-label={hideBalances ? "Show balances" : "Hide balances"}
          className="rounded-full p-2 text-[#0B1120]/80 hover:bg-[#0B1120]/10 transition-colors"
        >
          {hideBalances ? (
            <Eye className="h-5 w-5" />
          ) : (
            <EyeOff className="h-5 w-5" />
          )}
        </button>
      </div>

      <div className="border-t border-[#0B1120]/15 pt-3.5 space-y-3">
        <div>
          <p className="text-xs font-semibold text-[#0B1120]/85">
            Available wallet balance
          </p>
          <p className="text-xl font-extrabold tracking-tight mt-0.5">
            {hideBalances ? "••••••" : formatNaira(walletBalance)}
          </p>
          <p className="text-[11px] text-[#0B1120]/75">
            Funds currently available to use
          </p>
        </div>

        <Link
          href="/wallet"
          className="block w-full rounded-full bg-[#0B4DFF] py-2.5 text-center text-sm font-semibold text-white hover:bg-[#0940D6] transition-colors"
        >
          View wallet
        </Link>
      </div>

      <div className="border-t border-[#0B1120]/15 pt-3 grid grid-cols-2 gap-4">
        <div>
          <p className="text-[11px] font-medium text-[#0B1120]/80">
            Active circles
          </p>
          <p className="text-lg font-extrabold mt-0.5">
            {padCount(activeCount)}
          </p>
        </div>
        <div>
          <p className="text-[11px] font-medium text-[#0B1120]/80">
            Completed circles
          </p>
          <p className="text-lg font-extrabold mt-0.5">
            {padCount(completedCount)}
          </p>
        </div>
      </div>
    </section>
  );
}
