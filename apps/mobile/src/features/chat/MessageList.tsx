import { ScrollView } from 'react-native';
import { USER_ROLE } from '../../constants';
import { AssistantMessage } from './AssistantMessage';
import type { ChatMessage } from './chatReducer';
import { MessageActions } from './MessageActions';
import { UserMessage } from './UserMessage';
import { useStickToBottom } from './useStickToBottom';

const SCROLL_EVENT_THROTTLE_MS = 16;

type MessageListProps = {
  messages: ChatMessage[];
  pendingReply: string | null;
  lastReply: string | null;
  canRegenerate: boolean;
  onRegenerate: () => void;
};

export function MessageList({
  messages,
  pendingReply,
  lastReply,
  canRegenerate,
  onRegenerate,
}: MessageListProps) {
  const sentCount = messages.filter((message) => message.role === USER_ROLE).length;
  const { scroll, onScroll, onContentSizeChange } = useStickToBottom(sentCount);

  return (
    <ScrollView
      ref={scroll}
      className="flex-1"
      contentContainerClassName="gap-3 px-4 pb-4 pt-2"
      keyboardDismissMode="interactive"
      onScroll={onScroll}
      scrollEventThrottle={SCROLL_EVENT_THROTTLE_MS}
      onContentSizeChange={onContentSizeChange}
    >
      {messages.map((message, index) =>
        message.role === USER_ROLE ? (
          <UserMessage key={index} content={message.content} />
        ) : (
          <AssistantMessage key={index} content={message.content} streaming={false} />
        ),
      )}
      {pendingReply === null ? null : <AssistantMessage content={pendingReply} streaming />}
      <MessageActions reply={lastReply} canRegenerate={canRegenerate} onRegenerate={onRegenerate} />
    </ScrollView>
  );
}
