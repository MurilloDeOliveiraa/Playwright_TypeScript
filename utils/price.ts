/** Converts a label such as "$29.99" or "Item total: $39.98" into a number. */
export function parsePrice(text: string): number {
  const match = text.match(/\$(\d+(?:\.\d{2})?)/);
  if (!match) throw new Error(`No price found in "${text}"`);
  return Number(match[1]);
}

export const round2 = (value: number): number => Math.round(value * 100) / 100;
