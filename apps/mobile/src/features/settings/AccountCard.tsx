import { Text, View } from 'react-native';
import { Icon } from '../../components/ui/Icon';

type AccountCardProps = {
  name: string;
  email: string;
};

export function AccountCard({ name, email }: AccountCardProps) {
  return (
    <View className="flex-row items-center gap-3 rounded-xl border border-line bg-surface p-4">
      <View className="h-11 w-11 items-center justify-center rounded-full bg-line">
        <Icon name="account" size="large" />
      </View>
      <View className="flex-1">
        <Text className="text-body font-semibold text-text" numberOfLines={1}>
          {name}
        </Text>
        <Text className="text-meta text-muted" numberOfLines={1}>
          {email}
        </Text>
      </View>
    </View>
  );
}
