import { View } from 'react-native';
import { LoginScreen } from '../auth/LoginScreen';
import { CHECKING, SIGNED_IN, useSession } from '../auth/useSession';
import { ConversationsScreen } from '../conversations/ConversationsScreen';

export function HomeScreen() {
  const session = useSession();

  if (session.status === CHECKING) {
    return <View className="flex-1 bg-background" />;
  }
  if (session.status === SIGNED_IN) {
    return <ConversationsScreen onSignedOut={session.signOut} />;
  }
  return <LoginScreen onSignedIn={session.signIn} />;
}
