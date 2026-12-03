import type { ConversationListItem } from '@roamind/shared';
import { useRef, useState, type RefObject } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ScrollViewInstance,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { createApiClient, readApiUrl } from '../api/client';
import {
  ASSISTANT_ROLE,
  BACK_LABEL,
  CANCEL_LABEL,
  DELETE_CONVERSATION_MESSAGE,
  DELETE_CONVERSATION_TITLE,
  DELETE_LABEL,
  EMAIL_LABEL,
  ERROR_COLOR,
  FIELD_BORDER_COLOR,
  FIELD_GAP,
  LOGIN_LABEL,
  LOGGING_IN_LABEL,
  MESSAGE_LABEL,
  MISSING_API_URL_MESSAGE,
  NEW_CHAT_LABEL,
  PASSWORD_LABEL,
  PENDING_USER_MESSAGE_ID,
  SCREEN_PADDING,
  SEND_LABEL,
  SENDING_LABEL,
  TITLE,
  UNKNOWN_ERROR_MESSAGE,
  USER_ROLE,
} from '../constants';

const ALERT_CANCEL = 'cancel' as const;
const ALERT_DESTRUCTIVE = 'destructive' as const;

const apiUrl = readApiUrl();
const client = apiUrl ? createApiClient(apiUrl) : null;

type TranscriptLine = {
  id: string;
  role: string;
  content: string;
};

