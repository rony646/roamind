import { Pressable, View } from 'react-native';
import { Icon } from './Icon';
import { TextInput } from './TextInput';

const NOTHING = '';

type SearchFieldProps = {
  value: string;
  placeholder: string;
  clearLabel: string;
  onChange: (value: string) => void;
};

export function SearchField({ value, placeholder, clearLabel, onChange }: SearchFieldProps) {
  return (
    <View className="flex-row items-center rounded-xl bg-surface pl-3 pr-1">
      <Icon name="magnify" size="large" />
      <View className="flex-1">
        <TextInput
          variant="inline"
          value={value}
          onChangeText={onChange}
          placeholder={placeholder}
          accessibilityLabel={placeholder}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
        />
      </View>
      {value === NOTHING ? null : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={clearLabel}
          onPress={() => onChange(NOTHING)}
          className="h-9 w-9 items-center justify-center active:opacity-70"
        >
          <Icon name="close-circle" />
        </Pressable>
      )}
    </View>
  );
}
