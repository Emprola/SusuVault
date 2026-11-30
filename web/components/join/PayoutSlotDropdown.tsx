"use client";

import { useState } from "react";
import { Check, ChevronDown, Info } from "lucide-react";
import { formatOrdinal } from "@/lib/format";

interface PayoutSlotDropdownProps {
  maxMembers: number;
  takenSlots: number[];
  selectedSlot: number;
  onSelect: (slot: number) => void;
}

export function PayoutSlotDropdown({
  maxMembers,
  takenSlots,
  selectedSlot,
  onSelect,
}: PayoutSlotDropdownProps) {
  const [open, setOpen] = useState(false);
  const takenSet = new Set(takenSlots);
  const slots = Array.from({ length: maxMembers }, (_, idx) => idx + 1);

  return (
    <section className="space-y-2.5">
      <h2 className="text-sm font-semibold text-white">Payout order</h2>
      <div className="rounded-2xl bg-white p-4 text-[#0B1120] shadow-sm space-y-3">
        <p className="text-xs font-medium text-slate-600">
          Select preferred payout position
        </p>

        <div className="relative">
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            aria-haspopup="listbox"
            className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-left text-sm font-semibold text-[#0B1120] transition-colors hover:border-slate-300"
          >
            <span>{formatOrdinal(selectedSlot)} position</span>
            <ChevronDown
              className={`h-4 w-4 text-slate-500 transition-transform ${
                open ? "rotate-180" : ""
              }`}
              aria-hidden="true"
            />
          </button>

          {open && (
            <ul
              role="listbox"
              aria-label="Preferred payout position"
              className="mt-2 max-h-64 overflow-y-auto rounded-2xl border border-slate-200 bg-white py-1 shadow-lg divide-y divide-slate-100"
            >
              {slots.map((slot) => {
                const isTaken = takenSet.has(slot);
                const isSelected = slot === selectedSlot;
                const isRestricted = !isTaken && slot === 1 && takenSlots.length > 0;
                const disabled = isTaken || isRestricted;

                return (
                  <li key={slot} role="option" aria-selected={isSelected}>
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => {
                        onSelect(slot);
                        setOpen(false);
                      }}
                      className={`flex w-full items-center justify-between px-4 py-2.5 text-xs transition-colors ${
                        disabled
                          ? "cursor-not-allowed bg-slate-50/50"
                          : isSelected
                            ? "bg-blue-50/60"
                            : "hover:bg-slate-50"
                      }`}
                    >
                      <span className="font-semibold text-[#0B1120]">
                        {formatOrdinal(slot)} position
                      </span>
                      {isTaken ? (
                        <span className="font-semibold text-emerald-600">
                          Chosen
                        </span>
                      ) : isRestricted ? (
                        <span className="font-semibold text-rose-500">
                          Not available
                        </span>
                      ) : isSelected ? (
                        <Check
                          className="h-4 w-4 text-emerald-600"
                          strokeWidth={2.75}
                          aria-label="Selected"
                        />
                      ) : (
                        <span className="font-semibold text-slate-700">
                          Available
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <p className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-500">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span>
            Members choose payout rounds on a first-come, first-served basis.
            Final payout slot assignment is confirmed on-chain when you join.
          </span>
        </p>
      </div>
    </section>
  );
}
