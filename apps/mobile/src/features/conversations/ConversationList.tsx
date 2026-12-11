import { useRouter } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  CANCEL_LABEL,
  DELETE_CONVERSATION_MESSAGE,
  DELETE_CONVERSATION_TITLE,
  DELETE_LABEL,
  ERROR_COLOR,
  FIELD_BORDER_COLOR,
  FIELD_GAP,
  NEW_CHAT_LABEL,
  NEW_CONVERSATION_ID,
  SCREEN_PADDING,
} from '../../constants';
import { useConversations } from './useConversations';

const ALERT_CANCEL = 'cancel' as const;
const ALERT_DESTRUCTIVE = 'destructive' as const;
const CHAT_ROUTE = '/chat/[id]' as const;

export function ConversationList() {
  const { conversations, error, remove } = useConversations();
  const router = useRouter();

  function open(conversationId: string): void {
    router.push({ pathname: CHAT_ROUTE, params: { id: conversationId } });
  }

  function confirmDelete(conversationId: string): void {
    Alert.alert(DELETE_CONVERSATION_TITLE, DELETE_CONVERSATION_MESSAGE, [
      { text: CANCEL_LABEL, style: ALERT_CANCEL },
      { text: DELETE_LABEL, style: ALERT_DESTRUCTIVE, onPress: () => remove(conversationId) },
    ]);
  }

  return (
    <View style={styles.list}>
      <Pressable onPress={() => open(NEW_CONVERSATION_ID)} style={styles.button}>
        <Text>{NEW_CHAT_LABEL}</Text>
      </Pressable>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <ScrollView style={styles.rows}>
        {conversations.map((conversation) => (
          <View key={conversation.id} style={styles.row}>
            <Pressable onPress={() => open(conversation.id)} style={styles.rowTitle}>
              <Text>{conversation.title ?? NEW_CHAT_LABEL}</Text>
            </Pressable>
            <Pressable onPress={() => confirmDelete(conversation.id)} style={styles.button}>
              <Text>{DELETE_LABEL}</Text>
            </Pressable>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
    gap: FIELD_GAP,
    padding: SCREEN_PADDING,
  },
  rows: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    gap: FIELD_GAP,
    alignItems: 'center',
    marginBottom: FIELD_GAP,
  },
  rowTitle: {
    flex: 1,
    borderColor: FIELD_BORDER_COLOR,
    borderWidth: 1,
    padding: FIELD_GAP,
  },
  button: {
    alignItems: 'center',
    borderColor: FIELD_BORDER_COLOR,
    borderWidth: 1,
    padding: FIELD_GAP,
  },
  error: {
    color: ERROR_COLOR,
  },
});
