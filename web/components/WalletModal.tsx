"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { formatNaira } from "@/lib/format";
import { useSusu } from "@/lib/susuvaultStore";
import type { WithdrawalReceipt } from "@/lib/types";
import {
  WithdrawalBankFields,
  WithdrawalReceiptModal,
} from "./WithdrawalReceiptModal";

interface WalletModalProps {
  mode: "add" | "withdraw" | null;
  onClose: () => void;
}

const PRESETS = [5000, 10000, 25000, 50000];

export function WalletModal({ mode, onClose }: WalletModalProps) {
  const { state, addMoney, withdrawMoney, showToast } = useSusu();
  const [amount, setAmount] = useState("10000");
  const [bankName, setBankName] = useState("GTBank");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountName, setAccountName] = useState(state.user.name || "");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<WithdrawalReceipt | null>(null);

  if (!mode) return null;

  const isWithdraw = mode === "withdraw";

  function handleClose() {
    if (submitting) return;
    setReceipt(null);
    setError(null);
    onClose();
  }

  function copyHash(hash: string) {
    navigator.clipboard?.writeText(hash).catch(() => {});
    showToast("Copied Stellar transaction hash");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setSubmitting(true);

    try {
      const numeric = Number(amount);
      if (isWithdraw) {
        const res = await withdrawMoney({
          amountNgn: numeric,
          bankName,
          accountNumber,
          accountName,
        });
        if (!res.ok) {
          setError(res.message);
          return;
        }
        if (res.receipt) {
          setReceipt(res.receipt);
          return;
        }
        handleClose();
        return;
      }

      const res = await addMoney(numeric);
      if (!res.ok) {
        setError(res.message);
        return;
      }
      handleClose();
    } finally {
      setSubmitting(false);
    }
  }

  if (receipt) {
    return (
      <WithdrawalReceiptModal
        receipt={receipt}
        onCopyHash={copyHash}
        onClose={handleClose}
      />
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-md rounded-3xl border border-slate-200/80 bg-white text-[#0B1120] p-6 shadow-2xl space-y-5 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold tracking-[-0.02em]">
              {isWithdraw ? "Withdraw to bank account" : "Add money to wallet"}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              Available balance: {formatNaira(state.walletBalance)}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={submitting}
            aria-label="Close modal"
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#0B1120] disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isWithdraw && (
            <WithdrawalBankFields
              bankName={bankName}
              accountNumber={accountNumber}
              accountName={accountName}
              disabled={submitting}
              onChangeBank={setBankName}
              onChangeAccountNumber={setAccountNumber}
              onChangeAccountName={setAccountName}
            />
          )}

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">
                Amount (₦)
              </label>
              {isWithdraw && state.walletBalance >= 500 && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setAmount(String(state.walletBalance))}
                  className="text-[11px] font-semibold text-[#0B4DFF] hover:underline tabular-nums"
                >
                  Withdraw max ({formatNaira(state.walletBalance, false)})
                </button>
              )}
            </div>
            <input
              type="number"
              min={500}
              max={isWithdraw ? Math.max(500, state.walletBalance) : undefined}
              step={500}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              disabled={submitting}
              required
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-3 text-base font-bold tabular-nums focus:bg-white focus:border-[#0B4DFF] focus:outline-none disabled:opacity-60"
            />
          </div>

          <div className="grid grid-cols-4 gap-2">
            {PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                disabled={submitting || (isWithdraw && preset > state.walletBalance)}
                onClick={() => setAmount(String(preset))}
                className={`fintech-press rounded-xl py-2 text-xs font-semibold border tabular-nums disabled:opacity-40 ${
                  Number(amount) === preset
                    ? "bg-blue-50 border-[#0B4DFF]/40 text-[#0B4DFF]"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {formatNaira(preset, false)}
              </button>
            ))}
          </div>

          {error && <p className="text-xs font-medium text-rose-600">{error}</p>}

          <button
            type="submit"
            disabled={submitting || (isWithdraw && state.walletBalance < 500)}
            className="fintech-press w-full rounded-full bg-[#0B4DFF] py-3 text-sm font-semibold text-white hover:bg-[#195BFF] disabled:opacity-60"
          >
            {submitting
              ? isWithdraw
                ? "Settling on Stellar & sending NIP..."
                : "Minting on Stellar Testnet..."
              : isWithdraw
                ? "Withdraw to bank"
                : "Fund wallet"}
          </button>
        </form>
      </div>
    </div>
  );
}
