import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SCREEN_PADDING, TITLE } from '../../constants';
import { LoginForm } from '../auth/LoginForm';
import { ConversationsScreen } from '../conversations/ConversationsScreen';

export function HomeScreen() {
  const [signedIn, setSignedIn] = useState(false);

  if (signedIn) {
    return <ConversationsScreen />;
  }

  return (
    <SafeAreaView style={styles.screen}>
      <Text style={styles.title}>{TITLE}</Text>
      <LoginForm onSignedIn={() => setSignedIn(true)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  title: {
    padding: SCREEN_PADDING,
  },
});
