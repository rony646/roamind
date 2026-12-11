import type { ConversationListItem } from '@roamind/shared';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { requireApiClient } from '../../api/client';
import { errorMessage } from '../../api/errorMessage';
import { newestFirst } from './newestFirst';

export type Conversations = {
  conversations: ConversationListItem[];
  loaded: boolean;
  error: string | null;
  remove: (conversationId: string) => void;
};

export function useConversations(): Conversations {
  const client = requireApiClient();
  const [conversations, setConversations] = useState<ConversationListItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      client
        .listConversations()
        .then((items) => {
          setConversations(newestFirst(items));
          setLoaded(true);
          setError(null);
        })
        .catch((caught: unknown) => setError(errorMessage(caught)));
    }, [client]),
  );

  async function removeConversation(conversationId: string): Promise<void> {
    setError(null);
    try {
      await client.deleteConversation(conversationId);
      setConversations((current) => current.filter((item) => item.id !== conversationId));
    } catch (caught) {
      setError(errorMessage(caught));
    }
  }

  function remove(conversationId: string): void {
    void removeConversation(conversationId);
  }

  return { conversations, loaded, error, remove };
}
