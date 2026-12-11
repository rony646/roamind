import { Pressable, Text } from 'react-native';
import { Icon, type IconName } from './Icon';

type ActionChipProps = {
  icon: IconName;
  label: string;
  onPress: () => void;
};

export function ActionChip({ icon, label, onPress }: ActionChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className="flex-row items-center gap-1.5 rounded-lg bg-surface px-3 py-1.5 active:opacity-70"
    >
      <Icon name={icon} size="small" />
      <Text className="text-meta text-muted">{label}</Text>
    </Pressable>
  );
}
