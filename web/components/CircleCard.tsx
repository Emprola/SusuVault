import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { formatNaira } from "@/lib/format";
import type { SavingsCircle } from "@/lib/types";

interface CircleCardProps {
  circle: SavingsCircle;
}

export function CircleCard({ circle }: CircleCardProps) {
  const isRecruiting = circle.status === "upcoming";
  const progress =
    !isRecruiting && circle.totalRounds > 0
      ? Math.round((circle.currentRound / circle.totalRounds) * 100)
      : 0;

  if (circle.status === "completed") {
    return (
      <Link
        href={`/circles/${circle.id}`}
        className="fintech-press block rounded-2xl border border-[#0B4DFF]/10 bg-[#F7F9FF] text-[#0B1120] p-4 shadow-[0_12px_32px_rgba(11,77,255,0.10)] hover:-translate-y-0.5 space-y-3"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-[15px] font-bold leading-snug truncate">
              {circle.name}
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Created by {circle.creator} · {circle.members} members
            </p>
          </div>
          <span className="shrink-0 rounded-full border border-emerald-200/80 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
            Completed
          </span>
        </div>

        <div className="border-t border-slate-100 pt-3 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Your total contribution</span>
            <span className="font-bold text-[#0B1120] tabular-nums">
              {formatNaira(circle.totalContributed, false)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Your payout</span>
            <span className="font-bold text-[#0B1120] tabular-nums">
              {formatNaira(
                circle.payoutReceived ?? circle.nextPayoutAmount,
                false
              )}{" "}
              <span className="font-medium text-emerald-600">· Received</span>
            </span>
          </div>
        </div>

        <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#0B4DFF]">
          View circle history
          <ChevronRight className="h-3.5 w-3.5" />
        </span>
      </Link>
    );
  }

  return (
    <Link
      href={`/circles/${circle.id}`}
      className="fintech-press block rounded-2xl border border-[#0B4DFF]/10 bg-[#F7F9FF] text-[#0B1120] p-4 shadow-[0_12px_32px_rgba(11,77,255,0.10)] hover:-translate-y-0.5 space-y-3.5"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-[15px] font-bold leading-snug truncate">
            {circle.name}
          </h3>
          <p className="text-xs text-slate-600 mt-0.5">
            Created by {circle.creator} · {circle.members} members
          </p>
        </div>
        <span
          className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
            isRecruiting
              ? "border-sky-200/80 bg-sky-50 text-sky-700"
              : "border-emerald-200/80 bg-emerald-50 text-emerald-700"
          }`}
        >
          {isRecruiting ? "Recruiting" : "Active"}
        </span>
      </div>

      <div className="border-t border-slate-100 pt-3 grid grid-cols-2 gap-3">
        <div>
          <p className="text-[11px] text-slate-600">Contribution</p>
          <p className="text-sm font-bold mt-0.5 tabular-nums">
            {formatNaira(circle.contribution, false)}
          </p>
          <p className="text-[10px] text-slate-600">Per round</p>
        </div>
        <div>
          <p className="text-[11px] text-slate-600">Your payout position</p>
          <p className="text-sm font-bold mt-0.5 tabular-nums">
            {circle.payoutPosition}
          </p>
          <p className="text-[10px] text-slate-600">Scheduled slot</p>
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-slate-600">Circle progress</span>
          <span className="font-semibold text-[#0B1120] tabular-nums">
            {isRecruiting
              ? `${circle.memberCount} of ${circle.maxMembers} joined`
              : `${circle.currentRound} of ${circle.totalRounds} rounds`}
          </span>
        </div>
        <div className="h-2 w-full rounded-full bg-[#DDE7FF] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#0B4DFF] to-[#38BDF8] transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div>
        <p className="text-[11px] text-slate-600">Next contribution</p>
        <p className="text-sm font-bold text-[#0B1120] mt-0.5 tabular-nums">
          {isRecruiting
            ? "Waiting for circle to fill"
            : circle.nextContributionDate}
        </p>
      </div>
    </Link>
  );
}
