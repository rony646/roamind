import { Pressable, Text, View } from 'react-native';
import { NEW_CHAT_LABEL } from '../../constants';

type ConversationListItemProps = {
  title: string | null;
  active: boolean;
  onPress: () => void;
};

export function ConversationListItem({ title, active, onPress }: ConversationListItemProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      className="w-full border-b border-line px-4 py-4 active:bg-surface"
    >
      {active ? <View className="absolute inset-y-0 left-0 w-[3px] bg-accent" /> : null}
      <Text numberOfLines={1} className="text-body font-semibold text-text">
        {title ?? NEW_CHAT_LABEL}
      </Text>
    </Pressable>
  );
}
