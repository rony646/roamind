import { Text, View } from 'react-native';
import { Button } from '../../components/ui/Button';
import { CONVERSATIONS_TITLE, NEW_CHAT_LABEL } from '../../constants';

type ConversationsTitleProps = {
  onNewChat: () => void;
};

export function ConversationsTitle({ onNewChat }: ConversationsTitleProps) {
  return (
    <View className="flex-row items-end justify-between px-4 pb-1 pt-3">
      <Text className="text-title font-bold tracking-tight text-text">{CONVERSATIONS_TITLE}</Text>
      <Button label={NEW_CHAT_LABEL} icon="plus" variant="primary" onPress={onNewChat} />
    </View>
  );
}
