import type { ConversationListItem } from '@roamind/shared';

export function newestFirst(items: ConversationListItem[]): ConversationListItem[] {
  return [...items].sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
}
