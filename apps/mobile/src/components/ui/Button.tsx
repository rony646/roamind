import { Pressable, Text } from 'react-native';

type ButtonVariant = 'primary' | 'quiet';

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
};

const variantClassNames: Record<ButtonVariant, string> = {
  primary: 'bg-accent',
  quiet: 'bg-surface',
};

export function Button({ label, onPress, variant = 'quiet', disabled = false }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={`items-center justify-center rounded-xl px-4 py-3 active:opacity-80 disabled:opacity-50 ${variantClassNames[variant]}`}
    >
      <Text className="text-body font-semibold text-text">{label}</Text>
    </Pressable>
  );
}
