import type { ConversationListItem } from '@roamind/shared';
import { NEW_CHAT_LABEL } from '../../constants';

const DECOMPOSED_FORM = 'NFD';
const COMBINING_MARKS = /[̀-ͯ]/g;
const NOTHING = '';

function searchable(text: string): string {
  return text.normalize(DECOMPOSED_FORM).replace(COMBINING_MARKS, NOTHING).toLowerCase().trim();
}

export function searchConversations(
  items: ConversationListItem[],
  query: string,
): ConversationListItem[] {
  const wanted = searchable(query);
  if (wanted === NOTHING) {
    return items;
  }
  return items.filter((item) => searchable(item.title ?? NEW_CHAT_LABEL).includes(wanted));
}
