import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { IconButton } from '../../components/ui/IconButton';
import { Logo } from '../../components/ui/Logo';
import {
  BACK_LABEL,
  CHAT_ROUTE,
  NEW_CHAT_LABEL,
  NEW_CONVERSATION_ID,
  SETTINGS_LABEL,
  SETTINGS_ROUTE,
  SIGN_OUT_LABEL,
  TITLE,
} from '../../constants';
import { useConfirmSignOut } from '../auth/useConfirmSignOut';

type ChatHeaderProps = {
  conversationId: string | null;
};

export function ChatHeader({ conversationId }: ChatHeaderProps) {
  const router = useRouter();
  const confirmSignOut = useConfirmSignOut(leaveChat);

  function leaveChat(): void {
    if (router.canDismiss()) {
      router.dismissAll();
    }
  }

  function openSettings(): void {
    router.push(
      conversationId ? { pathname: SETTINGS_ROUTE, params: { conversationId } } : SETTINGS_ROUTE,
    );
  }

  function startNewConversation(): void {
    router.replace({ pathname: CHAT_ROUTE, params: { id: NEW_CONVERSATION_ID } });
  }

  return (
    <View className="h-14 flex-row items-center justify-between px-2">
      <View className="flex-row items-center gap-2">
        <IconButton icon="chevron-left" label={BACK_LABEL} onPress={router.back} />
        <Logo />
        <Text className="text-body font-semibold tracking-tight text-text">{TITLE}</Text>
      </View>
      <View className="flex-row items-center">
        <IconButton
          icon="square-edit-outline"
          label={NEW_CHAT_LABEL}
          onPress={startNewConversation}
        />
        <IconButton
          icon="logout"
          label={SIGN_OUT_LABEL}
          variant="danger"
          onPress={confirmSignOut}
        />
        <IconButton icon="cog" label={SETTINGS_LABEL} onPress={openSettings} />
      </View>
    </View>
  );
}
