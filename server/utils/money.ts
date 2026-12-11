/**
 * Decimal-safe integer cents accounting helpers.
 * All monetary accounting math uses integer cents (1 KES = 100 cents)
 * to eliminate IEEE-754 floating-point drift.
 */

export function toCents(amount: number | string | null | undefined): number {
  if (amount === null || amount === undefined || amount === '') return 0;
  const num = typeof amount === 'string' ? Number(amount.replace(/,/g, '').trim()) : Number(amount);
  if (!Number.isFinite(num)) {
    throw new Error(`Invalid monetary value: ${amount}`);
  }
  return Math.round(num * 100);
}

export function fromCents(cents: number | null | undefined): number {
  if (!cents || !Number.isFinite(cents)) return 0;
  return Math.round(cents) / 100;
}

export function addCents(...values: number[]): number {
  return values.reduce((acc, v) => acc + Math.round(v || 0), 0);
}

export function subCents(a: number, b: number): number {
  return Math.round(a || 0) - Math.round(b || 0);
}

export function pctOfCents(baseCents: number, percent: number): number {
  return Math.round((Math.round(baseCents) * percent) / 100);
}

export function formatKESFromCents(cents: number): string {
  const value = fromCents(cents);
  return `KES ${value.toLocaleString('en-KE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function roundCurrency(amount: number): number {
  return fromCents(toCents(amount));
}
