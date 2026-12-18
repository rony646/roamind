import { useRef } from 'react';
import { Text, View, type TextInputInstance } from 'react-native';
import { Button } from '../../components/ui/Button';
import { IconField } from '../../components/ui/IconField';
import { EMAIL_LABEL, LOGGING_IN_LABEL, LOGIN_LABEL } from '../../constants';
import { PasswordField } from './PasswordField';
import { useLogin } from './useLogin';

type LoginFormProps = {
  onSignedIn: () => void;
};

export function LoginForm({ onSignedIn }: LoginFormProps) {
  const form = useLogin(onSignedIn);
  const passwordRef = useRef<TextInputInstance>(null);

  return (
    <View className="w-full gap-3">
      <IconField
        icon="email-outline"
        value={form.email}
        onChangeText={form.setEmail}
        onSubmitEditing={() => passwordRef.current?.focus()}
        placeholder={EMAIL_LABEL}
        accessibilityLabel={EMAIL_LABEL}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        keyboardType="email-address"
        returnKeyType="next"
        submitBehavior="submit"
      />
      <PasswordField
        ref={passwordRef}
        value={form.password}
        onChange={form.setPassword}
        onSubmit={form.login}
      />
      {form.error ? (
        <Text accessibilityRole="alert" className="text-meta text-muted">
          {form.error}
        </Text>
      ) : null}
      <View className="pt-2">
        <Button
          label={form.submitting ? LOGGING_IN_LABEL : LOGIN_LABEL}
          variant="primary"
          disabled={!form.canSubmit}
          onPress={form.login}
        />
      </View>
    </View>
  );
}
