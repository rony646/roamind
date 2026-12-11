import { TextInput as NativeTextInput, type TextInputProps as NativeProps } from 'react-native';

type TextInputVariant = 'field' | 'bare';

type TextInputProps = NativeProps & {
  variant?: TextInputVariant;
};

const variantClassNames: Record<TextInputVariant, string> = {
  field: 'rounded-xl border border-line bg-surface px-4 py-3',
  bare: 'max-h-28 min-h-11 px-3 py-2.5',
};

export function TextInput({ variant = 'field', ...props }: TextInputProps) {
  return (
    <NativeTextInput
      {...props}
      className={`text-body text-text placeholder:text-muted ${variantClassNames[variant]}`}
    />
  );
}
