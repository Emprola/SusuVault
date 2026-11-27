"use client";

import Link from "next/link";
import { FlaskConical, ShieldCheck, X } from "lucide-react";
import {
  formatDisplayDate,
  formatNaira,
  frequencyLabel,
  payoutArrangementLabel,
} from "@/lib/format";
import type { SavingsCircle, WalletTransaction } from "@/lib/types";

interface CircleInfoModalsProps {
  mode: "rules" | "activity" | null;
  circle: SavingsCircle;
  transactions: WalletTransaction[];
  onClose: () => void;
}

export function CircleInfoModals({
  mode,
  circle,
  transactions,
  onClose,
}: CircleInfoModalsProps) {
  if (!mode) return null;

  const circleTxs = transactions.filter(
    (t) =>
      t.circleId === circle.id ||
      t.title.toLowerCase().includes(circle.name.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-md rounded-3xl bg-white text-[#0B1120] p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold">
            {mode === "rules" ? "Smart-contract circle rules" : "Contract activity"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#0B1120]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {mode === "rules" ? (
          <div className="space-y-3 text-xs">
            <div className="rounded-2xl bg-[#E0F2FE] p-3 flex items-start gap-2.5">
              <ShieldCheck className="h-4 w-4 text-[#0B4DFF] shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                Enforced on Stellar Testnet by Soroban vault{" "}
                <span className="font-mono font-semibold">
                  {circle.contractAddress}
                </span>
                .
              </p>
            </div>
            <div className="divide-y divide-slate-100 rounded-2xl border border-slate-100 px-3.5">
              <div className="flex justify-between py-2.5">
                <span className="text-slate-500">Group size</span>
                <span className="font-semibold">{circle.maxMembers} members</span>
              </div>
              <div className="flex justify-between py-2.5">
                <span className="text-slate-500">Contribution</span>
                <span className="font-semibold">
                  {formatNaira(circle.contribution, false)} ·{" "}
                  {frequencyLabel(circle.frequency)}
                </span>
              </div>
              <div className="flex justify-between py-2.5">
                <span className="text-slate-500">Joining deadline</span>
                <span className="font-semibold">
                  {formatDisplayDate(circle.joinDeadline)}
                </span>
              </div>
              <div className="flex justify-between py-2.5">
                <span className="text-slate-500">Payout order</span>
                <span className="font-semibold">
                  {payoutArrangementLabel(circle.payoutOrder)}
                </span>
              </div>
              <div className="flex justify-between py-2.5">
                <span className="text-slate-500">Security deposit</span>
                <span className="font-semibold">
                  {circle.securityDepositEnabled
                    ? formatNaira(circle.securityDepositAmount, false)
                    : "Disabled"}
                </span>
              </div>
              <div className="flex justify-between py-2.5">
                <span className="text-slate-500">Early payout holdback</span>
                <span className="font-semibold">
                  {circle.holdbackEnabled
                    ? `${circle.holdbackPercent}% (v1 contract defaults 0%)`
                    : "0% (Full pot)"}
                </span>
              </div>
              <div className="flex justify-between py-2.5">
                <span className="text-slate-500">Late payment policy</span>
                <span className="font-semibold">{circle.latePolicy}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3 text-xs">
            <p className="text-slate-500">
              Recent on-chain transactions linked to{" "}
              <span className="font-mono font-semibold text-[#0B1120]">
                {circle.contractAddress}
              </span>
              .
            </p>
            {circleTxs.length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-3.5 text-slate-500">
                No recorded contributions yet for this circle. Make a
                contribution to log a testnet transaction.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 rounded-2xl border border-slate-100">
                {circleTxs.map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between p-3"
                  >
                    <div>
                      <p className="font-bold">{tx.title}</p>
                      <p className="text-[11px] text-slate-500">{tx.subtitle}</p>
                      <span className="font-mono text-[10px] text-[#0B4DFF]">
                        TX {tx.txHash}
                      </span>
                    </div>
                    <span className="font-bold">
                      {formatNaira(tx.amount, false)}
                    </span>
                  </div>
                ))}
              </div>
            )}
            <Link
              href="/contract-check"
              className="flex items-center justify-center gap-2 w-full rounded-full bg-[#0B4DFF] py-2.5 text-xs font-semibold text-white hover:bg-[#0940D6] transition-colors"
            >
              <FlaskConical className="h-3.5 w-3.5" />
              Open Live Testnet Contract Check
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
