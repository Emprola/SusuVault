"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { X } from "lucide-react";
import { useSusu } from "@/lib/susuvaultStore";

interface CircleModalsProps {
  mode: "create" | "join" | null;
  onClose: () => void;
}

export function CircleModals({ mode, onClose }: CircleModalsProps) {
  const router = useRouter();
  const { joinCircle } = useSusu();
  const [inviteCode, setInviteCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (mode !== "join") return null;

  function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = joinCircle(inviteCode);
    if (!res.ok) {
      if (res.circle) {
        onClose();
        router.push(`/circles/${res.circle.id}`);
        return;
      }
      setError(res.message);
      return;
    }
    setInviteCode("");
    onClose();
    if (res.circle) router.push(`/circles/${res.circle.id}`);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-md rounded-3xl bg-white text-[#0B1120] p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold">Join a circle</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Enter an invitation code shared by a circle creator.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#0B1120]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleJoin} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="join-invite-code"
              className="text-xs font-semibold text-slate-700"
            >
              Invite code
            </label>
            <input
              id="join-invite-code"
              type="text"
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value)}
              placeholder="Enter code (e.g. LAG2026)"
              required
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm uppercase focus:outline-none focus:border-[#0B4DFF]"
            />
            <button
              type="button"
              onClick={() => setInviteCode("LAG2026")}
              className="text-xs font-medium text-[#0B4DFF] hover:underline"
            >
              Use sample code: LAG2026
            </button>
          </div>

          {error && <p className="text-xs font-medium text-red-600">{error}</p>}

          <button
            type="submit"
            className="w-full rounded-full bg-[#0B4DFF] py-3 text-sm font-semibold text-white hover:bg-[#0940D6] transition-colors"
          >
            Join circle
          </button>
        </form>
      </div>
    </div>
  );
}
