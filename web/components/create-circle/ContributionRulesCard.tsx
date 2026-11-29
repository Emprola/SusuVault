"use client";

import { Calendar, ChevronDown } from "lucide-react";
import { formatNaira } from "@/lib/format";
import type { CircleFrequency } from "@/lib/types";
import type { CreateCircleFormState } from "./form-types";

interface ContributionRulesCardProps {
  form: CreateCircleFormState;
  onChange: (patch: Partial<CreateCircleFormState>) => void;
}

const FREQUENCIES: { id: CircleFrequency; label: string }[] = [
  { id: "weekly", label: "Weekly" },
  { id: "biweekly", label: "Biweekly" },
  { id: "monthly", label: "Monthly" },
  { id: "custom", label: "Custom" },
];

export function ContributionRulesCard({
  form,
  onChange,
}: ContributionRulesCardProps) {
  const numericAmount = Math.max(0, Number(form.contribution.replace(/,/g, "")) || 0);
  const estimatedPool = numericAmount * form.members;

  return (
    <section
      id="section-contribution"
      className="rounded-2xl bg-[#BAE6FD] text-[#0B1120] p-4 space-y-3.5"
    >
      <h2 className="text-[15px] font-bold">Contribution rules</h2>

      <div className="space-y-1">
        <label htmlFor="contribution-amt" className="block text-xs font-medium">
          Contribution amount per member
        </label>
        <div className="flex items-center rounded-xl bg-white px-3 py-2 focus-within:ring-2 focus-within:ring-[#0B4DFF]">
          <div className="inline-flex items-center gap-1 pr-2.5 border-r border-slate-200 text-xs font-semibold text-slate-700">
            <span>NGN</span>
            <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
          </div>
          <span className="pl-2.5 text-sm font-bold text-[#0B1120]">₦</span>
          <input
            id="contribution-amt"
            type="number"
            min={500}
            step={100}
            value={form.contribution}
            onChange={(e) => onChange({ contribution: e.target.value })}
            required
            className="flex-1 bg-transparent pl-1 text-sm font-bold text-[#0B1120] focus:outline-none"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <span className="block text-xs font-medium">Contribution frequency</span>
        <div className="grid grid-cols-2 gap-2">
          {FREQUENCIES.map((item) => {
            const active = form.frequency === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChange({ frequency: item.id })}
                className={`rounded-lg py-2 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-white text-[#0B4DFF] ring-1.5 ring-[#0B4DFF]"
                    : "bg-white/95 text-[#0B1120] hover:bg-white"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {form.frequency === "custom" && (
          <div className="pt-1 space-y-1">
            <label htmlFor="custom-seconds" className="block text-[11px] font-medium">
              Custom round duration (seconds, min 60)
            </label>
            <input
              id="custom-seconds"
              type="number"
              min={60}
              value={form.customDurationSeconds}
              onChange={(e) => onChange({ customDurationSeconds: e.target.value })}
              className="w-full rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1120] focus:outline-none focus:ring-2 focus:ring-[#0B4DFF]"
            />
          </div>
        )}
      </div>

      <div className="space-y-1">
        <label htmlFor="join-deadline" className="block text-xs font-medium">
          Joining deadline
        </label>
        <div className="relative flex items-center rounded-xl bg-white px-3.5 py-2.5">
          <input
            id="join-deadline"
            type="date"
            value={form.joinDeadline}
            onChange={(e) => onChange({ joinDeadline: e.target.value })}
            required
            className="w-full bg-transparent text-xs font-semibold text-[#0B1120] focus:outline-none"
          />
          <Calendar className="pointer-events-none h-4 w-4 text-slate-500 ml-2 shrink-0" />
        </div>
      </div>

      <div className="space-y-1">
        <label htmlFor="first-contribution" className="block text-xs font-medium">
          First contribution date
        </label>
        <div className="relative flex items-center rounded-xl bg-white px-3.5 py-2.5">
          <input
            id="first-contribution"
            type="date"
            value={form.firstContributionDate}
            onChange={(e) => onChange({ firstContributionDate: e.target.value })}
            required
            className="w-full bg-transparent text-xs font-semibold text-[#0B1120] focus:outline-none"
          />
          <Calendar className="pointer-events-none h-4 w-4 text-slate-500 ml-2 shrink-0" />
        </div>
      </div>

      <div className="pt-1 border-t border-[#0B1120]/10">
        <p className="text-xs font-medium text-[#0B1120]/80">
          Circle&apos;s estimated pool
        </p>
        <p className="text-xl font-extrabold mt-0.5">
          {formatNaira(estimatedPool, false)}
        </p>
        <p className="text-[11px] text-[#0B1120]/75">
          {form.members} members × {formatNaira(numericAmount, false)} per round
        </p>
      </div>
    </section>
  );
}
