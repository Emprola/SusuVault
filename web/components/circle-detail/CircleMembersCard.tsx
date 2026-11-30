"use client";

import { useState } from "react";
import { Copy, Share2 } from "lucide-react";
import { formatOrdinal, getInitials } from "@/lib/format";
import type { CircleMemberSlot } from "@/lib/types";

interface CircleMembersCardProps {
  maxMembers: number;
  memberCount: number;
  creator: string;
  inviteCode: string;
  isRecruiting: boolean;
  schedule: CircleMemberSlot[];
  onCopyInvite: () => void;
}

export function CircleMembersCard({
  maxMembers,
  memberCount,
  creator,
  inviteCode,
  isRecruiting,
  schedule,
  onCopyInvite,
}: CircleMembersCardProps) {
  const [expanded, setExpanded] = useState(false);

  const membersList: CircleMemberSlot[] =
    schedule.length > 0
      ? schedule
      : [
          {
            slot: 1,
            memberName: creator,
            isCurrentUser: true,
            status: "scheduled",
            contributionStatus: "pending",
            payoutDate: "Starts when full",
          },
        ];

  const visible = expanded ? membersList : membersList.slice(0, 5);
  const openSlots = Math.max(0, maxMembers - membersList.length);

  return (
    <section className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-white">
          Circle members: {maxMembers} people
          {memberCount < maxMembers && (
            <span className="ml-1.5 text-xs font-normal text-slate-400">
              ({memberCount} joined)
            </span>
          )}
        </h2>
        {membersList.length > 5 && (
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="text-xs font-medium text-[#38BDF8] hover:underline"
          >
            {expanded ? "Show less" : "See all"}
          </button>
        )}
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white text-[#0B1120] divide-y divide-slate-100 shadow-[0_8px_30px_rgba(0,0,0,0.22)] overflow-hidden">
        {visible.map((member) => {
          const isPaid = member.contributionStatus === "paid";
          const isDueSoon = member.contributionStatus === "due_soon";
          return (
            <div
              key={member.slot}
              className="flex items-center justify-between gap-3 px-4 py-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-blue-100 bg-blue-50 text-[11px] font-bold text-[#0B4DFF]">
                  {getInitials(member.memberName)}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold truncate">
                    {member.memberName}
                  </p>
                  <p className="text-[11px] text-slate-500 tabular-nums">
                    Payout position: {formatOrdinal(member.slot)}
                  </p>
                </div>
              </div>

              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold shrink-0 ${
                  isRecruiting
                    ? "border-sky-200/80 bg-sky-50 text-sky-700"
                    : isPaid
                      ? "border-emerald-200/80 bg-emerald-50 text-emerald-700"
                      : isDueSoon
                        ? "border-rose-200/80 bg-rose-50 text-rose-600"
                        : "border-slate-200 bg-slate-50 text-slate-600"
                }`}
              >
                {isRecruiting
                  ? "Joined"
                  : isPaid
                    ? "Paid"
                    : isDueSoon
                      ? "Due soon"
                      : "Pending"}
              </span>
            </div>
          );
        })}

        {openSlots > 0 && (
          <div className="bg-slate-50/90 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
            <div className="flex items-start gap-2 text-xs text-slate-600">
              <Share2 className="h-3.5 w-3.5 shrink-0 text-[#0B4DFF] mt-0.5" />
              <span>
                Waiting for {openSlots} more{" "}
                {openSlots === 1 ? "member" : "members"} to join before Round 1
                starts.
              </span>
            </div>
            <button
              type="button"
              onClick={onCopyInvite}
              className="fintech-press inline-flex items-center justify-center gap-1.5 rounded-full border border-blue-200/80 bg-blue-50 px-3.5 py-1.5 font-mono text-[11px] font-semibold text-[#0B4DFF] hover:bg-blue-100/80 shrink-0"
            >
              <Copy className="h-3 w-3" />
              Copy invite ({inviteCode})
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
