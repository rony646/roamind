import { Text, View } from 'react-native';
import { IconButton } from '../../components/ui/IconButton';
import { Logo } from '../../components/ui/Logo';
import { NEW_CHAT_LABEL, SETTINGS_LABEL, SIGN_OUT_LABEL, TITLE } from '../../constants';

type ConversationsHeaderProps = {
  onNewChat: () => void;
  onSignOut: () => void;
  onSettings: () => void;
};

export function ConversationsHeader({
  onNewChat,
  onSignOut,
  onSettings,
}: ConversationsHeaderProps) {
  return (
    <View className="h-14 flex-row items-center justify-between pl-4 pr-2">
      <View className="flex-row items-center gap-2">
        <Logo />
        <Text className="text-body font-semibold tracking-tight text-text">{TITLE}</Text>
      </View>
      <View className="flex-row items-center">
        <IconButton icon="square-edit-outline" label={NEW_CHAT_LABEL} onPress={onNewChat} />
        <IconButton icon="cog" label={SETTINGS_LABEL} onPress={onSettings} />
        <IconButton icon="logout" label={SIGN_OUT_LABEL} variant="danger" onPress={onSignOut} />
      </View>
    </View>
  );
}
