"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, ShieldCheck, Users } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { formatNaira, frequencyLabel } from "@/lib/format";
import { useSusu } from "@/lib/susuvaultStore";

function JoinInviteContent() {
  const params = useParams<{ code: string }>();
  const router = useRouter();
  const { state, joinCircle } = useSusu();

  const rawCode = decodeURIComponent(params.code ?? "").toUpperCase();
  const existing = state.circles.find(
    (c) => c.inviteCode.toUpperCase() === rawCode
  );

  async function handleJoin() {
    if (existing) {
      router.push(`/circles/${existing.id}`);
      return;
    }
    const res = await joinCircle(rawCode);
    if (res.ok && res.circle) {
      router.push(`/circles/${res.circle.id}`);
    }
  }

  return (
    <main className="min-h-screen bg-[#0B1120] text-white flex items-center justify-center px-5 py-10">
      <div className="w-full max-w-[400px] space-y-6">
        <div className="flex items-center justify-between">
          <BrandLogo variant="inline" href="/" />
          <Link
            href="/circles"
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-300 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Circles
          </Link>
        </div>

        <section className="rounded-3xl bg-white text-[#0B1120] p-6 space-y-5 shadow-2xl">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E0F2FE] px-3 py-1 text-xs font-bold text-[#0B4DFF]">
              <Users className="h-3.5 w-3.5" />
              Circle Invitation
            </span>
            <span className="font-mono text-xs font-bold text-slate-500">
              {rawCode || "INVITE"}
            </span>
          </div>

          <div className="space-y-1">
            <h1 className="text-xl font-extrabold">
              {existing ? existing.name : `Community Circle (${rawCode})`}
            </h1>
            <p className="text-xs text-slate-500">
              {existing
                ? `Created by ${existing.creator} · ${existing.maxMembers} members · ${frequencyLabel(existing.frequency)}`
                : "Invite-only Soroban savings circle on Stellar Testnet."}
            </p>
          </div>

          <div className="rounded-2xl bg-[#BAE6FD]/60 p-4 grid grid-cols-2 gap-3 text-xs">
            <div>
              <p className="text-slate-600">Contribution</p>
              <p className="text-base font-extrabold mt-0.5">
                {formatNaira(existing ? existing.contribution : 15000, false)}
              </p>
            </div>
            <div>
              <p className="text-slate-600">Pool per round</p>
              <p className="text-base font-extrabold mt-0.5">
                {formatNaira(
                  existing ? existing.contribution * existing.maxMembers : 90000,
                  false
                )}
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-[#E0F2FE] p-3 flex items-start gap-2.5 text-xs">
            <ShieldCheck className="h-4 w-4 text-[#0B4DFF] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Contributions and rotating payouts are enforced by a Stellar
              Soroban smart contract.
            </p>
          </div>

          <button
            type="button"
            onClick={handleJoin}
            className="w-full rounded-full bg-[#0B4DFF] py-3 text-sm font-semibold text-white hover:bg-[#0940D6] transition-colors"
          >
            {existing ? "Open circle details" : "Join this circle"}
          </button>
        </section>
      </div>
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
