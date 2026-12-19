import { Text, View } from 'react-native';

type MessageBubbleProps = {
  content: string;
};

export function MessageBubble({ content }: MessageBubbleProps) {
  return (
    <View className="max-w-[90%] self-end rounded-xl bg-line p-3">
      <Text selectable className="text-body text-text">
        {content}
      </Text>
    </View>
  );
}
