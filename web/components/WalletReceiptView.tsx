"use client";

import { Check } from "lucide-react";
import { formatNaira } from "@/lib/format";

export interface WalletReceipt {
  kind: "add" | "withdraw";
  amount: number;
  channel: string;
  note: string;
}

const NIGERIAN_BANKS = [
  "GTBank",
  "Access Bank",
  "Zenith Bank",
  "Kuda Microfinance",
  "OPay",
] as const;

export function WalletBankFields({
  bankName,
  accountNumber,
  disabled,
  onChangeBank,
  onChangeAccount,
}: {
  bankName: string;
  accountNumber: string;
  disabled: boolean;
  onChangeBank: (value: string) => void;
  onChangeAccount: (value: string) => void;
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div className="space-y-1">
        <label className="text-xs font-semibold text-slate-700">Bank</label>
        <select
          value={bankName}
          onChange={(e) => onChangeBank(e.target.value)}
          disabled={disabled}
          className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-xs font-semibold bg-white focus:outline-none focus:border-[#0B4DFF]"
        >
          {NIGERIAN_BANKS.map((bank) => (
            <option key={bank} value={bank}>
              {bank}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-1">
        <label className="text-xs font-semibold text-slate-700">
          Account number
        </label>
        <input
          type="text"
          inputMode="numeric"
          maxLength={10}
          value={accountNumber}
          onChange={(e) => onChangeAccount(e.target.value.replace(/\D/g, ""))}
          placeholder="0123456789"
          disabled={disabled}
          required
          className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-xs font-semibold focus:outline-none focus:border-[#0B4DFF]"
        />
      </div>
    </div>
  );
}

export function WalletReceiptView({
  receipt,
  availableBalance,
  onDone,
}: {
  receipt: WalletReceipt;
  availableBalance: number;
  onDone: () => void;
}) {
  return (
    <div className="text-center space-y-4 py-1">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#7DD3FC] to-[#0EA5E9] text-white shadow-md">
        <Check className="h-7 w-7" strokeWidth={3} />
      </div>
      <div className="space-y-1">
        <h2 className="text-lg font-extrabold">
          {receipt.kind === "add" ? "Wallet funded!" : "Withdrawal initiated"}
        </h2>
        <p className="text-xs text-slate-500">{receipt.note}</p>
      </div>
      <div className="rounded-2xl bg-slate-50 border border-slate-100 p-4 text-left text-xs space-y-2">
        <div className="flex justify-between">
          <span className="text-slate-500">Amount</span>
          <span className="font-bold">{formatNaira(receipt.amount)}</span>
        </div>
        <div className="flex justify-between gap-3">
          <span className="text-slate-500 shrink-0">Channel</span>
          <span className="font-semibold text-right">{receipt.channel}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Available balance</span>
          <span className="font-bold">{formatNaira(availableBalance)}</span>
        </div>
      </div>
      <button
        type="button"
        onClick={onDone}
        className="w-full rounded-full bg-[#0B4DFF] py-3 text-sm font-semibold text-white hover:bg-[#0940D6] transition-colors"
      >
        Done
      </button>
    </div>
  );
}
