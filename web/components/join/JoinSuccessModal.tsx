"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import { formatNaira, frequencyLabel } from "@/lib/format";
import type { SavingsCircle } from "@/lib/types";

interface JoinSuccessModalProps {
  circle: SavingsCircle | null;
}

export function JoinSuccessModal({ circle }: JoinSuccessModalProps) {
  if (!circle) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="join-success-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-5 backdrop-blur-xs"
    >
      <div className="w-full max-w-[380px] rounded-3xl bg-white p-6 text-center text-[#0B1120] shadow-2xl sm:p-7 space-y-5">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#7DD3FC] to-[#0EA5E9] text-white shadow-lg shadow-sky-400/30">
          <Check className="h-8 w-8" strokeWidth={3} aria-hidden="true" />
        </div>

        <div className="space-y-1.5">
          <h2
            id="join-success-title"
            className="text-xl font-extrabold tracking-tight text-[#0B1120]"
          >
            You are in!
          </h2>
          <p className="text-xs leading-relaxed text-slate-500">
            You&apos;ve successfully joined {circle.name}. Your savings journey
            starts here.
          </p>
        </div>

        <div className="rounded-2xl bg-slate-50 border border-slate-100 p-4 text-left space-y-1">
          <p className="text-[11px] font-medium text-slate-400">Your circle</p>
          <p className="text-sm font-bold text-[#0B1120]">{circle.name}</p>
          <p className="text-xs text-slate-500">
            {formatNaira(circle.contribution, false)} ·{" "}
            {frequencyLabel(circle.frequency)} · {circle.maxMembers} members
          </p>
        </div>

        <Link
          href={`/circles/${circle.id}`}
          className="block w-full rounded-full bg-[#0B4DFF] py-3 text-sm font-semibold text-white shadow-md shadow-[#0B4DFF]/25 transition-colors hover:bg-[#0940D6]"
        >
          Go to circle
        </Link>
      </div>
    </div>
  );
}
