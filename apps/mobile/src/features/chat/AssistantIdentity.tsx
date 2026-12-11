import { Text, View } from 'react-native';
import { Icon } from '../../components/ui/Icon';
import { StreamingIndicator } from '../../components/ui/StreamingIndicator';
import { GENERATING_LABEL, TITLE } from '../../constants';

type AssistantIdentityProps = {
  streaming: boolean;
};

export function AssistantIdentity({ streaming }: AssistantIdentityProps) {
  return (
    <View className="flex-row items-center gap-2">
      <View className="h-6 w-6 items-center justify-center rounded-full bg-surface">
        <Icon name="brain" size="small" className="text-text" />
      </View>
      <Text className="text-meta font-semibold text-text">{TITLE}</Text>
      {streaming ? (
        <View className="flex-row items-center gap-1.5 rounded-full bg-surface px-2 py-0.5">
          <StreamingIndicator />
          <Text className="text-meta text-muted">{GENERATING_LABEL}</Text>
        </View>
      ) : null}
    </View>
  );
}
