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
