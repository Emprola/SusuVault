"use client";

import { useState } from "react";
import { Building2, CheckCircle2, Copy, X } from "lucide-react";
import { formatNaira } from "@/lib/format";
import { useSusu } from "@/lib/susuvaultStore";
import type { WithdrawalReceipt } from "@/lib/types";

interface WalletModalProps {
  mode: "add" | "withdraw" | null;
  onClose: () => void;
}

const PRESETS = [5000, 10000, 25000, 50000];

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

  if (receipt) {
    return (
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 p-4">
        <div className="w-full max-w-md rounded-3xl bg-white text-[#0B1120] p-6 shadow-2xl space-y-5">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <CheckCircle2 className="h-6 w-6" />
              </span>
              <div>
                <h2 className="text-lg font-bold">Transfer Receipt</h2>
                <p className="text-xs text-emerald-600 font-semibold">
                  Completed · NIBSS Instant Payment
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close receipt"
              className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#0B1120]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 text-center space-y-1">
            <p className="text-xs text-slate-500">Amount Sent</p>
            <p className="text-3xl font-extrabold tracking-tight text-[#0B1120]">
              {formatNaira(receipt.amountNgn)}
            </p>
            <p className="text-[11px] text-slate-500">{receipt.timestamp}</p>
          </div>

          <div className="space-y-2.5 text-xs border-t border-b border-slate-100 py-3.5">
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
              <span className="font-mono font-semibold">{receipt.accountNumber}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500">NIP Reference</span>
              <span className="font-mono font-semibold">{receipt.reference}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500">Stellar Settlement</span>
              <button
                type="button"
                onClick={() => copyHash(receipt.txHash)}
                className="inline-flex items-center gap-1 font-mono font-semibold text-[#0B4DFF] hover:underline"
              >
                {receipt.txHash.slice(0, 10)}...
                <Copy className="h-3 w-3" />
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="w-full rounded-full bg-[#0B4DFF] py-3 text-sm font-semibold text-white hover:bg-[#0940D6] transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-md rounded-3xl bg-white text-[#0B1120] p-6 shadow-2xl space-y-5 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold">
              {isWithdraw ? "Withdraw to bank account" : "Add money to wallet"}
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
          {isWithdraw && (
            <>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Destination bank
                </label>
                <div className="relative">
                  <Building2 className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <select
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    disabled={submitting}
                    className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3.5 py-2.5 text-sm font-medium focus:outline-none focus:border-[#0B4DFF] disabled:opacity-60"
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
                    setAccountNumber(e.target.value.replace(/\D/g, "").slice(0, 10))
                  }
                  disabled={submitting}
                  required
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold tracking-wider focus:outline-none focus:border-[#0B4DFF] disabled:opacity-60"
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
                  onChange={(e) => setAccountName(e.target.value)}
                  disabled={submitting}
                  required
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:border-[#0B4DFF] disabled:opacity-60"
                />
              </div>
            </>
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
                  className="text-[11px] font-semibold text-[#0B4DFF] hover:underline"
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
              className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-base font-semibold focus:outline-none focus:border-[#0B4DFF] disabled:opacity-60"
            />
          </div>

          <div className="grid grid-cols-4 gap-2">
            {PRESETS.map((preset) => (
              <button
                type="button"
                disabled={submitting || (isWithdraw && preset > state.walletBalance)}
                onClick={() => setAmount(String(preset))}
                className={`rounded-xl py-2 text-xs font-semibold border transition-colors disabled:opacity-40 ${
                  Number(amount) === preset
                    ? "bg-[#E0F2FE] border-[#38BDF8] text-[#0B1120]"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {submitting
                  ? isAdd
                    ? "Minting on Stellar Testnet..."
                    : "Processing transfer..."
                  : isAdd
                    ? "Fund wallet (Paystack / Bank)"
                    : "Withdraw funds"}
              </button>
            ))}
          </div>

          {error && <p className="text-xs font-medium text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={submitting || (isWithdraw && state.walletBalance < 500)}
            className="w-full rounded-full bg-[#0B4DFF] py-3 text-sm font-semibold text-white hover:bg-[#0940D6] transition-colors disabled:opacity-60"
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
