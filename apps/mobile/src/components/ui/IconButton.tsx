import { Pressable } from 'react-native';
import { Icon, type IconName } from './Icon';

type IconButtonVariant = 'plain' | 'danger';

type IconButtonClassNames = {
  button: string;
  icon: string;
};

const variantClassNames: Record<IconButtonVariant, IconButtonClassNames> = {
  plain: { button: '', icon: 'text-muted' },
  danger: { button: '', icon: 'text-danger' },
};

type IconButtonProps = {
  icon: IconName;
  label: string;
  onPress: () => void;
  variant?: IconButtonVariant;
};

export function IconButton({ icon, label, onPress, variant = 'plain' }: IconButtonProps) {
  const classNames = variantClassNames[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className={`h-11 w-11 items-center justify-center rounded-full active:opacity-70 ${classNames.button}`}
    >
      <Icon name={icon} size="large" className={classNames.icon} />
    </Pressable>
  );
}
