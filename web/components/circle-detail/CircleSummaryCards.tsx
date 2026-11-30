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
  const isRecruiting = circle.status === "upcoming";
  const completedRounds = isRecruiting
    ? 0
    : circle.status === "completed"
      ? circle.totalRounds
      : Math.max(0, circle.currentRound - 1);
  const pct =
    !isRecruiting && circle.totalRounds > 0
      ? Math.round((completedRounds / circle.totalRounds) * 100)
      : 0;
  const totalPool = circle.contribution * circle.maxMembers;

  const badgeLabel =
    circle.status === "completed"
      ? "Completed"
      : isRecruiting
        ? "Recruiting"
        : "Active";

  const buttonDisabled = userHasPaidRound || contributing || isRecruiting;
  const buttonLabel = isRecruiting
    ? "Make contribution"
    : contributing
      ? "Confirming on Stellar..."
      : userHasPaidRound
        ? "Paid for this round"
        : "Make contribution";

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-200/80 bg-white text-[#0B1120] p-4 sm:p-5 space-y-3.5 shadow-[0_8px_30px_rgba(0,0,0,0.22)]">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
              Total pool per round
            </p>
            <p className="font-display text-2xl font-extrabold tracking-[-0.025em] mt-0.5 tabular-nums">
              {formatNaira(totalPool, false)}
            </p>
          </div>
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
              isRecruiting
                ? "border-sky-200/80 bg-sky-50 text-sky-700"
                : "border-emerald-200/80 bg-emerald-50 text-emerald-700"
            }`}
          >
            {badgeLabel}
          </span>
        </div>

        <div className="border-t border-slate-100 pt-3 grid grid-cols-2 gap-3">
          <div>
            <p className="text-[11px] text-slate-500">Contribution</p>
            <p className="text-sm font-bold mt-0.5 tabular-nums">
              {formatNaira(circle.contribution, false)}
            </p>
            <p className="text-[10px] text-slate-400">Per round</p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500">Your payout position</p>
            <p className="text-sm font-bold mt-0.5 tabular-nums">
              {circle.payoutPosition}
            </p>
            <p className="text-[10px] text-slate-400">Scheduled slot</p>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-slate-600 font-medium">Circle progress</span>
            <span className="font-bold text-[#0B1120] tabular-nums">{pct}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#0B4DFF] to-[#38BDF8] transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-500 tabular-nums">
            {completedRounds} of {circle.totalRounds} payout rounds completed
            {circle.status === "active"
              ? ` · Round ${circle.currentRound} in progress`
              : isRecruiting
                ? ` · ${circle.memberCount} of ${circle.maxMembers} members joined`
                : ""}
          </p>
        </div>
      </section>

      {circle.status !== "completed" && (
        <section className="rounded-2xl border border-sky-200/80 bg-gradient-to-br from-[#E0F2FE] to-[#BAE6FD] text-[#0B1120] p-4 sm:p-5 space-y-3 shadow-sm">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-[#0B1120]/75">
                Your next contribution
              </p>
              <p className="font-display text-2xl font-extrabold tracking-[-0.025em] mt-0.5 tabular-nums">
                {formatNaira(circle.contribution, false)}
              </p>
            </div>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                isRecruiting
                  ? "border-slate-200/90 bg-white/90 text-slate-600"
                  : userHasPaidRound
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : circle.dueSoon
                      ? "border-rose-200 bg-rose-50 text-rose-600"
                      : "border-white/80 bg-white/85 text-[#0B1120]"
              }`}
            >
              {isRecruiting
                ? "Recruiting"
                : userHasPaidRound
                  ? "Paid"
                  : circle.dueSoon
                    ? "Due soon"
                    : "Upcoming"}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="text-[#0B1120]/75 tabular-nums">
              {isRecruiting
                ? "Waiting for circle to fill"
                : `Due ${circle.dueDateFull}`}
            </span>
            <button
              type="button"
              onClick={onToggleSchedule}
              className="inline-flex items-center gap-0.5 font-semibold text-[#0B4DFF] hover:underline shrink-0"
            >
              View schedule
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onContribute}
            disabled={buttonDisabled}
            className={`fintech-press w-full rounded-full py-2.5 text-sm font-semibold ${
              isRecruiting
                ? "bg-slate-300/90 text-slate-500 cursor-not-allowed"
                : userHasPaidRound
                  ? "bg-emerald-600 text-white opacity-95"
                  : "bg-[#0B4DFF] text-white ring-1 ring-inset ring-white/20 hover:bg-[#195BFF] disabled:opacity-60 disabled:cursor-not-allowed"
            }`}
          >
            {buttonLabel}
          </button>

          {isRecruiting && (
            <p className="text-center text-[11px] font-medium text-[#0B1120]/75 tabular-nums">
              Waiting for circle to fill ({circle.memberCount} of{" "}
              {circle.maxMembers} members joined)
            </p>
          )}
        </section>
      )}
    </div>
  );
}
