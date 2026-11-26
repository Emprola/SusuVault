"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { useSusu } from "@/lib/mock-store";

interface CircleModalsProps {
  mode: "create" | "join" | null;
  onClose: () => void;
}

export function CircleModals({ mode, onClose }: CircleModalsProps) {
  const { createCircle, joinCircle } = useSusu();
  const [name, setName] = useState("");
  const [contribution, setContribution] = useState("20000");
  const [members, setMembers] = useState("5");
  const [rounds, setRounds] = useState("5");
  const [frequency, setFrequency] = useState<"monthly" | "weekly">("monthly");
  const [inviteCode, setInviteCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (!mode) return null;

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = createCircle({
      name,
      contribution: Number(contribution),
      members: Math.max(2, Number(members) || 5),
      totalRounds: Math.max(2, Number(rounds) || 5),
      frequency,
    });
    if (!res.ok) {
      setError(res.message);
      return;
    }
    setName("");
    onClose();
  }

  function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = joinCircle(inviteCode);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    setInviteCode("");
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-md rounded-3xl bg-white text-[#0B1120] p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold">
              {mode === "create" ? "Create a savings circle" : "Join a circle"}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {mode === "create"
                ? "Rules are enforced automatically by Soroban smart contracts."
                : "Enter an invitation code shared by a circle creator."}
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

        {mode === "create" ? (
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">
                Circle name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. December Detty Savings"
                required
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0B4DFF]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Contribution (₦)
                </label>
                <input
                  type="number"
                  min={1000}
                  step={500}
                  value={contribution}
                  onChange={(e) => setContribution(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0B4DFF]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Frequency
                </label>
                <select
                  value={frequency}
                  onChange={(e) =>
                    setFrequency(e.target.value as "monthly" | "weekly")
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-white focus:outline-none focus:border-[#0B4DFF]"
                >
                  <option value="monthly">Monthly</option>
                  <option value="weekly">Weekly</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Members
                </label>
                <input
                  type="number"
                  min={2}
                  max={20}
                  value={members}
                  onChange={(e) => setMembers(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0B4DFF]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Total rounds
                </label>
                <input
                  type="number"
                  min={2}
                  max={24}
                  value={rounds}
                  onChange={(e) => setRounds(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0B4DFF]"
                />
              </div>
            </div>

            {error && <p className="text-xs font-medium text-red-600">{error}</p>}

            <button
              type="submit"
              className="w-full rounded-full bg-[#0B4DFF] py-3 text-sm font-semibold text-white hover:bg-[#0940D6] transition-colors"
            >
              Create circle
            </button>
          </form>
        ) : (
          <form onSubmit={handleJoin} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Invite code
              </label>
              <input
                type="text"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                placeholder="Enter code (e.g. LAG-2026)"
                required
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm uppercase focus:outline-none focus:border-[#0B4DFF]"
              />
              <button
                type="button"
                onClick={() => setInviteCode("LAG-2026")}
                className="text-xs font-medium text-[#0B4DFF] hover:underline"
              >
                Use sample code: LAG-2026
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
        )}
      </div>
    </div>
  );
}