export default function HomeScreen() {
  const [signedIn, setSignedIn] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [conversations, setConversations] = useState<ConversationListItem[]>([]);
  const [openConversationId, setOpenConversationId] = useState<string | null>(null);
  const [composing, setComposing] = useState(false);
  const [messages, setMessages] = useState<TranscriptLine[]>([]);
  const [streaming, setStreaming] = useState('');
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const replyScroll = useRef<ScrollViewInstance>(null);

  if (!client) {
    return (
      <SafeAreaView style={styles.screen}>
        <Text>{MISSING_API_URL_MESSAGE}</Text>
      </SafeAreaView>
    );
  }

  async function login(): Promise<void> {
    if (!client || submitting) {
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await client.login({ email, password });
      setSignedIn(true);
      setConversations(newestFirst(await client.listConversations()));
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setSubmitting(false);
    }
  }

  async function openConversation(id: string): Promise<void> {
    if (!client || submitting) {
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const detail = await client.getConversation(id);
      setOpenConversationId(id);
      setComposing(false);
      setMessages(detail.messages.map(toLine));
      setStreaming('');
      setDraft('');
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setSubmitting(false);
    }
  }

  async function send(): Promise<void> {
    if (!client || submitting || draft.trim().length === 0) {
      return;
    }
    const content = draft;
    const currentId = openConversationId;
    setDraft('');
    setError(null);
    setStreaming('');
    setSubmitting(true);
    setMessages((current) => [
      ...current,
      { id: `${PENDING_USER_MESSAGE_ID}-${current.length}`, role: USER_ROLE, content },
    ]);
    let next = '';
    let savedId = currentId;
    try {
      const stream = currentId
        ? client.sendMessage(currentId, content)
        : client.createConversation(content);
      for await (const event of stream) {
        if (event.type === 'token') {
          next += event.content;
          setStreaming(next);
          replyScroll.current?.scrollToEnd({ animated: false });
        }
        if (event.type === 'error') {
          setError(event.message);
        }
        if (event.type === 'done') {
          savedId = event.conversationId;
        }
      }
      if (savedId) {
        const detail = await client.getConversation(savedId);
        setOpenConversationId(savedId);
        setComposing(false);
        setMessages(detail.messages.map(toLine));
        setStreaming('');
      }
      setConversations(newestFirst(await client.listConversations()));
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setSubmitting(false);
    }
  }

  function startNewChat(): void {
    setOpenConversationId(null);
    setComposing(true);
    setMessages([]);
    setStreaming('');
    setDraft('');
    setError(null);
  }

  function leaveConversation(): void {
    setOpenConversationId(null);
    setComposing(false);
    setMessages([]);
    setStreaming('');
    setDraft('');
    if (!client) {
      return;
    }
    void client
      .listConversations()
      .then((items) => setConversations(newestFirst(items)))
      .catch((caught: unknown) => setError(errorMessage(caught)));
  }

  function askDelete(id: string): void {
    Alert.alert(DELETE_CONVERSATION_TITLE, DELETE_CONVERSATION_MESSAGE, [
      { text: CANCEL_LABEL, style: ALERT_CANCEL },
      {
        text: DELETE_LABEL,
        style: ALERT_DESTRUCTIVE,
        onPress: () => {
          void removeConversation(id);
        },
      },
    ]);
  }

  async function removeConversation(id: string): Promise<void> {
    if (!client) {
      return;
    }
    setError(null);
    try {
      await client.deleteConversation(id);
      setConversations((current) => current.filter((item) => item.id !== id));
      if (openConversationId === id) {
        setOpenConversationId(null);
        setComposing(false);
        setMessages([]);
        setStreaming('');
        setDraft('');
      }
    } catch (caught) {
      setError(errorMessage(caught));
    }
  }

  const inConversation = composing || openConversationId !== null;

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView style={styles.screen} behavior="padding">
        <Text style={styles.title}>{TITLE}</Text>
        {signedIn ? (
          inConversation ? (
            <Chat
              messages={messages}
              streaming={streaming}
              draft={draft}
              error={error}
              submitting={submitting}
              canDelete={openConversationId !== null}
              replyScroll={replyScroll}
              onChangeDraft={setDraft}
              onSend={() => {
                void send();
              }}
              onBack={leaveConversation}
              onDelete={() => {
                if (openConversationId) {
                  askDelete(openConversationId);
                }
              }}
            />
          ) : (
            <ConversationList
              conversations={conversations}
              error={error}
              onOpen={(id) => {
                void openConversation(id);
              }}
              onDelete={askDelete}
              onNew={startNewChat}
            />
          )
        ) : (
          <Login
            email={email}
            password={password}
            error={error}
            submitting={submitting}
            onChangeEmail={setEmail}
            onChangePassword={setPassword}
            onLogin={() => {
              void login();
            }}
          />
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Login(props: {
  email: string;
  password: string;
  error: string | null;
  submitting: boolean;
  onChangeEmail: (value: string) => void;
  onChangePassword: (value: string) => void;
  onLogin: () => void;
}) {
  return (
    <View style={styles.form}>
      <TextInput
        value={props.email}
        onChangeText={props.onChangeEmail}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
        placeholder={EMAIL_LABEL}
        style={styles.field}
      />
      <TextInput
        value={props.password}
        onChangeText={props.onChangePassword}
        autoCapitalize="none"
        autoCorrect={false}
        secureTextEntry
        placeholder={PASSWORD_LABEL}
        style={styles.field}
      />
      {props.error ? <Text style={styles.error}>{props.error}</Text> : null}
      <Pressable disabled={props.submitting} onPress={props.onLogin} style={styles.button}>
        <Text>{props.submitting ? LOGGING_IN_LABEL : LOGIN_LABEL}</Text>
      </Pressable>
    </View>
  );
}

function ConversationList(props: {
  conversations: ConversationListItem[];
  error: string | null;
  onOpen: (id: string) => void;
  onDelete: (id: string) => void;
  onNew: () => void;
}) {
  return (
    <View style={styles.chat}>
      <Pressable onPress={props.onNew} style={styles.button}>
        <Text>{NEW_CHAT_LABEL}</Text>
      </Pressable>
      {props.error ? <Text style={styles.error}>{props.error}</Text> : null}
      <ScrollView style={styles.reply}>
        {props.conversations.map((conversation) => (
          <View key={conversation.id} style={styles.row}>
            <Pressable onPress={() => props.onOpen(conversation.id)} style={styles.rowTitle}>
              <Text>{conversationTitle(conversation.title)}</Text>
            </Pressable>
            <Pressable onPress={() => props.onDelete(conversation.id)} style={styles.button}>
              <Text>{DELETE_LABEL}</Text>
            </Pressable>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

function Chat(props: {
  messages: TranscriptLine[];
  streaming: string;
  draft: string;
  error: string | null;
  submitting: boolean;
  canDelete: boolean;
  replyScroll: RefObject<ScrollViewInstance | null>;
  onChangeDraft: (value: string) => void;
  onSend: () => void;
  onBack: () => void;
  onDelete: () => void;
}) {
  return (
    <View style={styles.chat}>
      <View style={styles.row}>
        <Pressable onPress={props.onBack} style={styles.button}>
          <Text>{BACK_LABEL}</Text>
        </Pressable>
        {props.canDelete ? (
          <Pressable onPress={props.onDelete} style={styles.button}>
            <Text>{DELETE_LABEL}</Text>
          </Pressable>
        ) : null}
      </View>
      <ScrollView
        ref={props.replyScroll}
        style={styles.reply}
        contentContainerStyle={styles.replyContent}
      >
        {props.messages.map((message) => (
          <Text key={message.id}>{`${message.role}: ${message.content}`}</Text>
        ))}
        {props.streaming.length > 0 ? <Text>{`${ASSISTANT_ROLE}: ${props.streaming}`}</Text> : null}
      </ScrollView>
      {props.error ? <Text style={styles.error}>{props.error}</Text> : null}
      <TextInput
        value={props.draft}
        onChangeText={props.onChangeDraft}
        placeholder={MESSAGE_LABEL}
        style={styles.field}
      />
      <Pressable
        disabled={props.submitting || props.draft.trim().length === 0}
        onPress={props.onSend}
        style={styles.button}
      >
        <Text>{props.submitting ? SENDING_LABEL : SEND_LABEL}</Text>
      </Pressable>
    </View>
  );
}

function conversationTitle(title: string | null): string {
  return title ?? NEW_CHAT_LABEL;
}

function newestFirst(items: ConversationListItem[]): ConversationListItem[] {
  return [...items].sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
}

function toLine(message: { id: string; role: string; content: string }): TranscriptLine {
  return { id: message.id, role: message.role, content: message.content };
}

function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message.length > 0) {
    return error.message;
  }
  return UNKNOWN_ERROR_MESSAGE;
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  title: {
    padding: SCREEN_PADDING,
  },
  form: {
    gap: FIELD_GAP,
    padding: SCREEN_PADDING,
  },
  chat: {
    flex: 1,
    gap: FIELD_GAP,
    padding: SCREEN_PADDING,
  },
  reply: {
    flex: 1,
  },
  replyContent: {
    flexGrow: 1,
    gap: FIELD_GAP,
  },
  row: {
    flexDirection: 'row',
    gap: FIELD_GAP,
    alignItems: 'center',
  },
  rowTitle: {
    flex: 1,
    borderColor: FIELD_BORDER_COLOR,
    borderWidth: 1,
    padding: FIELD_GAP,
  },
  field: {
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
