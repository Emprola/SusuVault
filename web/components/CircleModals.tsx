"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

interface CircleModalsProps {
  mode: "create" | "join" | null;
  onClose: () => void;
}

function extractInviteCode(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, "");
  if (!trimmed) return "";
  try {
    if (/^https?:\/\//i.test(trimmed)) {
      const parsed = new URL(trimmed);
      const parts = parsed.pathname.split("/").filter(Boolean);
      return (parts[parts.length - 1] ?? "").trim().toUpperCase();
    }
  } catch {
    // Fall through to slash-based parsing for partial URLs
  }
  if (trimmed.includes("/")) {
    const parts = trimmed.split("/").filter(Boolean);
    return (parts[parts.length - 1] ?? "").trim().toUpperCase();
  }
  return trimmed.toUpperCase();
}

export function CircleModals({ mode, onClose }: CircleModalsProps) {
  const router = useRouter();
  const [inviteCode, setInviteCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (mode !== "join") return null;

  function handleContinue(e: React.FormEvent) {
    e.preventDefault();
    const cleanCode = extractInviteCode(inviteCode);
    if (cleanCode.length < 3) {
      setError("Enter a valid invitation code or join link.");
      return;
    }
    setError(null);
    setInviteCode("");
    onClose();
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

        <form onSubmit={handleContinue} className="mt-5 space-y-5">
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
                setInviteCode(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Enter circle's invitation code"
              autoFocus
              required
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-[#0B1120] placeholder:text-slate-400 focus:border-[#0B4DFF] focus:bg-white focus:outline-none"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-rose-600">
              {error}
            </p>
          )}

          <div className="space-y-2.5 pt-1">
            <button
              type="submit"
              className="w-full rounded-full bg-[#0B4DFF] py-3 text-sm font-semibold text-white shadow-md shadow-[#0B4DFF]/25 transition-colors hover:bg-[#0940D6]"
            >
              Join circle
            </button>
            <button
              type="button"
              onClick={() => {
                setError(null);
                setInviteCode("");
                onClose();
              }}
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
