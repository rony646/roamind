import { useRef, useState, type RefObject } from 'react';
import {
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
  EMAIL_LABEL,
  ERROR_COLOR,
  FIELD_BORDER_COLOR,
  FIELD_GAP,
  LOGIN_LABEL,
  LOGGING_IN_LABEL,
  MESSAGE_LABEL,
  MISSING_API_URL_MESSAGE,
  PASSWORD_LABEL,
  SCREEN_PADDING,
  SEND_LABEL,
  SENDING_LABEL,
  TITLE,
  UNKNOWN_ERROR_MESSAGE,
} from '../constants';

const apiUrl = readApiUrl();
const client = apiUrl ? createApiClient(apiUrl) : null;

export default function HomeScreen() {
  const [signedIn, setSignedIn] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [draft, setDraft] = useState('');
  const [reply, setReply] = useState('');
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
    setError(null);
    setReply('');
    setSubmitting(true);
    let next = '';
    try {
      for await (const event of client.createConversation(draft)) {
        if (event.type === 'token') {
          next += event.content;
          setReply(next);
          replyScroll.current?.scrollToEnd({ animated: false });
        }
        if (event.type === 'error') {
          setError(event.message);
        }
      }
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView style={styles.screen} behavior="padding">
        <Text style={styles.title}>{TITLE}</Text>
        {signedIn ? (
          <Chat
            draft={draft}
            reply={reply}
            error={error}
            submitting={submitting}
            replyScroll={replyScroll}
            onChangeDraft={setDraft}
            onSend={() => {
              void send();
            }}
          />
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

function Chat(props: {
  draft: string;
  reply: string;
  error: string | null;
  submitting: boolean;
  replyScroll: RefObject<ScrollViewInstance | null>;
  onChangeDraft: (value: string) => void;
  onSend: () => void;
}) {
  return (
    <View style={styles.chat}>
      <ScrollView
        ref={props.replyScroll}
        style={styles.reply}
        contentContainerStyle={styles.replyContent}
      >
        <Text>{props.reply}</Text>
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
