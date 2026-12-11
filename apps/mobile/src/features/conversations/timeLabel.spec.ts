import { describe, expect, it } from 'vitest';
import { YESTERDAY_LABEL } from '../../constants';
import { timeLabel } from './timeLabel';

const now = new Date('2026-12-11T18:00:00');

describe('timeLabel', () => {
  it('shows the clock time for today', () => {
    expect(timeLabel(new Date('2026-12-11T07:05:00').toISOString(), now)).toBe('07:05');
  });

  it('shows the yesterday label for the day before', () => {
    expect(timeLabel(new Date('2026-12-10T22:00:00').toISOString(), now)).toBe(YESTERDAY_LABEL);
  });

  it('shows the day and month for an older date this year', () => {
    expect(timeLabel(new Date('2026-10-14T12:00:00').toISOString(), now)).toBe('14 out');
  });

  it('adds the year for a date from another year', () => {
    expect(timeLabel(new Date('2025-09-28T12:00:00').toISOString(), now)).toBe('28 set 2025');
  });
});
