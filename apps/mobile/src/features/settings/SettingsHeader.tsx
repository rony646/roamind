import { Text, View } from 'react-native';
import { IconButton } from '../../components/ui/IconButton';
import { BACK_LABEL, SETTINGS_LABEL } from '../../constants';

type SettingsHeaderProps = {
  onBack: () => void;
};

export function SettingsHeader({ onBack }: SettingsHeaderProps) {
  return (
    <View className="h-14 flex-row items-center gap-2 px-2">
      <IconButton icon="chevron-left" label={BACK_LABEL} onPress={onBack} />
      <Text className="text-body font-semibold tracking-tight text-text">{SETTINGS_LABEL}</Text>
    </View>
  );
}
