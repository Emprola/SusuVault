import { ArrowDownLeft, ArrowUpRight, Lock } from "lucide-react";
import { formatNaira } from "@/lib/format";
import type { WalletTransaction } from "@/lib/types";

interface TransactionListProps {
  transactions: WalletTransaction[];
  hideBalances: boolean;
}

export function TransactionList({
  transactions,
  hideBalances,
}: TransactionListProps) {
  if (transactions.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 text-center space-y-1">
        <p className="text-xs font-semibold text-white">No transactions yet</p>
        <p className="text-[11px] text-slate-400">
          Fund your wallet or contribute to a circle to see live Stellar Testnet
          activity.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-white text-[#0B1120] divide-y divide-slate-100 shadow-sm">
      {transactions.map((tx) => {
        const isCredit = tx.direction === "credit";
        const isLock = tx.direction === "lock";
        return (
          <div
            key={tx.id}
            className="flex items-center justify-between gap-3 p-4"
          >
            <div className="flex items-start gap-3 min-w-0">
              <span
                className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                  isCredit
                    ? "bg-emerald-50 text-emerald-600"
                    : isLock
                      ? "bg-[#E0F2FE] text-[#0B4DFF]"
                      : "bg-rose-50 text-rose-600"
                }`}
              >
                {isCredit ? (
                  <ArrowDownLeft className="h-4 w-4" />
                ) : isLock ? (
                  <Lock className="h-3.5 w-3.5" />
                ) : (
                  <ArrowUpRight className="h-4 w-4" />
                )}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold truncate">{tx.title}</p>
                <p className="text-[11px] text-slate-500">{tx.subtitle}</p>
                <span className="mt-1 inline-block rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] text-slate-600">
                  Testnet TX · {tx.txHash}
                </span>
              </div>
            </div>

            <p
              className={`text-xs sm:text-sm font-bold shrink-0 ${
                isCredit ? "text-emerald-600" : "text-rose-600"
              }`}
            >
              {hideBalances
                ? "••••"
                : `${isCredit ? "+ " : "- "}${formatNaira(tx.amount)}`}
            </p>
          </div>
        );
      })}
    </div>
  );
}
