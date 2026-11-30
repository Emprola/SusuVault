"use client";

import { useState } from "react";
import { ArrowDownLeft, ArrowUpRight, ChevronRight } from "lucide-react";
import { formatNaira } from "@/lib/format";
import { useSusu } from "@/lib/susuvaultStore";
import type { WalletTransaction } from "@/lib/types";
import { TransactionDetailModal } from "./TransactionDetailModal";

interface TransactionListProps {
  transactions: WalletTransaction[];
  hideBalances: boolean;
}

export function TransactionList({
  transactions,
  hideBalances,
}: TransactionListProps) {
  const { showToast } = useSusu();
  const [selectedTx, setSelectedTx] = useState<WalletTransaction | null>(null);

  if (transactions.length === 0) {
    return (
      <div className="rounded-2xl border border-white/[0.08] bg-[#111A2E]/90 p-6 text-center space-y-1 ring-1 ring-inset ring-white/[0.04]">
        <p className="text-xs font-semibold text-white">No transactions yet</p>
        <p className="text-[11px] text-slate-400">
          Fund your wallet or contribute to a circle to see live Stellar Testnet
          activity.
        </p>
      </div>
    );
  }

  function copyText(value: string, label: string) {
    navigator.clipboard?.writeText(value).catch(() => {});
    showToast(`Copied ${label}`);
  }

  return (
    <>
      <div className="rounded-2xl border border-[#0B4DFF]/10 bg-[#F7F9FF] text-[#0B1120] divide-y divide-[#0B4DFF]/8 shadow-[0_12px_32px_rgba(11,77,255,0.10)] overflow-hidden">
        {transactions.map((tx) => {
          const isCredit = tx.direction === "credit";
          return (
            <button
              key={tx.id}
              type="button"
              onClick={() => setSelectedTx(tx)}
              className="w-full text-left flex items-center justify-between gap-3 px-4 py-3.5 hover:bg-[#EDF3FF] transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                    isCredit
                      ? "border-emerald-200/80 bg-emerald-50 text-emerald-600"
                      : "border-blue-100 bg-blue-50/70 text-[#0B4DFF]"
                  }`}
                >
                  {isCredit ? (
                    <ArrowDownLeft className="h-4 w-4" />
                  ) : (
                    <ArrowUpRight className="h-4 w-4" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#0B1120] truncate">
                    {tx.title}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate mt-0.5 tabular-nums">
                    {tx.subtitle}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <p
                  className={`text-xs font-bold tabular-nums ${
                    isCredit ? "text-emerald-700" : "text-[#0B1120]"
                  }`}
                >
                  {hideBalances
                    ? "••••••"
                    : `${isCredit ? "+" : "-"}${formatNaira(tx.amount, false)}`}
                </p>
                <ChevronRight className="h-4 w-4 text-slate-300" />
              </div>
            </button>
          );
        })}
      </div>

      <TransactionDetailModal
        transaction={selectedTx}
        onCopy={copyText}
        onClose={() => setSelectedTx(null)}
      />
    </>
  );
}
