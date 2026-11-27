import type { CircleFrequency, PayoutArrangement } from "./types";

export function formatNaira(amount: number, showDecimals = true): string {
  const formatted = new Intl.NumberFormat("en-NG", {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(amount);
  return `₦${formatted}`;
}

export function padCount(value: number): string {
  return String(value).padStart(2, "0");
}

export function generateMockTxHash(): string {
  const chars = "0123456789abcdef";
  const segment = (len: number) =>
    Array.from({ length: len }, () => chars[Math.floor(Math.random() * 16)]).join(
      ""
    );
  return `${segment(6)}...${segment(4)}`;
}

export function getFirstName(fullName: string): string {
  const trimmed = fullName.trim();
  if (!trimmed) return "Riskiyat";
  return trimmed.split(/\s+/)[0];
}

export function formatOrdinal(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

export function getInitials(name: string): string {
  const parts = name
    .replace(/\(You\)/gi, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "SV";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return "TBD";
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function frequencyLabel(frequency: CircleFrequency): string {
  switch (frequency) {
    case "weekly":
      return "Weekly";
    case "biweekly":
      return "Biweekly";
    case "monthly":
      return "Monthly";
    case "custom":
      return "Custom";
  }
}

export function payoutArrangementLabel(arrangement: PayoutArrangement): string {
  switch (arrangement) {
    case "negotiation":
      return "Member negotiation";
    case "fixed":
      return "Fixed (Join order)";
    case "random":
      return "Random (Fallback shuffle)";
  }
}

export function generateInviteCode(name: string): string {
  const letters = name
    .trim()
    .split(/\s+/)
    .map((w) => w.replace(/[^a-zA-Z]/g, "")[0] ?? "")
    .join("")
    .toUpperCase()
    .slice(0, 2);
  const prefix = (letters + "SV").slice(0, 2);
  const digits = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}${digits}`;
}
