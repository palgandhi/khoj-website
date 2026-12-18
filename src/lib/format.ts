/** Indian number formatting: 124000 -> "1,24,000". */
export function inr(n: number): string {
  return `₹${Math.round(n).toLocaleString("en-IN")}`;
}

/** Compact for tight spaces: 310000 -> "₹3.1L". */
export function inrShort(n: number): string {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(1)}Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${Math.round(n / 1000)}k`;
  return `₹${Math.round(n)}`;
}

export function num(n: number): string {
  return n.toLocaleString("en-IN");
}

export function years(low: number, high: number): string {
  if (low === high) return `${low} years`;
  return `${low}–${high} years`;
}
