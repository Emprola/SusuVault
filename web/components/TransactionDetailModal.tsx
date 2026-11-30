"use client";

import {
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  X,
  XCircle,
} from "lucide-react";
import { formatNaira } from "@/lib/format";
import type { WalletTransaction } from "@/lib/types";

interface TransactionDetailModalProps {
  transaction: WalletTransaction | null;
  onCopy: (value: string, label: string) => void;
  onClose: () => void;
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

export function TransactionDetailModal({
  transaction,
  onCopy,
  onClose,
}: TransactionDetailModalProps) {
  if (!transaction) return null;

  const parsedBank = parseWithdrawalNote(transaction.note);
  const hasRealHash =
    Boolean(transaction.txHash) && transaction.txHash !== "pending";

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl border border-slate-200/80 bg-white text-[#0B1120] p-6 shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            {transaction.status === "FAILED" ? (
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600">
                <XCircle className="h-5 w-5" />
              </span>
            ) : transaction.status === "PENDING" ? (
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-200 bg-amber-50 text-amber-600">
                <Clock className="h-5 w-5" />
              </span>
            ) : (
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-5 w-5" />
              </span>
            )}
            <div>
              <h2 className="text-base font-bold tracking-[-0.02em]">
                {transaction.title}
              </h2>
              <p
                className={`text-xs font-semibold ${
                  transaction.status === "FAILED"
                    ? "text-rose-600"
                    : transaction.status === "PENDING"
                      ? "text-amber-600"
                      : "text-emerald-600"
                }`}
              >
                {transaction.status === "FAILED"
                  ? "Failed"
                  : transaction.status === "PENDING"
                    ? "Pending confirmation"
                    : transaction.type === "WITHDRAWAL"
                      ? "Completed · NIBSS Instant Payment"
                      : "Confirmed on Stellar Testnet"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close transaction receipt"
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#0B1120]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200/80 p-4 text-center space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
            {transaction.direction === "credit"
              ? "Amount Credited"
              : "Amount Debited"}
          </p>
          <p
            className={`font-display text-3xl font-extrabold tracking-[-0.03em] tabular-nums ${
              transaction.direction === "credit"
                ? "text-emerald-600"
                : "text-[#0B1120]"
            }`}
          >
            {transaction.direction === "credit" ? "+" : "-"}
            {formatNaira(transaction.amount)}
          </p>
          <p className="text-[11px] text-slate-500 tabular-nums">
            {transaction.timestamp ?? transaction.subtitle}
          </p>
        </div>

        <div className="space-y-2.5 text-xs border-y border-slate-100 py-3.5">
          {parsedBank ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Recipient</span>
                <span className="font-semibold text-right">{parsedBank.accountName}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Destination Bank</span>
                <span className="font-semibold">{parsedBank.bankName}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Account Number</span>
                <span className="font-mono font-semibold tabular-nums">{parsedBank.maskedAccount}</span>
              </div>
            </>
          ) : (
            transaction.note && (
              <div className="flex items-start justify-between gap-3">
                <span className="text-slate-500 shrink-0">Description</span>
                <span className="font-semibold text-right">{transaction.note}</span>
              </div>
            )
          )}

          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-500">Reference ID</span>
            <button
              type="button"
              onClick={() => onCopy(transaction.id, "reference ID")}
              className="inline-flex items-center gap-1 font-mono font-semibold text-slate-700 hover:text-[#0B4DFF]"
            >
              {transaction.id.slice(0, 12)}...
              <Copy className="h-3 w-3" />
            </button>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-500">Stellar Tx Hash</span>
            {hasRealHash ? (
              <div className="inline-flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onCopy(transaction.txHash, "Stellar transaction hash")}
                  className="inline-flex items-center gap-1 font-mono font-semibold text-[#0B4DFF] hover:underline"
                >
                  {transaction.txHash.slice(0, 10)}...
                  <Copy className="h-3 w-3" />
                </button>
                <a
                  href={`https://stellar.expert/explorer/testnet/tx/${transaction.txHash}`}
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
          onClick={onClose}
          className="fintech-press w-full rounded-full bg-[#0B4DFF] py-3 text-sm font-semibold text-white hover:bg-[#195BFF]"
        >
          Close
        </button>
      </div>
    </div>
  );
}
