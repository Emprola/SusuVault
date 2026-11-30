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

      <div className="rounded-2xl bg-white text-[#0B1120] divide-y divide-slate-100 shadow-sm overflow-hidden">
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
                  {getInitials(member.memberName)}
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
                  isRecruiting
                    ? "bg-emerald-50 text-emerald-700"
                    : isPaid
                      ? "bg-emerald-50 text-emerald-600"
                      : isDueSoon
                        ? "bg-rose-50 text-rose-500"
                        : "bg-slate-100 text-slate-600"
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
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#E0F2FE] px-3.5 py-1.5 text-[11px] font-bold text-[#0B4DFF] hover:bg-[#BAE6FD] transition-colors shrink-0"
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
