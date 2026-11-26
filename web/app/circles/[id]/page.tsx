"use client";
import { Suspense } from "react";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, Copy, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { formatNaira } from "@/lib/format";
import { useSusu } from "@/lib/mock-store";

function CircleDetailContent() {
  const params = useParams<{ id: string }>();
  const { state, contributeToCircle, showToast } = useSusu();
  const circle = state.circles.find((c) => c.id === params.id);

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

  const pct =
    circle.totalRounds > 0
      ? Math.round((circle.currentRound / circle.totalRounds) * 100)
      : 0;

  function copyInvite() {
    if (!circle) return;
    navigator.clipboard?.writeText(circle.inviteCode).catch(() => {});
    showToast(`Copied invite code ${circle.inviteCode}`);
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-2">
          <Link
            href="/circles"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            My circles
          </Link>
          <span className="rounded-full bg-[#E0F2FE] px-3 py-1 text-[11px] font-semibold text-[#0B1120]">
            Soroban Vault · {circle.contractAddress}
          </span>
        </div>

        <section className="rounded-2xl bg-[#38BDF8] text-[#0B1120] p-5 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h1 className="text-xl font-extrabold">{circle.name}</h1>
              <p className="text-xs text-[#0B1120]/80 mt-0.5">
                Created by {circle.creator} · {circle.members} members
              </p>
            </div>
            <span className="rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold capitalize">
              {circle.status}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 border-t border-[#0B1120]/15 pt-3.5">
            <div>
              <p className="text-[11px] text-[#0B1120]/75">Per round</p>
              <p className="text-lg font-extrabold">
                {formatNaira(circle.contribution, false)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#0B1120]/75">Next payout pot</p>
              <p className="text-lg font-extrabold">
                {formatNaira(circle.nextPayoutAmount, false)}
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold">
              <span>
                Round {circle.currentRound} of {circle.totalRounds}
              </span>
              <span>{pct}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-[#0B1120]/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#0B4DFF]"
                style={{ width: `${Math.max(pct, 6)}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            {circle.status !== "completed" && (
              <button
                type="button"
                onClick={() => contributeToCircle(circle.id)}
                className="rounded-xl bg-[#0B4DFF] py-2.5 text-xs font-semibold text-white hover:bg-[#0940D6] transition-colors"
              >
                Contribute {formatNaira(circle.contribution, false)}
              </button>
            )}
            <button
              type="button"
              onClick={copyInvite}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl bg-white py-2.5 text-xs font-semibold text-[#0B1120] hover:bg-slate-100 transition-colors ${
                circle.status === "completed" ? "col-span-2" : ""
              }`}
            >
              <Copy className="h-3.5 w-3.5" />
              Code: {circle.inviteCode}
            </button>
          </div>
        </section>

        <section className="rounded-2xl bg-[#E0F2FE] text-[#0B1120] p-4 flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-[#0B4DFF] shrink-0 mt-0.5" />
          <p className="text-xs leading-relaxed">
            <strong>Smart contract enforced:</strong> Funds go directly into the
            Stellar Soroban vault and pay out automatically in rotation. No
            treasurer ever touches the group&apos;s money.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-sm font-semibold text-white">Payout schedule</h2>
          <div className="rounded-2xl bg-white text-[#0B1120] divide-y divide-slate-100">
            {circle.schedule.map((slot) => (
              <div
                key={slot.slot}
                className="flex items-center justify-between p-4 text-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E0F2FE] font-bold text-[#0B4DFF]">
                    {slot.slot}
                  </span>
                  <div>
                    <p className="font-bold text-sm">{slot.memberName}</p>
                    <p className="text-slate-500">{slot.payoutDate}</p>
                  </div>
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${
                    slot.status === "paid"
                      ? "bg-emerald-50 text-emerald-700"
                      : slot.status === "current"
                        ? "bg-sky-50 text-[#0B4DFF]"
                        : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {slot.status === "paid" && (
                    <CheckCircle2 className="h-3 w-3" />
                  )}
                  {slot.status}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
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
