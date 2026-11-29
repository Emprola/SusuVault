"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { formatNaira } from "@/lib/format";
import { useSusu } from "@/lib/susuvaultStore";

interface WalletModalProps {
  mode: "add" | "withdraw" | null;
  onClose: () => void;
}

const PRESETS = [5000, 10000, 25000, 50000];

export function WalletModal({ mode, onClose }: WalletModalProps) {
  const { state, addMoney, withdrawMoney } = useSusu();
  const [amount, setAmount] = useState("10000");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!mode) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setSubmitting(true);

    try {
      const numeric = Number(amount);
      const res =
        mode === "add" ? await addMoney(numeric) : withdrawMoney(numeric);
      if (!res.ok) {
        setError(res.message);
        return;
      }
      onClose();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-md rounded-3xl bg-white text-[#0B1120] p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold">
              {mode === "add" ? "Add money to wallet" : "Withdraw funds"}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Available balance: {formatNaira(state.walletBalance)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#0B1120] disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Amount (₦)
            </label>
            <input
              type="number"
              min={500}
              step={500}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              disabled={submitting}
              required
              className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-base font-semibold focus:outline-none focus:border-[#0B4DFF] disabled:opacity-60"
            />
          </div>

          <div className="grid grid-cols-4 gap-2">
            {PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                disabled={submitting}
                onClick={() => setAmount(String(preset))}
                className={`rounded-xl py-2 text-xs font-semibold border transition-colors ${
                  Number(amount) === preset
                    ? "bg-[#E0F2FE] border-[#38BDF8] text-[#0B1120]"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {formatNaira(preset, false)}
              </button>
            ))}
          </div>

          {error && <p className="text-xs font-medium text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-[#0B4DFF] py-3 text-sm font-semibold text-white hover:bg-[#0940D6] transition-colors disabled:opacity-60"
          >
            {submitting
              ? mode === "add"
                ? "Minting on Stellar Testnet..."
                : "Processing..."
              : mode === "add"
              ? "Fund wallet"
              : "Confirm withdrawal"}
          </button>
        </form>
      </div>
    </div>
  );
}