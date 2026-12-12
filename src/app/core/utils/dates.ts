import { ISODate, Period } from '@core/models';

export interface PeriodBounds {
  start: Date;
  end: Date;
}

export function periodFromDate(date: Date): Period {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${date.getFullYear()}-${month}` as Period;
}

export function periodBounds(period: Period): PeriodBounds {
  const [yearText, monthText] = period.split('-');
  const year = Number(yearText);
  const month = Number(monthText);
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 0, 23, 59, 59, 999);
  return { end, start };
}

export function isOverdue(dueDate: ISODate | Date, now = new Date()): boolean {
  const due = dueDate instanceof Date ? dueDate : new Date(dueDate);
  return due.getTime() < now.getTime();
}

export function relativeTime(date: ISODate | Date, now = new Date()): string {
  const target = date instanceof Date ? date : new Date(date);
  const seconds = Math.round((target.getTime() - now.getTime()) / 1000);
  const absoluteSeconds = Math.abs(seconds);
  if (absoluteSeconds < 60) return 'just now';
  const minutes = Math.round(absoluteSeconds / 60);
  if (minutes < 60) return seconds < 0 ? `${minutes}m ago` : `in ${minutes}m`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return seconds < 0 ? `${hours}h ago` : `in ${hours}h`;
  const days = Math.round(hours / 24);
  return seconds < 0 ? `${days}d ago` : `in ${days}d`;
}
