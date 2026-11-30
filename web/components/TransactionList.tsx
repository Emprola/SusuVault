"use client";

import { useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  Copy,
  ExternalLink,
  X,
  XCircle,
} from "lucide-react";
import { formatNaira } from "@/lib/format";
import { useSusu } from "@/lib/susuvaultStore";
import type { WalletTransaction } from "@/lib/types";

interface TransactionListProps {
  transactions: WalletTransaction[];
  hideBalances: boolean;
}

function parseWithdrawalNote(note?: string | null) {
  if (!note) return null;
  const match = note.match(/^Bank transfer to (.+?) \((.+?) · (.+?)\)$/);
  if (!match) return null;
  return {
    bankName: match[1],
    maskedAccount: match[2],
    accountName: match[3],
  };
}

export function TransactionList({
  transactions,
  hideBalances,
}: TransactionListProps) {
  const { showToast } = useSusu();
  const [selectedTx, setSelectedTx] = useState<WalletTransaction | null>(null);

  if (transactions.length === 0) {
    return (
      <div className="rounded-2xl bg-slate-900/60 border border-slate-800 p-6 text-center text-xs text-slate-400">
        No transactions yet. Fund your wallet or contribute to a circle to get
        started.
      </div>
    );
  }

  function copyText(value: string, label: string) {
    navigator.clipboard?.writeText(value).catch(() => {});
    showToast(`Copied ${label}`);
  }

  const parsedBank = selectedTx ? parseWithdrawalNote(selectedTx.note) : null;
  const hasRealHash =
    selectedTx && selectedTx.txHash && selectedTx.txHash !== "pending";

  return (
    <>
      <div className="rounded-2xl bg-white text-[#0B1120] divide-y divide-slate-100 shadow-sm overflow-hidden">
        {transactions.map((tx) => {
          const isCredit = tx.direction === "credit";
          return (
            <button
              key={tx.id}
              type="button"
              onClick={() => setSelectedTx(tx)}
              className="w-full text-left flex items-center justify-between gap-3 px-4 py-3.5 hover:bg-slate-50 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                    isCredit
                      ? "bg-emerald-50 text-emerald-600"
                      : "bg-sky-50 text-[#0B4DFF]"
                  }`}
                >
                  {isCredit ? (
                    <ArrowDownLeft className="h-4 w-4" />
                  ) : (
                    <ArrowUpRight className="h-4 w-4" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate">{tx.title}</p>
                  <p className="text-[11px] text-slate-400 truncate mt-0.5">
                    {tx.subtitle}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <p
                  className={`text-xs font-bold ${
                    isCredit ? "text-emerald-600" : "text-[#0B1120]"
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

      {selectedTx && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 p-4"
          onClick={() => setSelectedTx(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white text-[#0B1120] p-6 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                {selectedTx.status === "FAILED" ? (
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-100 text-rose-600">
                    <XCircle className="h-6 w-6" />
                  </span>
                ) : selectedTx.status === "PENDING" ? (
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-amber-600">
                    <Clock className="h-6 w-6" />
                  </span>
                ) : (
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                    <CheckCircle2 className="h-6 w-6" />
                  </span>
                )}
                <div>
                  <h2 className="text-base font-bold">{selectedTx.title}</h2>
                  <p
                    className={`text-xs font-semibold ${
                      selectedTx.status === "FAILED"
                        ? "text-rose-600"
                        : selectedTx.status === "PENDING"
                          ? "text-amber-600"
                          : "text-emerald-600"
                    }`}
                  >
                    {selectedTx.status === "FAILED"
                      ? "Failed"
                      : selectedTx.status === "PENDING"
                        ? "Pending confirmation"
                        : selectedTx.type === "WITHDRAWAL"
                          ? "Completed · NIBSS Instant Payment"
                          : "Confirmed on Stellar Testnet"}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedTx(null)}
                aria-label="Close transaction receipt"
                className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#0B1120]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 text-center space-y-1">
              <p className="text-xs text-slate-500">
                {selectedTx.direction === "credit"
                  ? "Amount Credited"
                  : "Amount Debited"}
              </p>
              <p
                className={`text-3xl font-extrabold tracking-tight ${
                  selectedTx.direction === "credit"
                    ? "text-emerald-600"
                    : "text-[#0B1120]"
                }`}
              >
                {selectedTx.direction === "credit" ? "+" : "-"}
                {formatNaira(selectedTx.amount)}
              </p>
              <p className="text-[11px] text-slate-500">
                {selectedTx.timestamp ?? selectedTx.subtitle}
              </p>
            </div>

            <div className="space-y-2.5 text-xs border-t border-b border-slate-100 py-3.5">
              {parsedBank ? (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">Recipient</span>
                    <span className="font-semibold text-right">
                      {parsedBank.accountName}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">Destination Bank</span>
                    <span className="font-semibold">{parsedBank.bankName}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">Account Number</span>
                    <span className="font-mono font-semibold">
                      {parsedBank.maskedAccount}
                    </span>
                  </div>
                </>
              ) : (
                selectedTx.note && (
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-slate-500 shrink-0">Description</span>
                    <span className="font-semibold text-right">
                      {selectedTx.note}
                    </span>
                  </div>
                )
              )}

              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Reference ID</span>
                <button
                  type="button"
                  onClick={() => copyText(selectedTx.id, "reference ID")}
                  className="inline-flex items-center gap-1 font-mono font-semibold text-slate-700 hover:text-[#0B4DFF]"
                >
                  {selectedTx.id.slice(0, 12)}...
                  <Copy className="h-3 w-3" />
                </button>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Stellar Tx Hash</span>
                {hasRealHash ? (
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        copyText(selectedTx.txHash, "Stellar transaction hash")
                      }
                      className="inline-flex items-center gap-1 font-mono font-semibold text-[#0B4DFF] hover:underline"
                    >
                      {selectedTx.txHash.slice(0, 10)}...
                      <Copy className="h-3 w-3" />
                    </button>
                    <a
                      href={`https://stellar.expert/explorer/testnet/tx/${selectedTx.txHash}`}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="View on Stellar Expert"
                      className="text-slate-400 hover:text-[#0B4DFF]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                ) : (
                  <span className="font-mono text-slate-400">Pending</span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedTx(null)}
              className="w-full rounded-full bg-[#0B4DFF] py-3 text-sm font-semibold text-white hover:bg-[#0940D6] transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}