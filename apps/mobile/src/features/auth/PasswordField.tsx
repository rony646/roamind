import { useState, type Ref } from 'react';
import type { ReturnKeyTypeOptions, TextInputInstance } from 'react-native';
import { FieldAction } from '../../components/ui/FieldAction';
import { IconField } from '../../components/ui/IconField';
import { HIDE_PASSWORD_LABEL, PASSWORD_LABEL, SHOW_PASSWORD_LABEL } from '../../constants';

type PasswordFieldProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  ref?: Ref<TextInputInstance>;
  label?: string;
  isNew?: boolean;
  returnKeyType?: ReturnKeyTypeOptions;
};

export function PasswordField({
  value,
  onChange,
  onSubmit,
  ref,
  label = PASSWORD_LABEL,
  isNew = false,
  returnKeyType = 'go',
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <IconField
      ref={ref}
      icon="lock-outline"
      value={value}
      onChangeText={onChange}
      onSubmitEditing={onSubmit}
      placeholder={label}
      accessibilityLabel={label}
      autoCapitalize="none"
      autoCorrect={false}
      autoComplete={isNew ? 'new-password' : 'current-password'}
      textContentType={isNew ? 'newPassword' : 'password'}
      secureTextEntry={!visible}
      returnKeyType={returnKeyType}
      submitBehavior={returnKeyType === 'go' ? 'blurAndSubmit' : 'submit'}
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
