"use client";

import Link from "next/link";
import { useState } from "react";
import { Plus, Users } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { BrandLogo } from "@/components/BrandLogo";
import { CircleModals } from "@/components/CircleModals";
import { DashboardHeroCard } from "@/components/DashboardHeroCard";
import { NotificationBell } from "@/components/NotificationBell";
import { formatNaira } from "@/lib/format";
import { useSusu } from "@/lib/mock-store";

export default function DashboardPage() {
  const { state, hideBalances, toggleHideBalances, contributeToCircle } =
    useSusu();
  const [modal, setModal] = useState<"create" | "join" | null>(null);

  const activeCircles = state.circles.filter((c) => c.status !== "completed");
  const completedCircles = state.circles.filter(
    (c) => c.status === "completed"
  );
  const upcomingCircle =
    activeCircles.find((c) => c.dueSoon) ?? activeCircles[0];
  const nextPayoutCircle =
    activeCircles.find((c) => c.id === "family-savings-circle") ??
    activeCircles[0];

  return (
    <AppShell>
      <div className="space-y-6">
        <header className="space-y-3">
          <div className="md:hidden">
            <BrandLogo variant="inline" href="/dashboard" />
          </div>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-[22px] md:text-2xl font-bold tracking-tight text-white">
                Good morning, {state.user.name}
              </h1>
              <p className="text-xs md:text-sm text-slate-300 mt-0.5">
                Here&apos;s an overview of your savings activities.
              </p>
            </div>
            <NotificationBell />
          </div>
        </header>

        <DashboardHeroCard
          totalActiveSavings={state.totalActiveSavings}
          walletBalance={state.walletBalance}
          activeCount={activeCircles.length}
          completedCount={completedCircles.length}
          hideBalances={hideBalances}
          onToggleHide={toggleHideBalances}
        />

        <section className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setModal("create")}
            className="rounded-xl bg-[#0B4DFF] text-white py-3.5 px-3 flex flex-col items-center justify-center gap-1.5 hover:bg-[#0940D6] transition-colors shadow-md shadow-[#0B4DFF]/20"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#0B4DFF]">
              <Plus className="h-4 w-4" strokeWidth={2.5} />
            </span>
            <span className="text-xs font-semibold">Create a circle</span>
          </button>

          <button
            type="button"
            onClick={() => setModal("join")}
            className="rounded-xl bg-[#BAE6FD] text-[#0B1120] py-3.5 px-3 flex flex-col items-center justify-center gap-1.5 hover:bg-[#E0F2FE] transition-colors"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#0B1120]">
              <Users className="h-4 w-4" strokeWidth={2.2} />
            </span>
            <span className="text-xs font-semibold">Join a circle</span>
          </button>
        </section>

        {upcomingCircle && (
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">
                Upcoming contribution
              </h2>
              <Link
                href="/circles"
                className="text-xs font-medium text-[#38BDF8] hover:underline"
              >
                See all
              </Link>
            </div>
            <div className="rounded-2xl bg-white text-[#0B1120] p-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-slate-600">
                  {upcomingCircle.name}
                </p>
                <p className="text-lg font-extrabold mt-0.5">
                  {formatNaira(upcomingCircle.contribution, false)}
                </p>
                <p className="text-[11px] text-slate-500 mt-1">
                  Due {upcomingCircle.dueDateFull}
                </p>
              </div>
              <div className="flex flex-col items-end gap-2.5">
                <span className="rounded-md bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-500">
                  {upcomingCircle.dueSoon ? "Due soon" : "Upcoming"}
                </span>
                <button
                  type="button"
                  onClick={() => contributeToCircle(upcomingCircle.id)}
                  className="rounded-xl bg-[#0B4DFF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0940D6] transition-colors"
                >
                  Contribute
                </button>
              </div>
            </div>
          </section>
        )}

        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">
              My active circles
            </h2>
            <Link
              href="/circles"
              className="text-xs font-medium text-[#38BDF8] hover:underline"
            >
              See all
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {activeCircles.map((circle) => {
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
                        {circle.frequency}
                      </p>
                    </div>
                    <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-600">
                      Active
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>
                        Round {circle.currentRound} of {circle.totalRounds}
                      </span>
                      <span className="font-semibold text-[#0B1120]">
                        {pct}%
                      </span>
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

        {nextPayoutCircle && (
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">Next payout</h2>
              <Link
                href="/circles"
                className="text-xs font-medium text-[#38BDF8] hover:underline"
              >
                See all
              </Link>
            </div>
            <Link
              href={`/circles/${nextPayoutCircle.id}`}
              className="block rounded-2xl bg-[#BAE6FD] text-[#0B1120] p-4 space-y-1 hover:bg-[#E0F2FE] transition-colors"
            >
              <p className="text-xs font-semibold text-[#0B1120]/80">
                {nextPayoutCircle.name}
              </p>
              <p className="text-xl font-extrabold">
                {hideBalances
                  ? "••••••"
                  : formatNaira(nextPayoutCircle.nextPayoutAmount, false)}
              </p>
              <p className="text-xs text-[#0B1120]/75">
                Date: {nextPayoutCircle.nextPayoutDate}
              </p>
            </Link>
          </section>
        )}
      </div>

      <CircleModals mode={modal} onClose={() => setModal(null)} />
    </AppShell>
  );
}
