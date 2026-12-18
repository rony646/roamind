import { Pressable } from 'react-native';
import { Icon, type IconName } from './Icon';

type FieldActionProps = {
  icon: IconName;
  label: string;
  onPress: () => void;
};

export function FieldAction({ icon, label, onPress }: FieldActionProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="h-9 w-9 items-center justify-center active:opacity-70"
    >
      <Icon name={icon} />
    </Pressable>
  );
}
