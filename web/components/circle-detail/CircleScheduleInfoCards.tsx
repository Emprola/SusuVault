"use client";

import { ChevronRight, ShieldCheck } from "lucide-react";
import { formatNaira, formatOrdinal, frequencyLabel } from "@/lib/format";
import type { SavingsCircle } from "@/lib/types";

interface CircleScheduleInfoCardsProps {
  circle: SavingsCircle;
  showFullSchedule: boolean;
  onToggleSchedule: () => void;
  onOpenRules: () => void;
  onOpenActivity: () => void;
}

export function CircleScheduleInfoCards({
  circle,
  showFullSchedule,
  onToggleSchedule,
  onOpenRules,
  onOpenActivity,
}: CircleScheduleInfoCardsProps) {
  return (
    <>
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white">Payout schedule</h2>
          <button
            type="button"
            onClick={onToggleSchedule}
            className="text-xs font-medium text-[#38BDF8] hover:underline"
          >
            {showFullSchedule ? "Hide rotation" : "Full rotation"}
          </button>
        </div>
        <div className="rounded-2xl bg-white text-[#0B1120] p-4 space-y-2.5 text-xs shadow-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">Your payout position</span>
            <span className="font-bold">{circle.payoutPosition}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Estimated payout</span>
            <span className="font-bold">
              {formatNaira(circle.contribution * circle.maxMembers, false)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Expected round</span>
            <span className="font-bold">Round {circle.expectedRound}</span>
          </div>

          {showFullSchedule && (
            <div className="border-t border-slate-100 pt-3 mt-2 space-y-2">
              {circle.schedule.map((slot) => (
                <div
                  key={slot.slot}
                  className="flex items-center justify-between text-[11px]"
                >
                  <span className="font-medium text-slate-700">
                    {formatOrdinal(slot.slot)} · {slot.memberName}
                  </span>
                  <span className="text-slate-500">{slot.payoutDate}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="space-y-2.5">
        <h2 className="text-sm font-semibold text-white">Circle information</h2>
        <div className="rounded-2xl bg-white text-[#0B1120] p-4 space-y-2.5 text-xs shadow-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">Contribution per member</span>
            <span className="font-bold">
              {formatNaira(circle.contribution, false)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Group size</span>
            <span className="font-bold">{circle.maxMembers} members</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Frequency</span>
            <span className="font-bold">
              {frequencyLabel(circle.frequency)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Security deposit</span>
            <span className="font-bold">
              {circle.securityDepositEnabled ? "Required" : "Not required"}
            </span>
          </div>
          <div className="flex justify-between items-center pt-0.5">
            <span className="text-slate-500">Circle rules</span>
            <button
              type="button"
              onClick={onOpenRules}
              className="inline-flex items-center gap-0.5 font-semibold text-[#0B4DFF] hover:underline"
            >
              View rules
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      <section className="rounded-2xl bg-[#38BDF8] text-[#0B1120] p-4 flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#0B4DFF]">
          <ShieldCheck className="h-5 w-5" />
        </span>
        <div className="space-y-1">
          <p className="text-xs font-bold">Protected by smart contract</p>
          <p className="text-[11px] text-[#0B1120]/85 leading-relaxed">
            Circle contributions, payout conditions and recorded transactions
            are managed according to the agreed smart-contract rules.
          </p>
          <button
            type="button"
            onClick={onOpenActivity}
            className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#0B4DFF] hover:underline pt-0.5"
          >
            View contract activity
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>
    </>
  );
}
