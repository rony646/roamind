import { View } from 'react-native';
import { LoginScreen } from '../auth/LoginScreen';
import { useSession } from '../auth/useSession';
import { CHECKING, SIGNED_IN } from '../auth/useSessionState';
import { ConversationsScreen } from '../conversations/ConversationsScreen';

export function HomeScreen() {
  const session = useSession();

  if (session.status === CHECKING) {
    return <View className="flex-1 bg-background" />;
  }
  if (session.status === SIGNED_IN) {
    return <ConversationsScreen />;
  }
  return <LoginScreen onSignedIn={session.signIn} />;
}
