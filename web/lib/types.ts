export type CircleFrequency =
  | "daily"
  | "weekly"
  | "biweekly"
  | "monthly"
  | "custom";

export type PayoutArrangement = "negotiation" | "fixed" | "random";

export type CircleStatus = "active" | "completed" | "upcoming";

export type MemberRole = "creator" | "member";

export type RoundSlotStatus = "paid" | "current" | "scheduled" | "upcoming";

export type ContributionStatus = "paid" | "pending" | "due_soon" | "missed";

export interface PayoutSlot {
  slot: number;
  round?: number;
  memberName: string;
  memberId?: string;
  role?: MemberRole;
  isCurrentUser?: boolean;
  dueDate?: string;
  payoutDate: string;
  status: RoundSlotStatus;
  contributionStatus: ContributionStatus;
  reliabilityScore?: number;
}

export interface CircleMemberSlot {
  slot: number;
  memberName: string;
  isCurrentUser?: boolean;
  status: RoundSlotStatus;
  contributionStatus: ContributionStatus;
  payoutDate: string;
  reliabilityScore?: number;
}

export interface SavingsCircle {
  id: string;
  name: string;
  description?: string;
  visibility?: string;
  inviteCode: string;
  creator: string;
  createdDate: string;
  frequency: CircleFrequency;
  roundDurationSeconds?: number;
  payoutOrder: PayoutArrangement;
  orderLocked?: boolean;
  contribution: number;
  members: number;
  maxMembers: number;
  memberCount: number;
  currentRound: number;
  expectedRound: number;
  totalRounds: number;
  payoutPosition: string;
  nextPayoutAmount: number;
  nextPayoutDate: string;
  firstContributionDate?: string;
  nextContributionDate: string;
  dueDateLabel?: string;
  dueDateFull?: string;
  dueSoon?: boolean;
  status: CircleStatus;
  totalContributed: number;
  payoutReceived?: number;
  completedDate?: string;
  joinDeadline: string;
  contractAddress: string;
  securityDepositEnabled: boolean;
  securityDepositAmount: number;
  holdbackEnabled: boolean;
  holdbackPercent: number;
  latePolicy: string;
  schedule: PayoutSlot[];
}

export interface WalletTransaction {
  id: string;
  title: string;
  subtitle: string;
  amount: number;
  direction: "credit" | "debit";
  txHash: string;
  circleId?: string;
  type?:
    | "TOPUP"
    | "CONTRIBUTION"
    | "PAYOUT"
    | "WITHDRAWAL"
    | "REFUND"
    | "DEBT_SETTLEMENT";
  status?: "PENDING" | "CONFIRMED" | "FAILED";
  note?: string | null;
  timestamp?: string;
}

export interface LockedFundItem {
  id: string;
  title: string;
  circleName: string;
  amount: number;
  kind: "deposit" | "holdback" | string;
  explanation: string;
  reason?: string;
  unlockDate?: string;
}

export type LockedFund = LockedFundItem;

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  message?: string;
  time: string;
  unread: boolean;
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  walletAddress: string;
}

export interface SusuState {
  user: UserProfile;
  walletBalance: number;
  pendingBalance: number;
  totalActiveSavings: number;
  circles: SavingsCircle[];
  transactions: WalletTransaction[];
  lockedFunds: LockedFundItem[];
  notifications: NotificationItem[];
}

export interface CreateCircleInput {
  name: string;
  description?: string;
  contribution: number;
  members: number;
  frequency: CircleFrequency;
  payoutOrder?: PayoutArrangement;
  startDate?: string;
  joinDeadline?: string;
  firstContributionDate?: string;
  securityDepositEnabled?: boolean;
  securityDepositAmount?: number;
  holdbackEnabled?: boolean;
  holdbackPercent?: number;
  latePolicy?: string;
  roundDurationSeconds: number;
}

export interface WithdrawalReceipt {
  id: string;
  amountNgn: number;
  bankName: string;
  accountNumber: string;
  accountName: string;
  txHash: string;
  reference: string;
  timestamp: string;
}

export interface ActionResult {
  ok: boolean;
  message: string;
  circle?: SavingsCircle;
  receipt?: WithdrawalReceipt;
}