"use client";

import { useState } from "react";
import { formatOrdinal, getInitials } from "@/lib/format";
import type { CircleMemberSlot } from "@/lib/types";

interface CircleMembersCardProps {
  maxMembers: number;
  memberCount: number;
  schedule: CircleMemberSlot[];
}

export function CircleMembersCard({
  maxMembers,
  memberCount,
  schedule,
}: CircleMembersCardProps) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? schedule : schedule.slice(0, 5);
  const openSlots = Math.max(0, maxMembers - schedule.length);

  return (
    <section className="space-y-2.5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-white">
          Circle members: {maxMembers} people
          {memberCount < maxMembers && (
            <span className="ml-1.5 text-xs font-normal text-slate-400">
              ({memberCount} joined)
            </span>
          )}
        </h2>
        {schedule.length > 5 && (
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="text-xs font-medium text-[#38BDF8] hover:underline"
          >
            {expanded ? "Show less" : "See all"}
          </button>
        )}
      </div>

      <div className="rounded-2xl bg-white text-[#0B1120] divide-y divide-slate-100 shadow-sm">
        {visible.map((member) => {
          const isPaid = member.contributionStatus === "paid";
          const isDueSoon = member.contributionStatus === "due_soon";
          return (
            <div
              key={member.slot}
              className="flex items-center justify-between gap-3 px-4 py-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E0F2FE] text-[11px] font-bold text-[#0B4DFF]">
                  {member.isCurrentUser ? "RO" : getInitials(member.memberName)}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold truncate">
                    {member.memberName}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Payout position: {formatOrdinal(member.slot)}
                  </p>
                </div>
              </div>

              <span
                className={`rounded-md px-2.5 py-0.5 text-[11px] font-semibold shrink-0 ${
                  isPaid
                    ? "bg-emerald-50 text-emerald-600"
                    : isDueSoon
                      ? "bg-rose-50 text-rose-500"
                      : "bg-slate-100 text-slate-600"
                }`}
              >
                {isPaid ? "Paid" : isDueSoon ? "Due soon" : "Pending"}
              </span>
            </div>
          );
        })}

        {openSlots > 0 && (
          <div className="px-4 py-3 text-xs text-slate-500 bg-slate-50/70 rounded-b-2xl">
            Waiting for {openSlots} more{" "}
            {openSlots === 1 ? "member" : "members"} to join before Round 1
            starts.
          </div>
        )}
      </div>
    </section>
  );
}
