import { Pressable, Text, View } from 'react-native';
import { NEW_CHAT_LABEL } from '../../constants';
import { Icon } from './Icon';

type ConversationListItemProps = {
  title: string | null;
  time: string;
  active: boolean;
  onPress: () => void;
};

export function ConversationListItem({ title, time, active, onPress }: ConversationListItemProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      className="w-full flex-row items-center gap-3 border-b border-line bg-background px-4 py-4 active:bg-surface"
    >
      {active ? <View className="absolute inset-y-0 left-0 w-[3px] bg-accent" /> : null}
      <View className="h-8 w-8 items-center justify-center rounded-full bg-surface">
        <Icon name="message-text-outline" size="small" />
      </View>
      <Text numberOfLines={1} className="flex-1 text-body font-semibold text-text">
        {title ?? NEW_CHAT_LABEL}
      </Text>
      <Text className="text-meta text-muted">{time}</Text>
    </Pressable>
  );
}
