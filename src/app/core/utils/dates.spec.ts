import { periodBounds, periodFromDate, relativeTime } from '@core/utils';

describe('date utilities', () => {
  it('returns the period for a date', () => {
    expect(periodFromDate(new Date(2026, 0, 15))).toBe('2026-01');
  });

  it('uses the first and last instant of a period', () => {
    const { end, start } = periodBounds('2024-02');

    expect([start.getFullYear(), start.getMonth(), start.getDate(), start.getHours()]).toEqual([2024, 1, 1, 0]);
    expect([end.getFullYear(), end.getMonth(), end.getDate(), end.getHours(), end.getMinutes()]).toEqual([
      2024,
      1,
      29,
      23,
      59,
    ]);
  });

  it('describes nearby dates relatively', () => {
    const now = new Date('2026-12-12T12:00:00.000Z');

    expect(relativeTime('2026-12-12T11:30:00.000Z', now)).toBe('30m ago');
    expect(relativeTime('2026-12-13T12:00:00.000Z', now)).toBe('in 1d');
  });
});
