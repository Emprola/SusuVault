"use client";

import Link from "next/link";
import { Check, Copy } from "lucide-react";
import { useSusu } from "@/lib/susuvaultStore";
import type { SavingsCircle } from "@/lib/types";

interface SuccessModalProps {
  circle: SavingsCircle | null;
}

export function SuccessModal({ circle }: SuccessModalProps) {
  const { showToast } = useSusu();

  if (!circle) return null;

  const invitePath = `susuvault.app/join/${circle.inviteCode}`;

  function copyCode() {
    navigator.clipboard?.writeText(circle!.inviteCode).catch(() => {});
    showToast(`Copied invite code: ${circle?.inviteCode}`);
  }

  function copyLink() {
    navigator.clipboard?.writeText(`https://${invitePath}`).catch(() => {});
    showToast(`Copied invite link (${circle?.inviteCode})`);
  }

  function inviteMembers() {
    const message = `Join my "${circle?.name}" savings circle on SusuVault using invite code ${circle?.inviteCode}: https://${invitePath}`;
    navigator.clipboard?.writeText(message).catch(() => {});
    showToast("Invite message copied to clipboard");
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1120]/85 backdrop-blur-xs p-5">
      <div className="w-full max-w-sm rounded-3xl bg-white text-[#0B1120] p-6 text-center shadow-2xl space-y-5">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#7DD3FC] to-[#0EA5E9] shadow-lg shadow-sky-400/30">
          <Check className="h-8 w-8 text-white" strokeWidth={3} />
        </div>

        <div className="space-y-1.5">
          <h2 className="text-lg font-extrabold tracking-tight">
            Circle created successfully!
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            Your circle is live on Stellar Testnet. Share the invite code or link below.
          </p>
        </div>

        <div className="rounded-2xl bg-[#E0F2FE]/70 border border-[#38BDF8]/40 p-3.5 text-left space-y-1">
          <p className="text-[11px] font-medium text-slate-600">Invite code</p>
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-base font-extrabold tracking-wider text-[#0B4DFF]">
              {circle.inviteCode}
            </span>
            <button
              type="button"
              onClick={copyCode}
              aria-label="Copy invite code"
              className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-[#0B1120] shadow-xs hover:bg-slate-100 transition-colors"
            >
              <Copy className="h-3.5 w-3.5" />
              Copy code
            </button>
          </div>
        </div>

        <div className="rounded-2xl bg-slate-50 border border-slate-100 p-3.5 text-left space-y-1">
          <p className="text-[11px] text-slate-500">Circle invitation link</p>
          <div className="flex items-center justify-between gap-2">
            <Link
              href={`/join/${circle.inviteCode}`}
              className="text-xs font-bold text-[#0B1120] hover:text-[#0B4DFF] truncate"
            >
              {invitePath}
            </Link>
            <button
              type="button"
              onClick={copyLink}
              aria-label="Copy invitation link"
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-200/70 hover:text-[#0B1120] shrink-0 transition-colors"
            >
              <Copy className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="space-y-3 pt-1">
          <button
            type="button"
            onClick={inviteMembers}
            className="w-full rounded-full bg-[#0B4DFF] py-3 text-sm font-semibold text-white hover:bg-[#0940D6] transition-colors"
          >
            Invite members
          </button>
          <Link
            href={`/circles/${circle.id}`}
            className="block text-sm font-semibold text-[#0B4DFF] hover:underline"
          >
            Circle details
          </Link>
        </div>
      </div>
    </div>
  );
}