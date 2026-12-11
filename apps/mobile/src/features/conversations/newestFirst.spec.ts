import type { ConversationListItem } from '@roamind/shared';
import { describe, expect, it } from 'vitest';
import { newestFirst } from './newestFirst';

const MODEL = 'model';
const older: ConversationListItem = {
  id: 'be5a1b4f-6273-4485-a021-4c5d6e7f8091',
  title: null,
  model: MODEL,
  updatedAt: '2026-12-01T15:00:00.000Z',
};
const newer: ConversationListItem = {
  id: '8b2d8e1c-3f40-4152-ad9e-1f2a3b4c5d6e',
  title: null,
  model: MODEL,
  updatedAt: '2026-12-01T16:00:00.000Z',
};

describe('newestFirst', () => {
  it('orders by last update, newest first, without changing the input', () => {
    const input = [older, newer];

    expect(newestFirst(input)).toEqual([newer, older]);
    expect(input).toEqual([older, newer]);
  });
});
