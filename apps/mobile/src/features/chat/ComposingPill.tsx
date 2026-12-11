import { Text, View } from 'react-native';
import { StreamingIndicator } from '../../components/ui/StreamingIndicator';
import { COMPOSING_LABEL } from '../../constants';

export function ComposingPill() {
  return (
    <View className="mb-2 flex-row items-center gap-2 self-center rounded-full bg-surface px-3 py-1">
      <StreamingIndicator />
      <Text className="text-meta text-text">{COMPOSING_LABEL}</Text>
    </View>
  );
}
