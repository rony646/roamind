import { Text, View } from 'react-native';
import { Button } from '../../components/ui/Button';
import { Logo } from '../../components/ui/Logo';
import {
  EMPTY_CONVERSATIONS_MESSAGE,
  EMPTY_CONVERSATIONS_TITLE,
  NEW_CHAT_LABEL,
} from '../../constants';

type EmptyConversationsProps = {
  onNewChat: () => void;
};

export function EmptyConversations({ onNewChat }: EmptyConversationsProps) {
  return (
    <View className="flex-1 items-center justify-center gap-4 px-4">
      <Logo />
      <Text className="text-center text-title font-semibold text-text">
        {EMPTY_CONVERSATIONS_TITLE}
      </Text>
      <Text className="text-center text-body text-muted">{EMPTY_CONVERSATIONS_MESSAGE}</Text>
      <Button label={NEW_CHAT_LABEL} icon="plus" variant="primary" onPress={onNewChat} />
    </View>
  );
}
