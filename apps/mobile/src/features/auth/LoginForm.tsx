import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import {
  EMAIL_LABEL,
  ERROR_COLOR,
  FIELD_BORDER_COLOR,
  FIELD_GAP,
  LOGGING_IN_LABEL,
  LOGIN_LABEL,
  PASSWORD_LABEL,
  SCREEN_PADDING,
} from '../../constants';
import { useLogin } from './useLogin';

type LoginFormProps = {
  onSignedIn: () => void;
};

export function LoginForm({ onSignedIn }: LoginFormProps) {
  const form = useLogin(onSignedIn);

  return (
    <View style={styles.form}>
      <TextInput
        value={form.email}
        onChangeText={form.setEmail}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
        placeholder={EMAIL_LABEL}
        style={styles.field}
      />
      <TextInput
        value={form.password}
        onChangeText={form.setPassword}
        autoCapitalize="none"
        autoCorrect={false}
        secureTextEntry
        placeholder={PASSWORD_LABEL}
        style={styles.field}
      />
      {form.error ? <Text style={styles.error}>{form.error}</Text> : null}
      <Pressable disabled={form.submitting} onPress={form.login} style={styles.button}>
        <Text>{form.submitting ? LOGGING_IN_LABEL : LOGIN_LABEL}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: FIELD_GAP,
    padding: SCREEN_PADDING,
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
