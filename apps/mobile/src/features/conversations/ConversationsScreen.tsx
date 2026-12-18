import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  CANCEL_LABEL,
  CHAT_ROUTE,
  DELETE_CONVERSATION_MESSAGE,
  DELETE_CONVERSATION_TITLE,
  DELETE_LABEL,
  NEW_CONVERSATION_ID,
  SIGN_OUT_LABEL,
  SIGN_OUT_MESSAGE,
  SIGN_OUT_TITLE,
} from '../../constants';
import { ConversationList } from './ConversationList';
import { ConversationsHeader } from './ConversationsHeader';
import { EmptyConversations } from './EmptyConversations';
import { searchConversations } from './searchConversations';
import { useConversations } from './useConversations';

const ALERT_CANCEL = 'cancel' as const;
const ALERT_DESTRUCTIVE = 'destructive' as const;

type ConversationsScreenProps = {
  onSignedOut: () => void;
};

export function ConversationsScreen({ onSignedOut }: ConversationsScreenProps) {
  const { conversations, loaded, error, remove } = useConversations(onSignedOut);
  const router = useRouter();
  const [query, setQuery] = useState('');

  function open(conversationId: string): void {
    router.push({ pathname: CHAT_ROUTE, params: { id: conversationId } });
  }

  function startNewChat(): void {
    open(NEW_CONVERSATION_ID);
  }

  function confirmDelete(conversationId: string): void {
    Alert.alert(DELETE_CONVERSATION_TITLE, DELETE_CONVERSATION_MESSAGE, [
      { text: CANCEL_LABEL, style: ALERT_CANCEL },
      { text: DELETE_LABEL, style: ALERT_DESTRUCTIVE, onPress: () => remove(conversationId) },
    ]);
  }

  function confirmSignOut(): void {
    Alert.alert(SIGN_OUT_TITLE, SIGN_OUT_MESSAGE, [
      { text: CANCEL_LABEL, style: ALERT_CANCEL },
      { text: SIGN_OUT_LABEL, style: ALERT_DESTRUCTIVE, onPress: onSignedOut },
    ]);
  }

  const empty = loaded && conversations.length === 0;

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ConversationsHeader onNewChat={startNewChat} onSignOut={confirmSignOut} />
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
