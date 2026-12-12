import { Money } from '@core/models';

export function roundHalfUp(value: number): number {
  const sign = value < 0 ? -1 : 1;
  return sign * Math.floor(Math.abs(value) + 0.5);
}

export function formatInr(amount: Money, currency = 'INR'): string {
  return new Intl.NumberFormat('en-IN', {
    currency,
    maximumFractionDigits: 2,
    style: 'currency',
  }).format(amount / 100);
}

export function splitEvenly(total: Money, count: number): Money[] {
  if (count <= 0) {
    return [];
  }

  const base = Math.floor(total / count);
  const remainder = total - base * count;
  return Array.from({ length: count }, (_, index) => base + (index < remainder ? 1 : 0));
}

export function sumMoney(values: readonly Money[]): Money {
  return values.reduce((total, value) => total + value, 0);
}
