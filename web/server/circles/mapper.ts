import { getServerConfig } from "@/server/env";
import type { CircleFrequency, CircleStatus, SavingsCircle } from "@/lib/types";

interface DbCircleWithRelations {
  id: string;
  onChainId: bigint | null;
  inviteCode: string;
  name: string;
  description: string | null;
  contributionNgn: number;
  tokenAmountStroops: bigint;
  frequencyDays: number;
  maxMembers: number;
  status: "FORMING" | "ACTIVE" | "COMPLETED" | "CANCELLED";
  creatorId: string;
  txHash: string | null;
  createdAt: Date;
  creator: { id: string; fullName: string };
  members: Array<{
    id: string;
    userId: string;
    payoutSlot: number | null;
    status: "ACTIVE" | "DEFAULTED" | "COMPLETED";
    joinedAt: Date;
    user: { id: string; fullName: string };
  }>;
}

function mapStatus(status: DbCircleWithRelations["status"]): CircleStatus {
  if (status === "ACTIVE") return "active";
  if (status === "COMPLETED") return "completed";
  return "upcoming";
}

function mapFrequency(days: number): CircleFrequency {
  if (days <= 7) return "weekly";
  if (days <= 14) return "biweekly";
  return "monthly";
}

export function serializeCircleForFrontend(
  circle: DbCircleWithRelations,
  currentUserId: string
): SavingsCircle {
  const { susuvaultContractId } = getServerConfig();
  const sortedMembers = [...circle.members].sort(
    (a, b) => (a.payoutSlot ?? 99) - (b.payoutSlot ?? 99)
  );

  const currentMember = sortedMembers.find((m) => m.userId === currentUserId);
  const slotNumber = currentMember?.payoutSlot ?? 1;
  const potAmount = circle.contributionNgn * circle.maxMembers;

  const createdDate = circle.createdAt.toLocaleDateString("en-NG", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const nextDateObj = new Date(
    circle.createdAt.getTime() + circle.frequencyDays * 24 * 60 * 60 * 1000
  );
  const nextDateStr = nextDateObj.toLocaleDateString("en-NG", {
    month: "short",
    day: "numeric",
  });

  return {
    id: circle.id,
    name: circle.name,
    description: circle.description ?? undefined,
    creator: circle.creator.fullName,
    createdDate,
    visibility: "Invite only",
    members: circle.maxMembers,
    maxMembers: circle.maxMembers,
    memberCount: sortedMembers.length,
    contribution: circle.contributionNgn,
    frequency: mapFrequency(circle.frequencyDays),
    roundDurationSeconds: Math.max(60, circle.frequencyDays * 86400),
    joinDeadline: nextDateStr,
    firstContributionDate: nextDateStr,
    status: mapStatus(circle.status),
    currentRound: circle.status === "ACTIVE" ? 1 : 0,
    totalRounds: circle.maxMembers,
    payoutPosition: `#${slotNumber} of ${circle.maxMembers}`,
    expectedRound: slotNumber,
    payoutOrder: "fixed",
    orderLocked: circle.status === "ACTIVE",
    securityDepositEnabled: false,
    securityDepositAmount: 0,
    holdbackEnabled: false,
    holdbackPercent: 0,
    latePolicy: "Grace period: 24 hours",
    nextContributionDate: nextDateStr,
    dueDateFull: nextDateObj.toDateString(),
    nextPayoutAmount: potAmount,
    nextPayoutDate: nextDateStr,
    totalContributed: 0,
    inviteCode: circle.inviteCode,
    contractAddress: susuvaultContractId || circle.txHash || "Pending",
    schedule: sortedMembers.map((m, idx) => {
      const slot = m.payoutSlot ?? idx + 1;
      const slotDate = new Date(
        circle.createdAt.getTime() +
          slot * circle.frequencyDays * 24 * 60 * 60 * 1000
      ).toLocaleDateString("en-NG", { month: "short", day: "numeric" });

      return {
        slot,
        memberName:
          m.userId === currentUserId ? `${m.user.fullName} (You)` : m.user.fullName,
        isCurrentUser: m.userId === currentUserId,
        status: slot === 1 && circle.status === "ACTIVE" ? "current" : "scheduled",
        contributionStatus: "pending",
        payoutDate: slotDate,
        reliabilityScore: 100,
      };
    }),
  };
}