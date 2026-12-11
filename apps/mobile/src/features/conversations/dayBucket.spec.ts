import { describe, expect, it } from 'vitest';
import { dayBucket, EARLIER, TODAY, YESTERDAY } from './dayBucket';

const now = new Date('2026-12-11T09:30:00');

describe('dayBucket', () => {
  it('puts a time from the same calendar day in today', () => {
    expect(dayBucket(new Date('2026-12-11T00:05:00'), now)).toBe(TODAY);
  });

  it('puts a time from the day before in yesterday, even late at night', () => {
    expect(dayBucket(new Date('2026-12-10T23:59:00'), now)).toBe(YESTERDAY);
  });

  it('puts anything older in earlier', () => {
    expect(dayBucket(new Date('2026-12-09T23:59:00'), now)).toBe(EARLIER);
  });

  it('finds yesterday across a month boundary', () => {
    expect(dayBucket(new Date('2026-11-30T12:00:00'), new Date('2026-12-01T08:00:00'))).toBe(
      YESTERDAY,
    );
  });
});
