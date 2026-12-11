import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SCREEN_PADDING, TITLE } from '../../constants';
import { LoginForm } from '../auth/LoginForm';
import { ConversationList } from '../conversations/ConversationList';

export function HomeScreen() {
  const [signedIn, setSignedIn] = useState(false);

  return (
    <SafeAreaView style={styles.screen}>
      <Text style={styles.title}>{TITLE}</Text>
      {signedIn ? <ConversationList /> : <LoginForm onSignedIn={() => setSignedIn(true)} />}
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
