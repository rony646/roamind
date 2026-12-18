import { FieldAction } from './FieldAction';
import { IconField } from './IconField';

const NOTHING = '';

type SearchFieldProps = {
  value: string;
  placeholder: string;
  clearLabel: string;
  onChange: (value: string) => void;
};

export function SearchField({ value, placeholder, clearLabel, onChange }: SearchFieldProps) {
  return (
    <IconField
      icon="magnify"
      value={value}
      onChangeText={onChange}
      placeholder={placeholder}
      accessibilityLabel={placeholder}
      autoCapitalize="none"
      autoCorrect={false}
      returnKeyType="search"
      trailing={
        value === NOTHING ? null : (
          <FieldAction icon="close-circle" label={clearLabel} onPress={() => onChange(NOTHING)} />
        )
      }
    />
  );
}
