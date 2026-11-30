"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useState } from "react";
import { ArrowLeft, Calendar, Clock, Copy, Users } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { BrandLogo } from "@/components/BrandLogo";
import { CircleInfoModals } from "@/components/circle-detail/CircleInfoModals";
import { CircleMembersCard } from "@/components/circle-detail/CircleMembersCard";
import { CircleScheduleInfoCards } from "@/components/circle-detail/CircleScheduleInfoCards";
import { CircleSummaryCards } from "@/components/circle-detail/CircleSummaryCards";
import { frequencyLabel } from "@/lib/format";
import { useSusu } from "@/lib/susuvaultStore";

function CircleDetailContent() {
  const params = useParams<{ id: string }>();
  const { state, isHydrating, contributeToCircle, showToast } = useSusu();
  const [showFullSchedule, setShowFullSchedule] = useState(false);
  const [modal, setModal] = useState<"rules" | "activity" | null>(null);
  const [contributing, setContributing] = useState(false);

  const circle = state.circles.find((c) => c.id === params.id);

  if (!circle && isHydrating) {
    return (
      <AppShell>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 text-center">
          <p className="text-sm text-slate-300">Loading circle details...</p>
        </div>
      </AppShell>
    );
  }

  if (!circle) {
    return (
      <AppShell>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 text-center space-y-3">
          <h1 className="text-lg font-bold">Circle not found</h1>
          <Link
            href="/circles"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#38BDF8] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to My Circles
          </Link>
        </div>
      </AppShell>
    );
  }

  const mySlot = circle.schedule.find((s) => s.isCurrentUser);
  const userHasPaidRound = mySlot?.contributionStatus === "paid";

  function copyInviteLink() {
    if (!circle) return;
    navigator.clipboard
      ?.writeText(`https://susuvault.app/join/${circle.inviteCode}`)
      .catch(() => {});
    showToast(`Copied invite link (susuvault.app/join/${circle.inviteCode})`);
  }

  async function handleContribute() {
    if (!circle || contributing) return;
    setContributing(true);
    try {
      await contributeToCircle(circle.id);
    } finally {
      setContributing(false);
    }
  }

  return (
    <AppShell>
      <div className="space-y-5">
        <header className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="md:hidden">
              <BrandLogo variant="inline" href="/dashboard" />
            </div>
            <Link
              href="/circles"
              className="hidden md:inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to circles
            </Link>
            <button
              type="button"
              onClick={copyInviteLink}
              className="inline-flex items-center gap-1.5 rounded-full bg-slate-800/90 px-3 py-1 text-[11px] font-semibold text-[#38BDF8] hover:bg-slate-800 transition-colors"
            >
              <Copy className="h-3 w-3" />
              {circle.inviteCode}
            </button>
          </div>

          <div>
            <h1 className="text-[22px] md:text-2xl font-bold tracking-tight text-white">
              {circle.name}
            </h1>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-300 mt-1">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3 text-slate-400" />
                Created by {circle.creator} · {circle.createdDate}
              </span>
              <span className="inline-flex items-center gap-1">
                <Users className="h-3 w-3 text-slate-400" />
                {circle.maxMembers} members
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3 w-3 text-slate-400" />
                {frequencyLabel(circle.frequency)}
              </span>
            </div>
          </div>
        </header>

        <CircleSummaryCards
          circle={circle}
          userHasPaidRound={userHasPaidRound}
          contributing={contributing}
          onContribute={handleContribute}
          onToggleSchedule={() => setShowFullSchedule((prev) => !prev)}
        />

        <CircleMembersCard
          maxMembers={circle.maxMembers}
          memberCount={circle.memberCount}
          creator={circle.creator}
          inviteCode={circle.inviteCode}
          isRecruiting={circle.status === "upcoming"}
          schedule={circle.schedule}
          onCopyInvite={copyInviteLink}
        />

        <CircleScheduleInfoCards
          circle={circle}
          showFullSchedule={showFullSchedule}
          onToggleSchedule={() => setShowFullSchedule((prev) => !prev)}
          onOpenRules={() => setModal("rules")}
          onOpenActivity={() => setModal("activity")}
        />
      </div>

      <CircleInfoModals
        mode={modal}
        circle={circle}
        transactions={state.transactions}
        onClose={() => setModal(null)}
      />
    </AppShell>
  );
}

export default function CircleDetailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0B1120]" />}>
      <CircleDetailContent />
    </Suspense>
  );
}