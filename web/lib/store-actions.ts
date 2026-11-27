import {
  formatDisplayDate,
  generateInviteCode,
  generateMockTxHash,
} from "./format";
import { INITIAL_STATE } from "./seed-data";
import type { CreateCircleInput, SavingsCircle, SusuState } from "./types";

const STORAGE_KEY = "susuvault_mvp_state_v2";

let cachedState: SusuState = INITIAL_STATE;
let loadedFromStorage = false;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((fn) => fn());
}

export function subscribeStore(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getServerSnapshot(): SusuState {
  return INITIAL_STATE;
}

export function getClientSnapshot(): SusuState {
  if (!loadedFromStorage && typeof window !== "undefined") {
    loadedFromStorage = true;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SusuState;
        if (parsed?.user && Array.isArray(parsed.circles)) {
          cachedState = parsed;
        }
      }
    } catch {
      // Keep default state on invalid storage
    }
  }
  return cachedState;
}

export function commitState(next: SusuState) {
  cachedState = next;
  loadedFromStorage = true;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }
  notify();
}

export function resetStoredState() {
  cachedState = INITIAL_STATE;
  loadedFromStorage = true;
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(STORAGE_KEY);
  }
  notify();
}

export function applyContribution(
  prev: SusuState,
  circleId: string
): { nextState: SusuState; txHash: string } | { error: string } {
  const circle = prev.circles.find((c) => c.id === circleId);
  if (!circle) return { error: "Circle not found." };
  if (circle.status === "completed") {
    return { error: "This circle is already completed." };
  }
  if (prev.walletBalance < circle.contribution) {
    return {
      error: "Insufficient wallet balance. Add money in Wallet first.",
    };
  }

  const nextRound = Math.min(circle.currentRound + 1, circle.totalRounds);
  const completed = nextRound >= circle.totalRounds;
  const txHash = generateMockTxHash();

  const nextState: SusuState = {
    ...prev,
    walletBalance: prev.walletBalance - circle.contribution,
    totalActiveSavings: prev.totalActiveSavings + circle.contribution,
    circles: prev.circles.map((c) =>
      c.id !== circleId
        ? c
        : {
            ...c,
            currentRound: nextRound,
            status: completed ? "completed" : "active",
            dueSoon: false,
            totalContributed: c.totalContributed + c.contribution,
            nextContributionDate: completed ? "Completed" : "26 Dec",
            dueDateFull: completed ? "Completed" : "26 December, 2026",
            payoutReceived: completed ? c.nextPayoutAmount : c.payoutReceived,
            schedule: c.schedule.map((slot) =>
              slot.isCurrentUser
                ? { ...slot, contributionStatus: "paid" }
                : slot
            ),
          }
    ),
    transactions: [
      {
        id: `tx-${Date.now()}`,
        title: `${circle.name} contribution`,
        subtitle: "Just now · Stellar Testnet",
        amount: circle.contribution,
        direction: "debit",
        txHash,
        circleId,
      },
      ...prev.transactions,
    ],
  };

  return { nextState, txHash };
}

export function buildNewCircle(input: CreateCircleInput): SavingsCircle {
  const cleanName = input.name.trim();
  const slug = `${cleanName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString().slice(-4)}`;
  const inviteCode = generateInviteCode(cleanName);
  const maxMembers = Math.min(10, Math.max(3, Math.round(input.members)));
  const createdDate = new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
  const firstDue = formatDisplayDate(input.firstContributionDate);

  return {
    id: slug,
    name: cleanName,
    description: input.description?.trim() || undefined,
    creator: "you",
    createdDate,
    visibility: "Invite only",
    members: maxMembers,
    maxMembers,
    memberCount: 1,
    contribution: input.contribution,
    frequency: input.frequency,
    roundDurationSeconds: Math.max(60, input.roundDurationSeconds),
    joinDeadline: input.joinDeadline,
    firstContributionDate: input.firstContributionDate,
    status: "upcoming",
    currentRound: 0,
    totalRounds: maxMembers,
    payoutPosition: `1st of ${maxMembers}`,
    expectedRound: 1,
    payoutOrder: input.payoutOrder,
    orderLocked: false,
    securityDepositEnabled: input.securityDepositEnabled,
    securityDepositAmount: input.securityDepositEnabled
      ? input.securityDepositAmount
      : 0,
    holdbackEnabled: input.holdbackEnabled,
    holdbackPercent: input.holdbackEnabled ? input.holdbackPercent : 0,
    latePolicy: input.latePolicy,
    nextContributionDate: firstDue.slice(0, 6),
    dueDateFull: firstDue,
    dueSoon: false,
    nextPayoutAmount: input.contribution * maxMembers,
    nextPayoutDate: firstDue,
    totalContributed: 0,
    inviteCode,
    contractAddress: `C${generateMockTxHash().toUpperCase()}`,
    schedule: [
      {
        slot: 1,
        memberName: "You",
        isCurrentUser: true,
        status: "scheduled",
        contributionStatus: "pending",
        payoutDate: `Round 1 (${firstDue})`,
        reliabilityScore: 100,
      },
    ],
  };
}

export function buildJoinedCircle(code: string): SavingsCircle {
  return {
    id: `joined-${code.toLowerCase()}-${Date.now().toString().slice(-3)}`,
    name: code.startsWith("LAG")
      ? "Lagos Builders Circle"
      : `Community Circle (${code})`,
    description: "Joined via invite link on Stellar Testnet.",
    creator: "Tunde",
    createdDate: "27 November 2026",
    visibility: "Invite only",
    members: 6,
    maxMembers: 6,
    memberCount: 4,
    contribution: 15000,
    frequency: "monthly",
    roundDurationSeconds: 2592000,
    joinDeadline: "2026-12-10",
    firstContributionDate: "2026-12-15",
    status: "upcoming",
    currentRound: 0,
    totalRounds: 6,
    payoutPosition: "4th of 6",
    expectedRound: 4,
    payoutOrder: "negotiation",
    orderLocked: false,
    securityDepositEnabled: false,
    securityDepositAmount: 0,
    holdbackEnabled: false,
    holdbackPercent: 0,
    latePolicy: "Grace period: 1 week",
    nextContributionDate: "15 Dec",
    dueDateFull: "15 December, 2026",
    dueSoon: false,
    nextPayoutAmount: 90000,
    nextPayoutDate: "15 March, 2027",
    totalContributed: 0,
    inviteCode: code,
    contractAddress: `C${generateMockTxHash().toUpperCase()}`,
    schedule: [
      { slot: 1, memberName: "Tunde Adewale", status: "scheduled", contributionStatus: "pending", payoutDate: "15 Dec, 2026", reliabilityScore: 100 },
      { slot: 2, memberName: "Zainab Musa", status: "scheduled", contributionStatus: "pending", payoutDate: "15 Jan, 2027", reliabilityScore: 100 },
      { slot: 3, memberName: "Kola Balogun", status: "scheduled", contributionStatus: "pending", payoutDate: "15 Feb, 2027", reliabilityScore: 100 },
      { slot: 4, memberName: "You", isCurrentUser: true, status: "scheduled", contributionStatus: "pending", payoutDate: "15 Mar, 2027", reliabilityScore: 100 },
    ],
  };
}
