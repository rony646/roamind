import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ALERT_CANCEL_STYLE,
  ALERT_DESTRUCTIVE_STYLE,
  CANCEL_LABEL,
  CHAT_ROUTE,
  DELETE_CONVERSATION_MESSAGE,
  DELETE_CONVERSATION_TITLE,
  DELETE_LABEL,
  NEW_CONVERSATION_ID,
  SETTINGS_ROUTE,
} from '../../constants';
import { useConfirmSignOut } from '../auth/useConfirmSignOut';
import { ConversationList } from './ConversationList';
import { ConversationsHeader } from './ConversationsHeader';
import { EmptyConversations } from './EmptyConversations';
import { searchConversations } from './searchConversations';
import { useConversations } from './useConversations';

export function ConversationsScreen() {
  const { conversations, loaded, error, remove } = useConversations();
  const confirmSignOut = useConfirmSignOut();
  const router = useRouter();
  const [query, setQuery] = useState('');

  function open(conversationId: string): void {
    router.push({ pathname: CHAT_ROUTE, params: { id: conversationId } });
  }

  function startNewChat(): void {
    open(NEW_CONVERSATION_ID);
  }

  function openSettings(): void {
    router.push(SETTINGS_ROUTE);
  }

  function confirmDelete(conversationId: string): void {
    Alert.alert(DELETE_CONVERSATION_TITLE, DELETE_CONVERSATION_MESSAGE, [
      { text: CANCEL_LABEL, style: ALERT_CANCEL_STYLE },
      { text: DELETE_LABEL, style: ALERT_DESTRUCTIVE_STYLE, onPress: () => remove(conversationId) },
    ]);
  }

  const empty = loaded && conversations.length === 0;

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ConversationsHeader
        onNewChat={startNewChat}
        onSignOut={confirmSignOut}
        onSettings={openSettings}
      />
      {error ? <Text className="px-4 pb-2 text-meta text-muted">{error}</Text> : null}
      {empty ? <EmptyConversations onNewChat={startNewChat} /> : null}
      {loaded && !empty ? (
        <ConversationList
          conversations={searchConversations(conversations, query)}
          query={query}
          onQueryChange={setQuery}
          onOpen={open}
          onDelete={confirmDelete}
          onNewChat={startNewChat}
        />
      ) : null}
    </SafeAreaView>
  );
}
