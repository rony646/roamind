import { Text, View } from 'react-native';
import { Icon } from './Icon';

type FormErrorProps = {
  message: string;
};

export function FormError({ message }: FormErrorProps) {
  return (
    <View accessibilityRole="alert" className="flex-row items-center gap-2 px-1">
      <Icon name="alert-circle-outline" className="text-error" />
      <Text className="flex-1 text-meta text-error">{message}</Text>
    </View>
  );
}
