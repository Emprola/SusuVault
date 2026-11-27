"use client";

import { Lock, Minus, Plus } from "lucide-react";
import type { CreateCircleFormState } from "./form-types";

interface BasicInfoCardProps {
  form: CreateCircleFormState;
  onChange: (patch: Partial<CreateCircleFormState>) => void;
}

export function BasicInfoCard({ form, onChange }: BasicInfoCardProps) {
  function adjustMembers(delta: number) {
    const next = Math.min(10, Math.max(3, form.members + delta));
    onChange({ members: next });
  }

  return (
    <section
      id="section-basic"
      className="rounded-2xl bg-[#BAE6FD] text-[#0B1120] p-4 space-y-3.5"
    >
      <h2 className="text-[15px] font-bold">Basic information</h2>

      <div className="space-y-1">
        <label htmlFor="circle-name" className="block text-xs font-medium">
          Circle name
        </label>
        <input
          id="circle-name"
          type="text"
          value={form.name}
          onChange={(e) => onChange({ name: e.target.value })}
          placeholder="e.g. Work Savings Circle"
          required
          className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm text-[#0B1120] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B4DFF]"
        />
      </div>

      <div className="space-y-1">
        <label htmlFor="circle-desc" className="block text-xs font-medium">
          Description (Optional)
        </label>
        <textarea
          id="circle-desc"
          rows={3}
          value={form.description}
          onChange={(e) => onChange({ description: e.target.value })}
          placeholder="What is this savings circle for?"
          className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm text-[#0B1120] placeholder:text-slate-400 resize-none focus:outline-none focus:ring-2 focus:ring-[#0B4DFF]"
        />
      </div>

      <div className="space-y-1">
        <span className="block text-xs font-medium">Number of members</span>
        <div className="flex items-center justify-between rounded-xl bg-white px-3.5 py-2">
          <span className="text-sm font-bold">{form.members}</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => adjustMembers(-1)}
              disabled={form.members <= 3}
              aria-label="Decrease members"
              className="flex h-7 w-7 items-center justify-center rounded-lg text-[#0B1120] hover:bg-slate-100 disabled:opacity-35 transition-colors"
            >
              <Minus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => adjustMembers(1)}
              disabled={form.members >= 10}
              aria-label="Increase members"
              className="flex h-7 w-7 items-center justify-center rounded-lg text-[#0B1120] hover:bg-slate-100 disabled:opacity-35 transition-colors"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>
        <p className="text-[11px] text-[#0B1120]/75">
          Including you as the circle creator. (3–10 members)
        </p>
      </div>

      <div className="space-y-1">
        <span className="block text-xs font-medium">Who can join?</span>
        <div className="flex items-center gap-2 rounded-xl bg-white px-3.5 py-2.5 text-sm font-semibold">
          <Lock className="h-4 w-4 text-[#0B4DFF]" />
          <span>Invite only</span>
        </div>
        <p className="text-[11px] text-[#0B1120]/75">
          Only people with your invitation can join this circle.
        </p>
      </div>
    </section>
  );
}
