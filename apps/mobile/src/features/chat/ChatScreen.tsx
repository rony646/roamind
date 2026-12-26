import { KeyboardAvoidingView, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChatHeader } from './ChatHeader';
import { Composer } from './Composer';
import { MessageList } from './MessageList';
import { useChat } from './useChat';

type ChatScreenProps = {
  conversationId: string | null;
};

export function ChatScreen({ conversationId }: ChatScreenProps) {
  const chat = useChat(conversationId);

  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView behavior="padding" className="flex-1">
        <ChatHeader conversationId={chat.conversationId} />
        <MessageList
          messages={chat.messages}
          pendingReply={chat.pendingReply}
          lastReply={chat.lastReply}
          canRegenerate={chat.canRegenerate}
          onRegenerate={chat.regenerate}
        />
        {chat.error ? <Text className="px-4 pb-2 text-meta text-muted">{chat.error}</Text> : null}
        <Composer streaming={chat.streaming} onSend={chat.send} onStop={chat.stop} />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
