import { Text, View } from 'react-native';
import { MessageBubble } from '../../components/ui/MessageBubble';
import { USER_ROLE, YOU_LABEL } from '../../constants';

type UserMessageProps = {
  content: string;
};

export function UserMessage({ content }: UserMessageProps) {
  return (
    <View className="items-end gap-1">
      <View className="flex-row items-center gap-1.5 pr-1">
        <Text className="text-meta text-muted">{YOU_LABEL}</Text>
        <View className="h-1.5 w-1.5 rounded-full bg-muted" />
      </View>
      <MessageBubble role={USER_ROLE} content={content} />
    </View>
  );
}
