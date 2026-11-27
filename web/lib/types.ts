export type CircleStatus = "active" | "upcoming" | "completed";

export type CircleFrequency = "weekly" | "biweekly" | "monthly" | "custom";

export type PayoutArrangement = "negotiation" | "fixed" | "random";

export type MemberContributionStatus = "paid" | "due_soon" | "pending";

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  walletAddress: string;
}

export interface CircleMemberSlot {
  slot: number;
  memberName: string;
  isCurrentUser?: boolean;
  status: "paid" | "current" | "scheduled";
  contributionStatus: MemberContributionStatus;
  payoutDate: string;
  reliabilityScore?: number;
}

export interface SavingsCircle {
  id: string;
  name: string;
  description?: string;
  creator: string;
  createdDate: string;
  visibility: "Invite only";
  members: number;
  maxMembers: number;
  memberCount: number;
  contribution: number;
  frequency: CircleFrequency;
  roundDurationSeconds: number;
  joinDeadline: string;
  firstContributionDate: string;
  status: CircleStatus;
  currentRound: number;
  totalRounds: number;
  payoutPosition: string;
  expectedRound: number;
  payoutOrder: PayoutArrangement;
  orderLocked: boolean;
  securityDepositEnabled: boolean;
  securityDepositAmount: number;
  holdbackEnabled: boolean;
  holdbackPercent: number;
  latePolicy: string;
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
  circleId?: string;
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
  description?: string;
  members: number;
  contribution: number;
  frequency: CircleFrequency;
  roundDurationSeconds: number;
  joinDeadline: string;
  firstContributionDate: string;
  payoutOrder: PayoutArrangement;
  securityDepositEnabled: boolean;
  securityDepositAmount: number;
  holdbackEnabled: boolean;
  holdbackPercent: number;
  latePolicy: string;
}

export interface ActionResult {
  ok: boolean;
  message: string;
  circle?: SavingsCircle;
}
