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
        className="block rounded-2xl bg-white text-[#0B1120] p-4 shadow-sm hover:shadow-md transition-shadow space-y-3"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-[15px] font-bold leading-snug">{circle.name}</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Created by {circle.creator} · {circle.members} members
            </p>
          </div>
          <span className="rounded-md bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600">
            Completed
          </span>
        </div>

        <div className="border-t border-slate-100 pt-3 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Your total contribution</span>
            <span className="font-bold text-[#0B1120]">
              {formatNaira(circle.totalContributed, false)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Your payout</span>
            <span className="font-bold text-[#0B1120]">
              {formatNaira(
                circle.payoutReceived ?? circle.nextPayoutAmount,
                false
              )}{" "}
              <span className="font-medium text-slate-500">· Received</span>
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
      className="block rounded-2xl bg-white text-[#0B1120] p-4 shadow-sm hover:shadow-md transition-shadow space-y-3.5"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-[15px] font-bold leading-snug">{circle.name}</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Created by {circle.creator} · {circle.members} members
          </p>
        </div>
        <span className="shrink-0 rounded-md bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600">
          {isRecruiting ? "Recruiting" : "Active"}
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
          <span className="text-slate-500">Circle progress</span>
          <span className="font-semibold text-[#0B1120]">
            {isRecruiting
              ? `${circle.memberCount} of ${circle.maxMembers} joined`
              : `${circle.currentRound} of ${circle.totalRounds} rounds`}
          </span>
        </div>
        <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
          <div
            className="h-full rounded-full bg-[#38BDF8] transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div>
        <p className="text-[11px] text-slate-500">Next contribution</p>
        <p className="text-sm font-bold text-[#0B1120] mt-0.5">
          {isRecruiting ? "Waiting for circle to fill" : circle.nextContributionDate}
        </p>
      </div>
    </Link>
  );
}
