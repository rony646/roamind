import { Pressable, Text, View } from 'react-native';
import { Icon } from '../../components/ui/Icon';
import { SIGN_OUT_LABEL } from '../../constants';

type SignOutRowProps = {
  onPress: () => void;
};

export function SignOutRow({ onPress }: SignOutRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={SIGN_OUT_LABEL}
      onPress={onPress}
      className="flex-row items-center gap-3 rounded-xl border border-line bg-surface p-3 active:opacity-80"
    >
      <View className="h-9 w-9 items-center justify-center rounded-lg bg-danger/20">
        <Icon name="logout" className="text-danger" />
      </View>
      <Text className="flex-1 text-body text-text">{SIGN_OUT_LABEL}</Text>
      <Icon name="chevron-right" />
    </Pressable>
  );
}
