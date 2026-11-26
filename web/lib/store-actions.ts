import { generateMockTxHash } from "./format";
import { INITIAL_STATE } from "./seed-data";
import type { CreateCircleInput, SavingsCircle, SusuState } from "./types";

const STORAGE_KEY = "susuvault_mvp_state_v1";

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
      },
      ...prev.transactions,
    ],
  };

  return { nextState, txHash };
}

export function buildNewCircle(
  input: CreateCircleInput,
  userName: string
): SavingsCircle {
  const cleanName = input.name.trim();
  const slug = `${cleanName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString().slice(-4)}`;
  const prefix =
    cleanName
      .slice(0, 3)
      .toUpperCase()
      .replace(/[^A-Z]/g, "") || "SV";
  const code = `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;

  return {
    id: slug,
    name: cleanName,
    creator: "you",
    members: input.members,
    contribution: input.contribution,
    frequency: input.frequency,
    status: "active",
    currentRound: 1,
    totalRounds: input.totalRounds,
    payoutPosition: `1st of ${input.members}`,
    nextContributionDate: "15 Dec",
    dueDateFull: "15 December, 2026",
    dueSoon: false,
    nextPayoutAmount: input.contribution * input.members,
    nextPayoutDate: "15 January, 2027",
    totalContributed: 0,
    inviteCode: code,
    contractAddress: `C${generateMockTxHash().toUpperCase()}`,
    schedule: Array.from({ length: input.members }, (_, idx) => ({
      slot: idx + 1,
      memberName: idx === 0 ? `${userName} (You)` : `Member ${idx + 1}`,
      status: idx === 0 ? "current" : "scheduled",
      payoutDate: `Round ${idx + 1}`,
    })),
  };
}

export function buildJoinedCircle(
  code: string,
  userName: string
): SavingsCircle {
  return {
    id: `joined-${code.toLowerCase()}-${Date.now().toString().slice(-3)}`,
    name: code.startsWith("LAG")
      ? "Lagos Builders Circle"
      : `Community Circle (${code})`,
    creator: "Tunde",
    members: 6,
    contribution: 15000,
    frequency: "monthly",
    status: "upcoming",
    currentRound: 0,
    totalRounds: 6,
    payoutPosition: "6th of 6",
    nextContributionDate: "05 Dec",
    dueDateFull: "05 December, 2026",
    dueSoon: false,
    nextPayoutAmount: 90000,
    nextPayoutDate: "05 May, 2027",
    totalContributed: 0,
    inviteCode: code,
    contractAddress: `C${generateMockTxHash().toUpperCase()}`,
    schedule: [
      { slot: 1, memberName: "Tunde A.", status: "scheduled", payoutDate: "05 Jan, 2027" },
      { slot: 2, memberName: "Zainab M.", status: "scheduled", payoutDate: "05 Feb, 2027" },
      { slot: 6, memberName: `${userName} (You)`, status: "scheduled", payoutDate: "05 May, 2027" },
    ],
  };
}
