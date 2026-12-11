import type { ConversationListItem } from '@roamind/shared';
import { describe, expect, it } from 'vitest';
import { EARLIER, TODAY } from './dayBucket';
import { groupByDay } from './groupByDay';

const MODEL = 'model';
const now = new Date('2026-12-11T18:00:00');

function conversation(id: string, updatedAt: Date): ConversationListItem {
  return { id, title: null, model: MODEL, updatedAt: updatedAt.toISOString() };
}

const latest = conversation(
  '8b2d8e1c-3f40-4152-ad9e-1f2a3b4c5d6e',
  new Date('2026-12-11T17:00:00'),
);
const morning = conversation(
  'be5a1b4f-6273-4485-a021-4c5d6e7f8091',
  new Date('2026-12-11T08:00:00'),
);
const old = conversation('0c1d2e3f-4a5b-4c6d-8e7f-90a1b2c3d4e5', new Date('2026-11-02T08:00:00'));

describe('groupByDay', () => {
  it('keeps the given order inside each day and skips empty days', () => {
    expect(groupByDay([latest, morning, old], now)).toEqual([
      { bucket: TODAY, data: [latest, morning] },
      { bucket: EARLIER, data: [old] },
    ]);
  });

  it('returns no section for no conversation', () => {
    expect(groupByDay([], now)).toEqual([]);
  });
});
