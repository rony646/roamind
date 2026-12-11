import type { ReactNode } from 'react';
import { Pressable, Text } from 'react-native';
import ReanimatedSwipeable, {
  type SwipeableMethods,
} from 'react-native-gesture-handler/ReanimatedSwipeable';
import type { SharedValue } from 'react-native-reanimated';
import { Icon } from './Icon';

type SwipeToDeleteProps = {
  label: string;
  onDelete: () => void;
  children: ReactNode;
};

export function SwipeToDelete({ label, onDelete, children }: SwipeToDeleteProps) {
  function renderDeleteAction(
    _progress: SharedValue<number>,
    _translation: SharedValue<number>,
    swipeable: SwipeableMethods,
  ) {
    function deleteRow(): void {
      swipeable.close();
      onDelete();
    }

    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={deleteRow}
        className="w-24 items-center justify-center gap-1 bg-danger active:opacity-80"
      >
        <Icon name="trash-can-outline" size="large" className="text-text" />
        <Text className="text-meta font-semibold text-text">{label}</Text>
      </Pressable>
    );
  }

  return (
    <ReanimatedSwipeable overshootRight={false} renderRightActions={renderDeleteAction}>
      {children}
    </ReanimatedSwipeable>
  );
}
