import Link from "next/link";
import { formatNaira, frequencyLabel } from "@/lib/format";
import type { SavingsCircle } from "@/lib/types";

export function ActiveCirclesList({ circles }: { circles: SavingsCircle[] }) {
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
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {circles.map((circle) => {
          const pct =
            circle.totalRounds > 0
              ? Math.round((circle.currentRound / circle.totalRounds) * 100)
              : 0;
          return (
            <Link
              key={circle.id}
              href={`/circles/${circle.id}`}
              className="block rounded-2xl bg-white text-[#0B1120] p-4 space-y-2.5 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold">{circle.name}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {formatNaira(circle.contribution, false)}{" "}
                    {frequencyLabel(circle.frequency).toLowerCase()}
                  </p>
                </div>
                <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-600">
                  {circle.status === "upcoming" ? "Open" : "Active"}
                </span>
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>
                    Round {circle.currentRound} of {circle.totalRounds}
                  </span>
                  <span className="font-semibold text-[#0B1120]">{pct}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#38BDF8]"
                    style={{ width: `${Math.max(pct, 6)}%` }}
                  />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
