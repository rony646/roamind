import { Pressable, Text } from 'react-native';
import { Icon, type IconName } from './Icon';

type ButtonVariant = 'primary' | 'quiet';

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  icon?: IconName;
};

const variantClassNames: Record<ButtonVariant, string> = {
  primary: 'bg-accent',
  quiet: 'bg-surface',
};

export function Button({ label, onPress, variant = 'quiet', disabled = false, icon }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={`flex-row items-center justify-center gap-2 rounded-xl px-4 py-3 active:opacity-80 disabled:opacity-50 ${variantClassNames[variant]}`}
    >
      {icon ? <Icon name={icon} className="text-text" /> : null}
      <Text className="text-body font-semibold text-text">{label}</Text>
    </Pressable>
  );
}
