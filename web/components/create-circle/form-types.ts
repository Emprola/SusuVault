import type { CircleFrequency, PayoutArrangement } from "@/lib/types";

export interface CreateCircleFormState {
  name: string;
  description: string;
  contribution: string;
  members: number;
  frequency: CircleFrequency;
  customDurationSeconds: string;
  payoutOrder: PayoutArrangement;
  startDate: string;
  joinDeadline: string;
  firstContributionDate: string;
  securityDepositEnabled: boolean;
  securityDepositAmount: string;
  holdbackEnabled: boolean;
  holdbackPercent: number;
  latePolicyDuration: string;
}

const tomorrow = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
const nextWeek = new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10);

export const DEFAULT_CREATE_FORM: CreateCircleFormState = {
  name: "",
  description: "",
  contribution: "10000",
  members: 5,
  frequency: "monthly",
  customDurationSeconds: "300",
  payoutOrder: "fixed",
  startDate: nextWeek,
  joinDeadline: tomorrow,
  firstContributionDate: nextWeek,
  securityDepositEnabled: false,
  securityDepositAmount: "0",
  holdbackEnabled: false,
  holdbackPercent: 0,
  latePolicyDuration: "24 hours",
};

export const INITIAL_CREATE_FORM = DEFAULT_CREATE_FORM;

export function getRoundDurationSeconds(form: CreateCircleFormState): number {
  switch (form.frequency) {
    case "daily":
      return 86_400;
    case "weekly":
      return 7 * 86_400;
    case "biweekly":
      return 14 * 86_400;
    case "monthly":
      return 30 * 86_400;
    case "custom":
      return Math.max(60, Number(form.customDurationSeconds) || 300);
    default:
      return 30 * 86_400;
  }
}

export function validateCreateForm(form: CreateCircleFormState): string | null {
  if (!form.name.trim()) {
    return "Enter a circle name.";
  }
  const amount = Number(form.contribution.replace(/,/g, ""));
  if (!Number.isFinite(amount) || amount < 500) {
    return "Contribution must be at least ₦500.";
  }
  if (form.members < 3 || form.members > 10) {
    return "Members must be between 3 and 10.";
  }
  if (form.frequency === "custom" && getRoundDurationSeconds(form) < 60) {
    return "Custom round duration must be at least 60 seconds.";
  }
  return null;
}
