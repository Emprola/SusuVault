export type CircleStatus = "active" | "upcoming" | "completed";

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  walletAddress: string;
}

export interface CircleMemberSlot {
  slot: number;
  memberName: string;
  status: "paid" | "current" | "scheduled";
  payoutDate: string;
}

export interface SavingsCircle {
  id: string;
  name: string;
  creator: string;
  members: number;
  contribution: number;
  frequency: "weekly" | "monthly";
  status: CircleStatus;
  currentRound: number;
  totalRounds: number;
  payoutPosition: string;
  nextContributionDate: string;
  dueDateFull: string;
  dueSoon?: boolean;
  nextPayoutAmount: number;
  nextPayoutDate: string;
  totalContributed: number;
  payoutReceived?: number;
  inviteCode: string;
  contractAddress: string;
  schedule: CircleMemberSlot[];
}

export interface LockedFundItem {
  id: string;
  title: string;
  circleName: string;
  amount: number;
  kind: "deposit" | "holdback";
  explanation: string;
}

export interface WalletTransaction {
  id: string;
  title: string;
  subtitle: string;
  amount: number;
  direction: "credit" | "debit" | "lock";
  txHash: string;
}

export interface SusuState {
  user: UserProfile;
  walletBalance: number;
  pendingBalance: number;
  totalActiveSavings: number;
  lockedFunds: LockedFundItem[];
  circles: SavingsCircle[];
  transactions: WalletTransaction[];
  notifications: { id: string; title: string; body: string; time: string }[];
}

export interface CreateCircleInput {
  name: string;
  contribution: number;
  members: number;
  totalRounds: number;
  frequency: "weekly" | "monthly";
}

export interface ActionResult {
  ok: boolean;
  message: string;
}
