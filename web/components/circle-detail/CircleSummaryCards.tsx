"use client";

import { ChevronRight } from "lucide-react";
import { formatNaira } from "@/lib/format";
import type { SavingsCircle } from "@/lib/types";

interface CircleSummaryCardsProps {
  circle: SavingsCircle;
  userHasPaidRound: boolean;
  contributing?: boolean;
  onContribute: () => void;
  onToggleSchedule: () => void;
}

export function CircleSummaryCards({
  circle,
  userHasPaidRound,
  contributing = false,
  onContribute,
  onToggleSchedule,
}: CircleSummaryCardsProps) {
  const completedRounds =
    circle.status === "completed"
      ? circle.totalRounds
      : Math.max(0, circle.currentRound - 1);
  const pct =
    circle.totalRounds > 0
      ? Math.round((completedRounds / circle.totalRounds) * 100)
      : 0;
  const totalPool = circle.contribution * circle.maxMembers;

  const badgeStyle =
    circle.status === "completed"
      ? "bg-emerald-50 text-emerald-600"
      : circle.status === "upcoming"
        ? "bg-sky-50 text-sky-700"
        : "bg-emerald-50 text-emerald-600";

  const badgeLabel =
    circle.status === "completed"
      ? "Completed"
      : circle.status === "upcoming"
        ? "Open"
        : "Active";

  const isForming = circle.status === "upcoming";
  const buttonDisabled = userHasPaidRound || contributing || isForming;

  const buttonLabel = isForming
    ? "Waiting for members to join"
    : contributing
      ? "Confirming on Stellar..."
      : userHasPaidRound
        ? "Paid for this round"
        : "Make contribution";

  return (
    <div className="space-y-4">
      <section className="rounded-2xl bg-white text-[#0B1120] p-4 space-y-3.5 shadow-sm">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs text-slate-500">Total pool per round</p>
            <p className="text-xl font-extrabold mt-0.5">
              {formatNaira(totalPool, false)}
            </p>
          </div>
          <span
            className={`rounded-md px-2.5 py-0.5 text-[11px] font-semibold ${badgeStyle}`}
          >
            {badgeLabel}
          </span>
        </div>

        <div className="border-t border-slate-100 pt-3 grid grid-cols-2 gap-3">
          <div>
            <p className="text-[11px] text-slate-500">Contribution</p>
            <p className="text-sm font-bold mt-0.5">
              {formatNaira(circle.contribution, false)}
            </p>
            <p className="text-[10px] text-slate-400">Per round</p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500">Your payout position</p>
            <p className="text-sm font-bold mt-0.5">{circle.payoutPosition}</p>
            <p className="text-[10px] text-slate-400">Scheduled slot</p>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-slate-600 font-medium">Circle progress</span>
            <span className="font-bold text-[#0B1120]">{pct}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#38BDF8] transition-all"
              style={{
                width: `${Math.max(pct, circle.currentRound > 0 ? 6 : 2)}%`,
              }}
            />
          </div>
          <p className="text-[11px] text-slate-500">
            {completedRounds} of {circle.totalRounds} payout rounds completed
            {circle.status === "active"
              ? ` · Round ${circle.currentRound} in progress`
              : ""}
          </p>
        </div>
      </section>

      {circle.status !== "completed" && (
        <section className="rounded-2xl bg-[#BAE6FD] text-[#0B1120] p-4 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-[#0B1120]/80">
                Your next contribution
              </p>
              <p className="text-xl font-extrabold mt-0.5">
                {formatNaira(circle.contribution, false)}
              </p>
            </div>
            <span
              className={`rounded-md px-2.5 py-0.5 text-[11px] font-semibold ${
                userHasPaidRound
                  ? "bg-emerald-50 text-emerald-700"
                  : circle.dueSoon
                    ? "bg-rose-50 text-rose-500"
                    : "bg-white/80 text-[#0B1120]"
              }`}
            >
              {userHasPaidRound
                ? "Paid"
                : circle.dueSoon
                  ? "Due soon"
                  : "Upcoming"}
            </span>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-[#0B1120]/75">Due {circle.dueDateFull}</span>
            <button
              type="button"
              onClick={onToggleSchedule}
              className="inline-flex items-center gap-0.5 font-semibold text-[#0B4DFF] hover:underline"
            >
              View schedule
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onContribute}
            disabled={buttonDisabled}
            className={`w-full rounded-full py-2.5 text-sm font-semibold text-white transition-colors ${
              userHasPaidRound
                ? "bg-emerald-600 opacity-90"
                : "bg-[#0B4DFF] hover:bg-[#0940D6] disabled:opacity-60 disabled:cursor-not-allowed"
            }`}
          >
            {buttonLabel}
          </button>
        </section>
      )}
    </div>
  );
}