import { getServerConfig } from "@/server/env";
import type {
  OnChainCircleInfo,
  OnChainMemberInfo,
} from "@/server/stellar/susuvault";
import type { CircleFrequency, CircleStatus, SavingsCircle } from "@/lib/types";

export interface DbCircleWithRelations {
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
    user: {
      id: string;
      fullName: string;
      wallet?: { publicKey: string } | null;
    };
  }>;
}

export interface OnChainEnrichment {
  onChainCircle?: OnChainCircleInfo | null;
  memberStates?: Record<string, OnChainMemberInfo | null>;
  totalContributedNgn?: number;
  payoutReceivedNgn?: number;
}

function mapStatus(
  dbStatus: DbCircleWithRelations["status"],
  onChainCircle?: OnChainCircleInfo | null
): CircleStatus {
  const rawTag =
    typeof onChainCircle?.status === "string"
      ? onChainCircle.status
      : onChainCircle?.status?.tag;

  if (rawTag === "Completed" || dbStatus === "COMPLETED") return "completed";
  if (rawTag === "Active" || dbStatus === "ACTIVE") return "active";
  return "upcoming";
}

function mapFrequency(days: number): CircleFrequency {
  if (days <= 7) return "weekly";
  if (days <= 14) return "biweekly";
  return "monthly";
}

export function serializeCircleForFrontend(
  circle: DbCircleWithRelations,
  currentUserId: string,
  enrichment?: OnChainEnrichment
): SavingsCircle {
  const { susuvaultContractId } = getServerConfig();
  const sortedMembers = [...circle.members].sort(
    (a, b) => (a.payoutSlot ?? 99) - (b.payoutSlot ?? 99)
  );

  const currentMember = sortedMembers.find((m) => m.userId === currentUserId);
  const slotNumber = currentMember?.payoutSlot ?? 1;
  const potAmount = circle.contributionNgn * circle.maxMembers;
  const status = mapStatus(circle.status, enrichment?.onChainCircle);

  const currentRound =
    status === "completed"
      ? circle.maxMembers
      : enrichment?.onChainCircle?.current_round ??
        (status === "active" ? 1 : 0);

  const createdDate = circle.createdAt.toLocaleDateString("en-NG", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const roundDeadlineUnix = Number(
    enrichment?.onChainCircle?.round_deadline ?? 0
  );
  const nextDateObj =
    roundDeadlineUnix > 0
      ? new Date(roundDeadlineUnix * 1000)
      : new Date(
          circle.createdAt.getTime() +
            circle.frequencyDays * 24 * 60 * 60 * 1000
        );
  const nextDateStr =
    status === "completed"
      ? "Completed"
      : nextDateObj.toLocaleDateString("en-NG", {
          month: "short",
          day: "numeric",
        });

  const currentUserOnChain = enrichment?.memberStates?.[currentUserId];
  const currentUserPaidThisRound = Boolean(
    currentUserOnChain?.contributed_current_round
  );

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
    status,
    currentRound,
    totalRounds: circle.maxMembers,
    payoutPosition: `#${slotNumber} of ${circle.maxMembers}`,
    expectedRound: slotNumber,
    payoutOrder: "fixed",
    orderLocked:
      enrichment?.onChainCircle?.order_locked ?? status !== "upcoming",
    securityDepositEnabled: false,
    securityDepositAmount: 0,
    holdbackEnabled: false,
    holdbackPercent: 0,
    latePolicy: "Grace period: 24 hours",
    nextContributionDate: nextDateStr,
    dueDateFull:
      status === "completed" ? "Completed" : nextDateObj.toDateString(),
    dueSoon: status === "active" && !currentUserPaidThisRound,
    nextPayoutAmount: potAmount,
    nextPayoutDate:
      status === "completed"
        ? "Completed"
        : new Date(
            circle.createdAt.getTime() +
              slotNumber * circle.frequencyDays * 24 * 60 * 60 * 1000
          ).toLocaleDateString("en-NG", { month: "short", day: "numeric" }),
    totalContributed: enrichment?.totalContributedNgn ?? 0,
    payoutReceived: enrichment?.payoutReceivedNgn,
    inviteCode: circle.inviteCode,
    contractAddress: susuvaultContractId || circle.txHash || "Pending",
    schedule: sortedMembers.map((m, idx) => {
      const slot = m.payoutSlot ?? idx + 1;
      const onChainMember = enrichment?.memberStates?.[m.userId];
      const slotDate = new Date(
        circle.createdAt.getTime() +
          slot * circle.frequencyDays * 24 * 60 * 60 * 1000
      ).toLocaleDateString("en-NG", { month: "short", day: "numeric" });

      const slotStatus =
        status === "completed" || slot < currentRound
          ? "paid"
          : slot === currentRound && status === "active"
          ? "current"
          : "scheduled";

      const contributionStatus =
        status === "completed"
          ? "paid"
          : onChainMember?.contributed_current_round
          ? "paid"
          : status === "active"
          ? "due_soon"
          : "pending";

      return {
        slot,
        memberName:
          m.userId === currentUserId
            ? `${m.user.fullName} (You)`
            : m.user.fullName,
        isCurrentUser: m.userId === currentUserId,
        status: slotStatus,
        contributionStatus,
        payoutDate: slotDate,
        reliabilityScore: onChainMember?.reliability_score ?? 100,
      };
    }),
  };
}