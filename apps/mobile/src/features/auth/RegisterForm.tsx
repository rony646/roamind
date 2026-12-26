import { useRef } from 'react';
import { Text, View, type TextInputInstance } from 'react-native';
import { Button } from '../../components/ui/Button';
import { IconField } from '../../components/ui/IconField';
import {
  CONFIRM_PASSWORD_LABEL,
  EMAIL_LABEL,
  NAME_LABEL,
  REGISTERING_LABEL,
  REGISTER_LABEL,
} from '../../constants';
import { PasswordField } from './PasswordField';
import { useRegister } from './useRegister';

type RegisterFormProps = {
  onSignedIn: () => void;
};

export function RegisterForm({ onSignedIn }: RegisterFormProps) {
  const form = useRegister(onSignedIn);
  const emailRef = useRef<TextInputInstance>(null);
  const passwordRef = useRef<TextInputInstance>(null);
  const confirmationRef = useRef<TextInputInstance>(null);

  return (
    <View className="w-full gap-3">
      <IconField
        icon="account-outline"
        value={form.name}
        onChangeText={form.setName}
        onSubmitEditing={() => emailRef.current?.focus()}
        placeholder={NAME_LABEL}
        accessibilityLabel={NAME_LABEL}
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
        returnKeyType="next"
        submitBehavior="submit"
      />
      <IconField
        ref={emailRef}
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
        isNew
        returnKeyType="next"
        value={form.password}
        onChange={form.setPassword}
        onSubmit={() => confirmationRef.current?.focus()}
      />
      <PasswordField
        ref={confirmationRef}
        isNew
        label={CONFIRM_PASSWORD_LABEL}
        value={form.confirmation}
        onChange={form.setConfirmation}
        onSubmit={form.register}
      />
      {form.error ? (
        <Text accessibilityRole="alert" className="text-meta text-muted">
          {form.error}
        </Text>
      ) : null}
      <View className="pt-2">
        <Button
          label={form.submitting ? REGISTERING_LABEL : REGISTER_LABEL}
          variant="primary"
          disabled={!form.canSubmit}
          onPress={form.register}
        />
      </View>
    </View>
  );
}
