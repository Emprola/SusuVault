"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useState } from "react";
import { AlertCircle, ChevronLeft } from "lucide-react";
import {
  JoinCircleSummarySection,
  JoinSafetyCards,
} from "@/components/join/JoinCircleDetails";
import { JoinContractModal } from "@/components/join/JoinContractModal";
import { JoinSuccessModal } from "@/components/join/JoinSuccessModal";
import { PayoutSlotDropdown } from "@/components/join/PayoutSlotDropdown";
import { useSusu } from "@/lib/susuvaultStore";
import type { SavingsCircle } from "@/lib/types";

const ALREADY_JOINED_MSG =
  "You're already in this circle — you can't join using your own invite code. Share it with others to invite them.";

function JoinInviteContent() {
  const params = useParams<{ code: string }>();
  const router = useRouter();
  const { state, joinCircle } = useSusu();

  const rawCode = decodeURIComponent(params.code ?? "").trim().toUpperCase();
  const existing = state.circles.find(
    (c) =>
      c.inviteCode.toUpperCase() === rawCode &&
      (c.schedule.length === 0 || c.schedule.some((m) => m.isCurrentUser))
  );

  const maxMembers = existing?.maxMembers ?? 6;
  const takenSlots = existing ? existing.schedule.map((s) => s.slot) : [1];
  const takenCount = existing ? existing.memberCount : takenSlots.length;
  const firstAvailableSlot =
    Array.from({ length: maxMembers }, (_, i) => i + 1).find(
      (s) => !takenSlots.includes(s)
    ) ?? maxMembers;

  const [selectedSlot, setSelectedSlot] = useState<number>(firstAvailableSlot);
  const [agreed, setAgreed] = useState(false);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [joinedCircle, setJoinedCircle] = useState<SavingsCircle | null>(null);
  const [showContractModal, setShowContractModal] = useState(false);

  async function handleJoin() {
    if (joining || existing || !agreed) return;
    setError(null);
    setJoining(true);

    try {
      const res = await joinCircle(rawCode);
      if (!res.ok) {
        if (res.circle) {
          router.push(`/circles/${res.circle.id}`);
          return;
        }
        setError(res.message);
        return;
      }
      if (res.circle) {
        setJoinedCircle(res.circle);
      }
    } finally {
      setJoining(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#0B1120] text-white">
      <div className="mx-auto w-full max-w-[430px] md:max-w-xl px-4 md:px-6 py-6 pb-14 space-y-5">
        <header className="flex items-start gap-2.5">
          <Link
            href="/circles"
            aria-label="Back to circles"
            className="mt-0.5 rounded-full p-1 text-white hover:bg-slate-800 transition-colors"
          >
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white">
              Join Circle
            </h1>
            <p className="text-xs text-slate-300 mt-0.5">
              Go through the details before deciding to join
            </p>
          </div>
        </header>

        {existing && (
          <div
            role="alert"
            className="rounded-2xl border border-amber-400/40 bg-amber-400/15 p-4 flex items-start gap-3 text-xs text-amber-100"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-amber-300"
              aria-hidden="true"
            />
            <p className="leading-relaxed font-medium">{ALREADY_JOINED_MSG}</p>
          </div>
        )}

        <JoinCircleSummarySection
          name={existing?.name ?? `Savings Circle (${rawCode || "INVITE"})`}
          description={
            existing?.description ??
            "Invite-only savings circle secured by SusuVault smart-contract rules."
          }
          contribution={existing?.contribution ?? 50000}
          maxMembers={maxMembers}
          takenCount={takenCount}
          frequency={existing?.frequency ?? "monthly"}
          startDateLabel={existing?.firstContributionDate ?? "Starts when full"}
          payoutOrder={existing?.payoutOrder ?? "fixed"}
          securityDepositEnabled={existing?.securityDepositEnabled ?? false}
          securityDepositAmount={existing?.securityDepositAmount ?? 0}
          holdbackEnabled={existing?.holdbackEnabled ?? false}
          holdbackPercent={existing?.holdbackPercent ?? 0}
          latePolicy={existing?.latePolicy ?? "Grace period: 24 hours"}
          onOpenContract={() => setShowContractModal(true)}
        />

        {!existing && (
          <PayoutSlotDropdown
            maxMembers={maxMembers}
            takenSlots={takenSlots}
            selectedSlot={selectedSlot}
            onSelect={setSelectedSlot}
          />
        )}

        <JoinSafetyCards onOpenContract={() => setShowContractModal(true)} />

        {existing ? (
          <Link
            href={`/circles/${existing.id}`}
            className="block w-full rounded-full bg-[#0B4DFF] py-3.5 text-center text-[15px] font-semibold text-white shadow-lg shadow-[#0B4DFF]/25 transition-colors hover:bg-[#0940D6]"
          >
            Go to circle details
          </Link>
        ) : (
          <>
            <label className="flex items-start gap-2.5 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-500 accent-[#0B4DFF]"
              />
              <span className="leading-relaxed">
                I agree to make the required contributions throughout the
                circle&apos;s agreed duration, subject to its published rules.
              </span>
            </label>

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2.5 text-xs font-medium text-rose-300"
              >
                {error}
              </p>
            )}

            <button
              type="button"
              onClick={handleJoin}
              disabled={joining || !agreed}
              className="w-full rounded-full bg-[#0B4DFF] py-3.5 text-[15px] font-semibold text-white shadow-lg shadow-[#0B4DFF]/25 transition-colors hover:bg-[#0940D6] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {joining ? "Joining on Stellar..." : "Join circle"}
            </button>
          </>
        )}
      </div>

      <JoinSuccessModal circle={joinedCircle} />
      <JoinContractModal
        open={showContractModal}
        contractAddress={existing?.contractAddress ?? "Stellar Soroban Vault"}
        inviteCode={rawCode || "INVITE"}
        onClose={() => setShowContractModal(false)}
      />
    </main>
  );
}

export default function JoinByCodePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0B1120]" />}>
      <JoinInviteContent />
    </Suspense>
  );
}
