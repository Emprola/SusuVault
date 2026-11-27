"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { PayoutArrangement } from "@/lib/types";

const ARRANGEMENTS: {
  id: PayoutArrangement;
  title: string;
  subtitle: string;
  recommended?: boolean;
}[] = [
  {
    id: "negotiation",
    title: "Member negotiation",
    subtitle: "Members agree on their payout positions before circle starts",
    recommended: true,
  },
  {
    id: "fixed",
    title: "Fixed (Join order)",
    subtitle: "Positions follow the exact order members join the circle",
  },
  {
    id: "random",
    title: "Random (Fallback shuffle)",
    subtitle: "Deterministic on-chain shuffle if order is not locked in time",
  },
];

interface PayoutOrderSelectProps {
  value: PayoutArrangement;
  onChange: (value: PayoutArrangement) => void;
}

export function PayoutOrderSelect({ value, onChange }: PayoutOrderSelectProps) {
  const [openMenu, setOpenMenu] = useState(false);
  const selected =
    ARRANGEMENTS.find((a) => a.id === value) ?? ARRANGEMENTS[0];

  return (
    <div className="space-y-1.5">
      <span className="block text-xs font-medium">
        Payout order arrangement
      </span>
      <button
        type="button"
        onClick={() => setOpenMenu((prev) => !prev)}
        className="w-full rounded-xl bg-white p-3.5 text-left flex items-center justify-between gap-2 focus:outline-none focus:ring-2 focus:ring-[#0B4DFF]"
      >
        <div className="space-y-1">
          <p className="text-xs font-bold text-[#0B1120]">{selected.title}</p>
          <p className="text-[11px] text-slate-500 leading-snug">
            {selected.subtitle}
          </p>
          {selected.recommended && (
            <span className="inline-block rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-600">
              Recommended
            </span>
          )}
        </div>
        <ChevronDown
          className={`h-4 w-4 text-slate-500 shrink-0 transition-transform ${
            openMenu ? "rotate-180" : ""
          }`}
        />
      </button>

      {openMenu && (
        <div className="rounded-xl bg-white border border-slate-200 divide-y divide-slate-100 overflow-hidden shadow-md">
          {ARRANGEMENTS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                onChange(opt.id);
                setOpenMenu(false);
              }}
              className={`w-full p-3 text-left text-xs transition-colors ${
                opt.id === value ? "bg-[#E0F2FE]" : "hover:bg-slate-50"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="font-bold text-[#0B1120]">{opt.title}</span>
                {opt.recommended && (
                  <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-600">
                    Recommended
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {opt.subtitle}
              </p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
