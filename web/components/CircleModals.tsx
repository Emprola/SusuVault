"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertCircle } from "lucide-react";
import { useSusu } from "@/lib/susuvaultStore";
import type { SavingsCircle } from "@/lib/types";

interface CircleModalsProps {
  mode: "create" | "join" | null;
  onClose: () => void;
}

const ALREADY_JOINED_MSG =
  "You're already in this circle — you can't join using your own invite code. Share it with others to invite them.";

function extractInviteCode(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";

  const joinPathMatch = trimmed.match(/\/join\/([A-Za-z0-9-]+)/i);
  if (joinPathMatch?.[1]) {
    return joinPathMatch[1].toUpperCase();
  }

  const sentenceMatch = trimmed.match(/invite\s+code\s+([A-Za-z0-9-]+)/i);
  if (sentenceMatch?.[1]) {
    return sentenceMatch[1].toUpperCase();
  }

  const cleaned = trimmed.replace(/[\/.,:;!?]+$/, "");
  if (cleaned.includes("/")) {
    const parts = cleaned.split("/").filter(Boolean);
    return (parts[parts.length - 1] ?? "")
      .replace(/[^A-Za-z0-9-]/g, "")
      .toUpperCase();
  }

  return cleaned.replace(/[^A-Za-z0-9-]/g, "").toUpperCase();
}

function findUserCircleByCode(
  circles: SavingsCircle[],
  code: string
): SavingsCircle | undefined {
  if (!code) return undefined;
  return circles.find(
    (c) =>
      c.inviteCode.toUpperCase() === code &&
      (c.schedule.length === 0 || c.schedule.some((m) => m.isCurrentUser))
  );
}

export function CircleModals({ mode, onClose }: CircleModalsProps) {
  const router = useRouter();
  const { state } = useSusu();
  const [inviteCode, setInviteCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [blockedCircle, setBlockedCircle] = useState<SavingsCircle | null>(null);

  if (mode !== "join") return null;

  const cleanCurrent = extractInviteCode(inviteCode);
  const matchedCircle =
    blockedCircle ??
    (cleanCurrent.length >= 3
      ? findUserCircleByCode(state.circles, cleanCurrent) ?? null
      : null);

  function resetAndClose() {
    setError(null);
    setBlockedCircle(null);
    setInviteCode("");
    onClose();
  }

  function handleContinue(e: React.FormEvent) {
    e.preventDefault();
    const cleanCode = extractInviteCode(inviteCode);
    if (cleanCode.length < 3) {
      setError("Enter a valid invitation code or join link.");
      return;
    }

    const existing = findUserCircleByCode(state.circles, cleanCode);
    if (existing) {
      setBlockedCircle(existing);
      setError(null);
      return;
    }

    resetAndClose();
    router.push(`/join/${encodeURIComponent(cleanCode)}`);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="invite-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-5 backdrop-blur-xs"
    >
      <div className="w-full max-w-[380px] rounded-3xl bg-white p-6 text-[#0B1120] shadow-2xl sm:p-7">
        <div className="space-y-1.5">
          <h2
            id="invite-modal-title"
            className="text-lg font-bold tracking-tight text-[#0B1120]"
          >
            Have an invitation code?
          </h2>
          <p className="text-xs leading-relaxed text-slate-500">
            Enter the code shared by circle creator to join savings circle.
          </p>
        </div>

        <form onSubmit={handleContinue} className="mt-5 space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="join-invite-code"
              className="block text-xs font-medium text-slate-700"
            >
              Invitation code
            </label>
            <input
              id="join-invite-code"
              type="text"
              value={inviteCode}
              onChange={(e) => {
                const next = e.target.value;
                const autoExtracted = /\/join\/|invite\s+code\s+/i.test(next)
                  ? extractInviteCode(next)
                  : next;
                setInviteCode(autoExtracted);
                setBlockedCircle(null);
                if (error) setError(null);
              }}
              placeholder="Enter circle's invitation code"
              autoFocus
              required
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-[#0B1120] placeholder:text-slate-400 focus:border-[#0B4DFF] focus:bg-white focus:outline-none"
            />
          </div>

          {matchedCircle && (
            <div
              role="alert"
              className="rounded-2xl border border-amber-200 bg-amber-50 p-3.5 space-y-2.5 text-xs text-amber-950"
            >
              <div className="flex items-start gap-2">
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
                  aria-hidden="true"
                />
                <p className="leading-relaxed font-medium">
                  {ALREADY_JOINED_MSG}
                </p>
              </div>
              <Link
                href={`/circles/${matchedCircle.id}`}
                onClick={resetAndClose}
                className="block w-full rounded-full bg-[#0B4DFF] py-2.5 text-center text-xs font-semibold text-white hover:bg-[#0940D6] transition-colors"
              >
                View circle details
              </Link>
            </div>
          )}

          {error && (
            <p role="alert" className="text-xs font-medium text-rose-600">
              {error}
            </p>
          )}

          <div className="space-y-2.5 pt-1">
            {!matchedCircle && (
              <button
                type="submit"
                className="w-full rounded-full bg-[#0B4DFF] py-3 text-sm font-semibold text-white shadow-md shadow-[#0B4DFF]/25 transition-colors hover:bg-[#0940D6]"
              >
                Join circle
              </button>
            )}
            <button
              type="button"
              onClick={resetAndClose}
              className="w-full py-2 text-center text-sm font-semibold text-[#0B4DFF] transition-colors hover:text-[#0940D6]"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
