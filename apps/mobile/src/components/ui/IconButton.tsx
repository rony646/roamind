import { Pressable } from 'react-native';
import { Icon, type IconName } from './Icon';

type IconButtonProps = {
  icon: IconName;
  label: string;
  onPress: () => void;
};

export function IconButton({ icon, label, onPress }: IconButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="h-11 w-11 items-center justify-center rounded-full active:opacity-70"
    >
      <Icon name={icon} size="large" />
    </Pressable>
  );
}
