import type { ConversationListItem } from '@roamind/shared';
import { describe, expect, it } from 'vitest';
import { searchConversations } from './searchConversations';

const MODEL = 'model';
const UPDATED_AT = '2026-12-11T18:00:00.000Z';

function conversation(id: string, title: string | null): ConversationListItem {
  return { id, title, model: MODEL, updatedAt: UPDATED_AT };
}

const bread = conversation('8b2d8e1c-3f40-4152-ad9e-1f2a3b4c5d6e', 'Como fazer Pão de fermentação');
const trip = conversation('be5a1b4f-6273-4485-a021-4c5d6e7f8091', 'Roteiro em Lisboa');
const untitled = conversation('0c1d2e3f-4a5b-4c6d-8e7f-90a1b2c3d4e5', null);
const all = [bread, trip, untitled];

describe('searchConversations', () => {
  it('returns every conversation for a blank query', () => {
    expect(searchConversations(all, '   ')).toEqual(all);
  });

  it('matches part of the title, ignoring case and accents', () => {
    expect(searchConversations(all, 'PAO DE')).toEqual([bread]);
    expect(searchConversations(all, 'fermentacão')).toEqual([bread]);
  });

  it('matches an untitled conversation by the label it shows', () => {
    expect(searchConversations(all, 'nova')).toEqual([untitled]);
  });

  it('returns nothing when no title matches', () => {
    expect(searchConversations(all, 'kubernetes')).toEqual([]);
  });
});
