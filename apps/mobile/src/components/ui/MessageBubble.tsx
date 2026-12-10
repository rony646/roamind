import type { Message } from '@roamind/shared';
import { Text, View } from 'react-native';
import { USER_ROLE } from '../../constants';

type MessageBubbleProps = {
  role: Message['role'];
  content: string;
};

export function MessageBubble({ role, content }: MessageBubbleProps) {
  if (role === USER_ROLE) {
    return (
      <View className="max-w-[90%] self-end rounded-xl bg-line p-3">
        <Text selectable className="text-body text-text">
          {content}
        </Text>
      </View>
    );
  }

  return (
    <Text selectable className="text-body text-text">
      {content}
    </Text>
  );
}
