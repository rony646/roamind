import { View } from 'react-native';

export function Logo() {
  return (
    <View className="h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface">
      <View className="absolute left-[7px] h-3 w-3 rounded-full border border-muted" />
      <View className="absolute right-[7px] h-3 w-3 rounded-full border border-text" />
      <View className="h-1 w-1 rounded-full bg-text" />
    </View>
  );
}
