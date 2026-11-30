"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { formatNaira } from "@/lib/format";
import { useSusu } from "@/lib/susuvaultStore";
import { WalletReceiptView, type WalletReceipt } from "./WalletReceiptView";

interface WalletModalProps {
  mode: "add" | "withdraw" | null;
  onClose: () => void;
}

const PRESETS = [5000, 10000, 25000, 50000];

export function WalletModal({ mode, onClose }: WalletModalProps) {
  const { state, addMoney, showToast } = useSusu();
  const [amount, setAmount] = useState("10000");
  const [bankName, setBankName] = useState("GTBank");
  const [accountNumber, setAccountNumber] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<WalletReceipt | null>(null);

  if (!mode) return null;

  const isAdd = mode === "add";

  function handleClose() {
    if (submitting) return;
    setError(null);
    setReceipt(null);
    onClose();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setError(null);

    const numeric = Number(amount);
    if (!Number.isFinite(numeric) || numeric < 500) {
      setError("Enter an amount of at least ₦500.");
      return;
    }

    if (isAdd) {
      setSubmitting(true);
      try {
        const res = await addMoney(numeric);
        if (!res.ok) {
          setError(res.message);
          return;
        }
        setReceipt({
          kind: "add",
          amount: numeric,
          channel: "Paystack / Instant Bank Transfer · Stellar Testnet",
          note: "Your wallet balance has been updated on Stellar Testnet.",
        });
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (numeric > state.walletBalance) {
      setError("Amount exceeds your available wallet balance.");
      return;
    }
    if (!/^\d{10}$/.test(accountNumber.trim())) {
      setError("Enter a valid 10-digit Nigerian bank account number.");
      return;
    }

    setSubmitting(true);
    window.setTimeout(() => {
      setSubmitting(false);
      showToast(
        `Withdrawal preview recorded for ${formatNaira(numeric, false)} to ${bankName}`
      );
      setReceipt({
        kind: "withdraw",
        amount: numeric,
        channel: `${bankName} · ••••••${accountNumber.trim().slice(-4)}`,
        note: "Simulated bank-rail withdrawal receipt on Stellar Testnet. Live NGN bank settlement activates on mainnet.",
      });
    }, 550);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-md rounded-3xl bg-white text-[#0B1120] p-6 shadow-2xl space-y-5">
        {receipt ? (
          <WalletReceiptView
            receipt={receipt}
            availableBalance={state.walletBalance}
            onDone={handleClose}
          />
        ) : (
          <>
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold">
                  {isAdd ? "Add money to wallet" : "Withdraw to bank"}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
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

              {!isAdd && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">
                      Bank
                    </label>
                    <select
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      disabled={submitting}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-xs font-semibold bg-white focus:outline-none focus:border-[#0B4DFF]"
                    >
                      <option value="GTBank">GTBank</option>
                      <option value="Access Bank">Access Bank</option>
                      <option value="Zenith Bank">Zenith Bank</option>
                      <option value="Kuda Microfinance">Kuda Microfinance</option>
                      <option value="OPay">OPay</option>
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
                      onChange={(e) =>
                        setAccountNumber(e.target.value.replace(/\D/g, ""))
                      }
                      placeholder="0123456789"
                      disabled={submitting}
                      required
                      className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-xs font-semibold focus:outline-none focus:border-[#0B4DFF]"
                    />
                  </div>
                </div>
              )}

              {error && (
                <p role="alert" className="text-xs font-medium text-rose-600">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-[#0B4DFF] py-3 text-sm font-semibold text-white hover:bg-[#0940D6] transition-colors disabled:opacity-60"
              >
                {submitting
                  ? isAdd
                    ? "Minting on Stellar Testnet..."
                    : "Processing transfer..."
                  : isAdd
                    ? "Fund wallet (Paystack / Bank)"
                    : "Withdraw funds"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
