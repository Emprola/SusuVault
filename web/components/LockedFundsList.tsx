"use client";

import { useState } from "react";
import { Info, Lock, ShieldCheck } from "lucide-react";
import { formatNaira } from "@/lib/format";
import type { LockedFundItem } from "@/lib/types";

interface LockedFundsListProps {
  items: LockedFundItem[];
  hideBalances: boolean;
}

export function LockedFundsList({ items, hideBalances }: LockedFundsListProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-white/[0.08] bg-[#111A2E]/90 p-5 text-center space-y-1 ring-1 ring-inset ring-white/[0.04]">
        <p className="text-xs font-semibold text-white">No locked funds yet</p>
        <p className="text-[11px] text-slate-400">
          Security deposits and early payout holdbacks will appear here once
          active.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const isOpen = expandedId === item.id;
        return (
          <div
            key={item.id}
            className="rounded-2xl border border-[#0B4DFF]/10 bg-[#F7F9FF] text-[#0B1120] p-4 shadow-[0_12px_32px_rgba(11,77,255,0.08)] space-y-2.5"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E0F2FE] text-[#0B4DFF]">
                  {item.kind === "deposit" ? (
                    <ShieldCheck className="h-5 w-5" />
                  ) : (
                    <Lock className="h-5 w-5" />
                  )}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm font-bold truncate">{item.title}</p>
                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : item.id)}
                      aria-label={`Learn more about ${item.title}`}
                      className="text-slate-400 hover:text-[#0B4DFF] transition-colors"
                    >
                      <Info className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="text-xs text-slate-400 truncate">
                    {item.circleName}
                  </p>
                </div>
              </div>
              <p className="text-sm font-bold shrink-0">
                {hideBalances ? "••••••" : formatNaira(item.amount)}
              </p>
            </div>

            {isOpen && (
              <div className="rounded-xl bg-[#E0F2FE] px-3 py-2.5 text-xs text-[#0B1120] leading-relaxed">
                {item.explanation}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
