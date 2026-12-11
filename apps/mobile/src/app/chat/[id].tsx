import { useLocalSearchParams } from 'expo-router';
import { NEW_CONVERSATION_ID } from '../../constants';
import { ChatScreen } from '../../features/chat/ChatScreen';

export default function ChatRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ChatScreen conversationId={id === NEW_CONVERSATION_ID ? null : id} />;
}
