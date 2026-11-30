"use client";

import { Building2, CheckCircle2, Copy, X } from "lucide-react";
import { formatNaira } from "@/lib/format";
import type { WithdrawalReceipt } from "@/lib/types";

const NIGERIAN_BANKS = [
  "GTBank",
  "Access Bank",
  "Zenith Bank",
  "First Bank",
  "UBA",
  "Kuda Microfinance Bank",
  "OPay",
  "PalmPay",
  "Moniepoint MFB",
  "Fidelity Bank",
  "Stanbic IBTC",
];

interface WithdrawalBankFieldsProps {
  bankName: string;
  accountNumber: string;
  accountName: string;
  disabled: boolean;
  onChangeBank: (value: string) => void;
  onChangeAccountNumber: (value: string) => void;
  onChangeAccountName: (value: string) => void;
}

export function WithdrawalBankFields({
  bankName,
  accountNumber,
  accountName,
  disabled,
  onChangeBank,
  onChangeAccountNumber,
  onChangeAccountName,
}: WithdrawalBankFieldsProps) {
  return (
    <>
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-slate-700">
          Destination bank
        </label>
        <div className="relative">
          <Building2 className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <select
            value={bankName}
            onChange={(e) => onChangeBank(e.target.value)}
            disabled={disabled}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-3.5 py-2.5 text-sm font-medium focus:bg-white focus:border-[#0B4DFF] focus:outline-none disabled:opacity-60"
          >
            {NIGERIAN_BANKS.map((bank) => (
              <option key={bank} value={bank}>
                {bank}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-slate-700">
          10-digit account number (NUBAN)
        </label>
        <input
          type="text"
          inputMode="numeric"
          maxLength={10}
          placeholder="0123456789"
          value={accountNumber}
          onChange={(e) =>
            onChangeAccountNumber(e.target.value.replace(/\D/g, "").slice(0, 10))
          }
          disabled={disabled}
          required
          className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 font-mono text-sm font-semibold tracking-wider tabular-nums focus:bg-white focus:border-[#0B4DFF] focus:outline-none disabled:opacity-60"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-slate-700">
          Account holder name
        </label>
        <input
          type="text"
          placeholder="e.g. Ahmed Prosper Ibrahim"
          value={accountName}
          onChange={(e) => onChangeAccountName(e.target.value)}
          disabled={disabled}
          required
          className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-medium focus:bg-white focus:border-[#0B4DFF] focus:outline-none disabled:opacity-60"
        />
      </div>
    </>
  );
}

interface WithdrawalReceiptModalProps {
  receipt: WithdrawalReceipt;
  onCopyHash: (hash: string) => void;
  onClose: () => void;
}

export function WithdrawalReceiptModal({
  receipt,
  onCopyHash,
  onClose,
}: WithdrawalReceiptModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-md rounded-3xl border border-slate-200/80 bg-white text-[#0B1120] p-6 shadow-2xl space-y-5">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold tracking-[-0.02em]">
                Transfer Receipt
              </h2>
              <p className="text-xs text-emerald-600 font-semibold">
                Completed · NIBSS Instant Payment
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close receipt"
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#0B1120]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200/80 p-4 text-center space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
            Amount Sent
          </p>
          <p className="font-display text-3xl font-extrabold tracking-[-0.03em] text-[#0B1120] tabular-nums">
            {formatNaira(receipt.amountNgn)}
          </p>
          <p className="text-[11px] text-slate-500 tabular-nums">
            {receipt.timestamp}
          </p>
        </div>

        <div className="space-y-2.5 text-xs border-y border-slate-100 py-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-500">Recipient</span>
            <span className="font-semibold text-right">{receipt.accountName}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-500">Bank</span>
            <span className="font-semibold">{receipt.bankName}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-500">Account Number</span>
            <span className="font-mono font-semibold tabular-nums">{receipt.accountNumber}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-500">NIP Reference</span>
            <span className="font-mono font-semibold">{receipt.reference}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-500">Stellar Settlement</span>
            <button
              type="button"
              onClick={() => onCopyHash(receipt.txHash)}
              className="inline-flex items-center gap-1 font-mono font-semibold text-[#0B4DFF] hover:underline"
            >
              {receipt.txHash.slice(0, 10)}...
              <Copy className="h-3 w-3" />
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="fintech-press w-full rounded-full bg-[#0B4DFF] py-3 text-sm font-semibold text-white hover:bg-[#195BFF]"
        >
          Done
        </button>
      </div>
    </div>
  );
}
