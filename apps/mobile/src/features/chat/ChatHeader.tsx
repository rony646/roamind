import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { IconButton } from '../../components/ui/IconButton';
import { Logo } from '../../components/ui/Logo';
import { BACK_LABEL, NEW_CONVERSATION_ID, NEW_CONVERSATION_LABEL, TITLE } from '../../constants';

const CHAT_ROUTE = '/chat/[id]' as const;

export function ChatHeader() {
  const router = useRouter();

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
      <IconButton
        icon="square-edit-outline"
        label={NEW_CONVERSATION_LABEL}
        onPress={startNewConversation}
      />
    </View>
  );
}
