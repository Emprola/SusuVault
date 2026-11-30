import Link from "next/link";
import { formatNaira, frequencyLabel } from "@/lib/format";
import type { SavingsCircle } from "@/lib/types";

interface ActiveCirclesListProps {
  circles: SavingsCircle[];
  totalCircles?: number;
}

export function ActiveCirclesList({
  circles,
  totalCircles = circles.length,
}: ActiveCirclesListProps) {
  const hasCompletedPast = totalCircles > 0 && circles.length === 0;

  return (
    <section className="space-y-2.5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-white">My active circles</h2>
        <Link
          href="/circles"
          className="text-xs font-medium text-[#38BDF8] hover:underline"
        >
          See all
        </Link>
      </div>

      {circles.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 text-center space-y-2">
          <p className="text-sm font-semibold text-white">
            {hasCompletedPast
              ? "No active circles right now"
              : "No savings circles yet"}
          </p>
          <p className="text-xs text-slate-400">
            {hasCompletedPast
              ? "You've completed a circle! Start a new savings circle or join one with an invitation code."
              : "Create your first savings circle or join one with an invitation code."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {circles.map((circle) => {
            const isRecruiting = circle.status === "upcoming";
            const pct =
              !isRecruiting && circle.totalRounds > 0
                ? Math.round((circle.currentRound / circle.totalRounds) * 100)
                : 0;
            return (
              <Link
                key={circle.id}
                href={`/circles/${circle.id}`}
                className="block rounded-2xl bg-white text-[#0B1120] p-4 space-y-2.5 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-bold truncate">{circle.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {formatNaira(circle.contribution, false)}{" "}
                      {frequencyLabel(circle.frequency).toLowerCase()}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-600">
                    {isRecruiting ? "Recruiting" : "Active"}
                  </span>
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>
                      {isRecruiting
                        ? `${circle.memberCount} of ${circle.maxMembers} members joined`
                        : `Round ${circle.currentRound} of ${circle.totalRounds}`}
                    </span>
                    <span className="font-semibold text-[#0B1120]">{pct}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#38BDF8]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
