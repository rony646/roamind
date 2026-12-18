import { useState, type Ref } from 'react';
import type { TextInputInstance } from 'react-native';
import { FieldAction } from '../../components/ui/FieldAction';
import { IconField } from '../../components/ui/IconField';
import { HIDE_PASSWORD_LABEL, PASSWORD_LABEL, SHOW_PASSWORD_LABEL } from '../../constants';

type PasswordFieldProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  ref?: Ref<TextInputInstance>;
};

export function PasswordField({ value, onChange, onSubmit, ref }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <IconField
      ref={ref}
      icon="lock-outline"
      value={value}
      onChangeText={onChange}
      onSubmitEditing={onSubmit}
      placeholder={PASSWORD_LABEL}
      accessibilityLabel={PASSWORD_LABEL}
      autoCapitalize="none"
      autoCorrect={false}
      autoComplete="current-password"
      textContentType="password"
      secureTextEntry={!visible}
      returnKeyType="go"
      trailing={
        <FieldAction
          icon={visible ? 'eye-off-outline' : 'eye-outline'}
          label={visible ? HIDE_PASSWORD_LABEL : SHOW_PASSWORD_LABEL}
          onPress={() => setVisible((current) => !current)}
        />
      }
    />
  );
}
