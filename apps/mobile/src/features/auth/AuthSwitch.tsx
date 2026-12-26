import { Pressable, Text } from 'react-native';

const HIT_SLOP = 8;

type AuthSwitchProps = {
  prompt: string;
  action: string;
  onPress: () => void;
};

export function AuthSwitch({ prompt, action, onPress }: AuthSwitchProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={action}
      onPress={onPress}
      hitSlop={HIT_SLOP}
      className="active:opacity-70"
    >
      <Text className="text-center text-body text-muted">
        {prompt} <Text className="font-semibold text-text">{action}</Text>
      </Text>
    </Pressable>
  );
}
