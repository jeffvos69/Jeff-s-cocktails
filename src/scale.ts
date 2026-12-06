export type BatchSize = "half" | "full" | "double";

const FRACS: [number, string][] = [
  [0.125, "⅛"],
  [0.25, "¼"],
  [0.375, "⅜"],
  [0.5, "½"],
  [0.625, "⅝"],
  [0.75, "¾"],
  [0.875, "⅞"],
];

export function batchMultiplier(size: BatchSize): number {
  if (size === "half") return 0.5;
  if (size === "double") return 2;
  return 1;
}

export function formatNumber(n: number): string {
  const sign = n < 0 ? "−" : "";
  const v = Math.abs(n);
  const whole = Math.floor(v + 1e-9);
  const frac = v - whole;
  if (frac < 1e-6) return sign + String(whole);
  for (const [val, glyph] of FRACS) {
    if (Math.abs(frac - val) < 0.02) {
      return sign + (whole === 0 ? glyph : `${whole}${glyph}`);
    }
  }
  return sign + String(Math.round(v * 100) / 100);
}

export function qty(amount: number, unit: string, mult: number): string {
  const scaled = amount * mult;
  const formatted = formatNumber(scaled);
  if (unit === "cup" && Math.abs(scaled - 1) > 1e-6 && Math.abs(scaled) > 1e-6) return `${formatted} cups`;
  return `${formatted} ${unit}`;
}

export function dashes(count: number, mult: number): string {
  const n = Math.round(count * mult);
  return `${n} ${n === 1 ? "dash" : "dashes"}`;
}

export function bottle(adjectives: string, mult: number): string {
  if (mult === 0.5) return `16 oz ${adjectives} bottle, or a 32 oz bottle filled halfway`;
  if (mult === 2) return `Two 32 oz ${adjectives} bottles`;
  return `32 oz ${adjectives} bottle`;
}

export function intoBottle(adjectives: string, mult: number): string {
  const label = bottle(adjectives, mult);
  if (mult === 2) return `into ${label.slice(0, 1).toLowerCase()}${label.slice(1)}`;
  return `into the ${label}`;
}

export function yieldLine(mult: number): string {
  const drinks = formatNumber(12 * mult);
  if (mult === 0.5) return `About ${drinks} drinks (one 16 oz bottle, or a 32 oz bottle filled halfway)`;
  if (mult === 2) return `About ${drinks} drinks (two 32 oz bottles)`;
  return `About ${drinks} drinks (one 32 oz bottle)`;
}
