"use client";

import Link from "next/link";
import { useState } from "react";
import { Plus, Users } from "lucide-react";
import { ActiveCirclesList } from "@/components/ActiveCirclesList";
import { AppShell } from "@/components/AppShell";
import { BrandLogo } from "@/components/BrandLogo";
import { CircleModals } from "@/components/CircleModals";
import { DashboardHeroCard } from "@/components/DashboardHeroCard";
import { NotificationBell } from "@/components/NotificationBell";
import { formatNaira } from "@/lib/format";
import { useSusu } from "@/lib/susuvaultStore";

export default function DashboardPage() {
  const { state, hideBalances, toggleHideBalances, contributeToCircle } =
    useSusu();
  const [modal, setModal] = useState<"create" | "join" | null>(null);
  const [contributingId, setContributingId] = useState<string | null>(null);

  const activeCircles = state.circles.filter((c) => c.status !== "completed");
  const completedCircles = state.circles.filter(
    (c) => c.status === "completed"
  );
  const upcomingCircle =
    activeCircles.find((c) => c.status === "active" && c.dueSoon) ??
    activeCircles.find((c) => c.status === "active") ??
    activeCircles[0];
  const nextPayoutCircle =
    activeCircles.find((c) => c.status === "active") ?? activeCircles[0];

  async function handleQuickContribute(circleId: string) {
    if (contributingId) return;
    setContributingId(circleId);
    try {
      await contributeToCircle(circleId);
    } finally {
      setContributingId(null);
    }
  }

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
                {state.user.name
                  ? `Good morning, ${state.user.name}`
                  : "Good morning"}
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
          <Link
            href="/circles/create"
            className="rounded-xl bg-[#0B4DFF] text-white py-3.5 px-3 flex flex-col items-center justify-center gap-1.5 hover:bg-[#0940D6] transition-colors shadow-md shadow-[#0B4DFF]/20"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#0B4DFF]">
              <Plus className="h-4 w-4" strokeWidth={2.5} />
            </span>
            <span className="text-xs font-semibold">Create a circle</span>
          </Link>

          <button
            type="button"
            onClick={() => setModal("join")}
            className="rounded-xl border border-[#38BDF8]/20 bg-[#111A2E] text-white py-3.5 px-3 flex flex-col items-center justify-center gap-1.5 hover:border-[#38BDF8]/45 hover:bg-[#152038] transition-colors"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#38BDF8]/15 text-[#38BDF8]">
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
            <div className="rounded-2xl border border-[#0B4DFF]/10 bg-[#F7F9FF] text-[#0B1120] p-4 flex items-center justify-between gap-3 shadow-[0_12px_32px_rgba(11,77,255,0.08)]">
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-600 truncate">
                  {upcomingCircle.name}
                </p>
                <p className="text-lg font-extrabold mt-0.5">
                  {formatNaira(upcomingCircle.contribution, false)}
                </p>
                <p className="text-[11px] text-slate-500 mt-1">
                  {upcomingCircle.status === "upcoming"
                    ? `Waiting for circle to fill (${upcomingCircle.memberCount}/${upcomingCircle.maxMembers})`
                    : `Due ${upcomingCircle.dueDateFull}`}
                </p>
              </div>
              <div className="flex flex-col items-end gap-2.5 shrink-0">
                <span
                  className={`rounded-md px-2.5 py-0.5 text-[11px] font-semibold ${
                    upcomingCircle.status === "upcoming"
                      ? "bg-emerald-50 text-emerald-600"
                      : upcomingCircle.dueSoon
                        ? "bg-rose-50 text-rose-500"
                        : "border border-white/[0.08] bg-white/[0.06] text-slate-300"
                  }`}
                >
                  {upcomingCircle.status === "upcoming"
                    ? "Recruiting"
                    : upcomingCircle.dueSoon
                      ? "Due soon"
                      : "Upcoming"}
                </span>
                {upcomingCircle.status === "upcoming" ? (
                  <Link
                    href={`/circles/${upcomingCircle.id}`}
                    className="rounded-xl border border-[#0B4DFF]/15 bg-[#EAF0FF] px-4 py-2 text-xs font-semibold text-[#0B4DFF] hover:bg-[#DDE7FF] transition-colors"
                  >
                    View circle
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled={contributingId === upcomingCircle.id}
                    onClick={() => handleQuickContribute(upcomingCircle.id)}
                    className="rounded-xl bg-[#0B4DFF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0940D6] transition-colors disabled:opacity-60"
                  >
                    {contributingId === upcomingCircle.id
                      ? "Confirming on Stellar..."
                      : "Contribute"}
                  </button>
                )}
              </div>
            </div>
          </section>
        )}

        <ActiveCirclesList circles={activeCircles} totalCircles={state.circles.length} />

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
              className="block rounded-2xl border border-[#0B4DFF]/10 bg-gradient-to-r from-[#EAF0FF] to-[#E5F6FF] p-4 space-y-1 text-[#0B1120] shadow-[0_12px_32px_rgba(11,77,255,0.08)] hover:border-[#0B4DFF]/30 transition-colors"
            >
              <p className="text-xs font-semibold text-slate-600">
                {nextPayoutCircle.name}
              </p>
              <p className="text-xl font-extrabold">
                {hideBalances
                  ? "••••••"
                  : formatNaira(nextPayoutCircle.nextPayoutAmount, false)}
              </p>
              <p className="text-xs text-slate-500">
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
