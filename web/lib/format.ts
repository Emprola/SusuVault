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

export function getFirstName(fullName: string): string {
  const trimmed = fullName.trim();
  if (!trimmed) return "";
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

export function formatDisplayDate(dateInput: string): string {
  const trimmed = dateInput.trim();
  if (!trimmed) return "TBD";

  // Full ISO date (YYYY-MM-DD) or ISO timestamp
  if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) {
    const parsed = new Date(
      trimmed.length === 10 ? `${trimmed}T00:00:00` : trimmed
    );
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    }
  }

  // Yearless display strings like "Dec 14" or "14 Dec" (avoid Chrome 2001 default)
  if (/^([A-Za-z]{3,9}\s+\d{1,2}|\d{1,2}\s+[A-Za-z]{3,9})$/.test(trimmed)) {
    const activeYear = Math.max(2026, new Date().getFullYear());
    const parsed = new Date(`${trimmed} ${activeYear}`);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    }
    return `${trimmed} ${activeYear}`;
  }

  // Only parse other date strings that explicitly contain a 4-digit year
  if (/\b\d{4}\b/.test(trimmed)) {
    const parsed = new Date(trimmed);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    }
  }

  return trimmed;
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

