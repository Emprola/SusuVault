import type { CircleFrequency, PayoutArrangement } from "@/lib/types";

export interface CreateCircleFormState {
  name: string;
  description: string;
  members: number;
  contribution: string;
  frequency: CircleFrequency;
  customDurationSeconds: string;
  joinDeadline: string;
  firstContributionDate: string;
  payoutOrder: PayoutArrangement;
  securityDepositEnabled: boolean;
  securityDepositAmount: string;
  holdbackEnabled: boolean;
  holdbackPercent: number;
  latePolicyDuration: string;
}

export const DEFAULT_CREATE_FORM: CreateCircleFormState = {
  name: "",
  description: "",
  members: 5,
  contribution: "50000",
  frequency: "monthly",
  customDurationSeconds: "86400",
  joinDeadline: "2026-12-15",
  firstContributionDate: "2026-12-20",
  payoutOrder: "negotiation",
  securityDepositEnabled: false,
  securityDepositAmount: "50000",
  holdbackEnabled: true,
  holdbackPercent: 20,
  latePolicyDuration: "1 week",
};

export function getRoundDurationSeconds(form: CreateCircleFormState): number {
  switch (form.frequency) {
    case "weekly":
      return 7 * 24 * 60 * 60;
    case "biweekly":
      return 14 * 24 * 60 * 60;
    case "monthly":
      return 30 * 24 * 60 * 60;
    case "custom":
      return Math.round(Number(form.customDurationSeconds) || 0);
  }
}

export function validateCreateForm(form: CreateCircleFormState): string | null {
  if (!form.name.trim()) return "Please enter a circle name.";
  if (form.members < 3 || form.members > 10) {
    return "Soroban contract requires between 3 and 10 members.";
  }
  const amount = Number(form.contribution.replace(/,/g, ""));
  if (!Number.isFinite(amount) || amount <= 0) {
    return "Contribution amount must be greater than zero.";
  }
  if (!form.joinDeadline) return "Select a future joining deadline.";
  const todayIso = new Date().toISOString().slice(0, 10);
  if (form.joinDeadline <= todayIso) {
    return "Joining deadline must be a future date.";
  }
  if (!form.firstContributionDate) {
    return "Select the first contribution date.";
  }
  if (form.firstContributionDate < form.joinDeadline) {
    return "First contribution date must be on or after the joining deadline.";
  }
  if (getRoundDurationSeconds(form) < 60) {
    return "Round duration must be at least 60 seconds.";
  }
  return null;
}
