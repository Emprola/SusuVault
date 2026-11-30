"use client";

import { ChevronRight, Info, ShieldCheck } from "lucide-react";
import {
  formatDisplayDate,
  formatNaira,
  frequencyLabel,
  payoutArrangementLabel,
} from "@/lib/format";
import type { CircleFrequency, PayoutArrangement } from "@/lib/types";

interface JoinCircleDetailsProps {
  name: string;
  description: string;
  contribution: number;
  maxMembers: number;
  takenCount: number;
  frequency: CircleFrequency;
  startDateLabel: string;
  payoutOrder: PayoutArrangement;
  securityDepositEnabled: boolean;
  securityDepositAmount: number;
  holdbackEnabled: boolean;
  holdbackPercent: number;
  latePolicy: string;
  onOpenContract: () => void;
}

export function JoinCircleSummarySection(props: JoinCircleDetailsProps) {
  const {
    name,
    description,
    contribution,
    maxMembers,
    takenCount,
    frequency,
    startDateLabel,
    payoutOrder,
    securityDepositEnabled,
    securityDepositAmount,
    holdbackEnabled,
    holdbackPercent,
    latePolicy,
  } = props;

  const availablePositions = Math.max(0, maxMembers - takenCount);
  const totalPool = contribution * maxMembers;
  const progressPct =
    maxMembers > 0 ? Math.min(100, Math.round((takenCount / maxMembers) * 100)) : 0;

  return (
    <>
      <section className="rounded-2xl bg-white p-5 text-[#0B1120] shadow-sm space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-base font-bold text-[#0B1120]">{name}</h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              {description}
            </p>
          </div>
          <span className="shrink-0 rounded-md bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600">
            Recruiting
          </span>
        </div>

        <div className="grid grid-cols-3 gap-3 border-t border-slate-100 pt-3.5">
          <div>
            <p className="text-[11px] text-slate-500">Contribution</p>
            <p className="mt-0.5 text-sm font-extrabold">
              {formatNaira(contribution, false)}
            </p>
            <p className="text-[10px] text-slate-400">Per round</p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500">Members</p>
            <p className="mt-0.5 text-sm font-extrabold">{maxMembers}</p>
            <p className="text-[10px] text-slate-400">
              {availablePositions} available
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500">Frequency</p>
            <p className="mt-0.5 text-sm font-extrabold">
              {frequencyLabel(frequency)}
            </p>
            <p className="text-[10px] text-slate-400">Scheduled slot</p>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-medium text-slate-600">Taken positions</span>
            <span className="font-bold text-[#0B1120]">
              {takenCount} / {maxMembers}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-[#38BDF8] transition-all"
              style={{ width: `${Math.max(progressPct, 8)}%` }}
            />
          </div>
          <p className="text-[10px] text-slate-500">Open to join</p>
        </div>
      </section>

      <section className="space-y-2.5">
        <h2 className="text-sm font-semibold text-white">Circle information</h2>
        <div className="rounded-2xl bg-white p-4 text-xs text-[#0B1120] shadow-sm space-y-2.5">
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Total pool per round</span>
            <span className="font-bold">{formatNaira(totalPool, false)}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Duration</span>
            <span className="font-bold">{maxMembers} rounds</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Start date</span>
            <span className="font-bold">
              {startDateLabel === "Starts when full"
                ? startDateLabel
                : formatDisplayDate(startDateLabel)}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Payout order</span>
            <span className="font-bold">
              {payoutArrangementLabel(payoutOrder)}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Security deposit</span>
            <span className="font-bold">
              {securityDepositEnabled
                ? `Enabled: ${formatNaira(securityDepositAmount, false)}`
                : "Not required"}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Early payout holdback</span>
            <span className="font-bold">
              {holdbackEnabled ? `Enabled: ${holdbackPercent}%` : "Not required"}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Late payment policy</span>
            <span className="font-bold">{latePolicy}</span>
          </div>
        </div>
      </section>
    </>
  );
}

export function JoinSafetyCards({
  onOpenContract,
}: {
  onOpenContract: () => void;
}) {
  return (
    <>
      <section className="rounded-2xl bg-[#FEF0B8] p-4 text-[#0B1120] flex items-start gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-amber-600">
          <Info className="h-4 w-4" aria-hidden="true" />
        </span>
        <div className="space-y-0.5">
          <p className="text-xs font-bold">Before you join</p>
          <p className="text-[11px] leading-relaxed text-[#0B1120]/85">
            Review all financial commitments, deposit requirements and circle
            rules. Your membership will be confirmed automatically once you meet
            the joining conditions and accept the terms.
          </p>
        </div>
      </section>

      <section className="rounded-2xl bg-[#38BDF8] p-4 text-[#0B1120] flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#0B4DFF]">
          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="space-y-1">
          <p className="text-xs font-bold">Protected by smart contract</p>
          <p className="text-[11px] leading-relaxed text-[#0B1120]/85">
            Circle contributions, payout conditions and recorded transactions
            are managed according to the agreed smart-contract rules.
          </p>
          <button
            type="button"
            onClick={onOpenContract}
            className="inline-flex items-center gap-0.5 pt-0.5 text-[11px] font-bold text-[#0B4DFF] hover:underline"
          >
            View contract activity
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>
    </>
  );
}
