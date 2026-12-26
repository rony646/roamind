import type { Ref } from 'react';
import {
  TextInput as NativeTextInput,
  type TextInputInstance,
  type TextInputProps as NativeProps,
} from 'react-native';

type TextInputVariant = 'field' | 'bare' | 'inline' | 'area';

export type TextInputProps = NativeProps & {
  variant?: TextInputVariant;
  ref?: Ref<TextInputInstance>;
};

const variantClassNames: Record<TextInputVariant, string> = {
  field: 'text-field rounded-xl border border-line bg-surface px-4 py-3',
  bare: 'text-body max-h-28 min-h-11 px-3 py-2.5',
  inline: 'text-field h-11 px-3',
  area: 'text-body min-h-40 max-h-72 rounded-xl border border-line bg-background px-4 py-3',
};

export function TextInput({ variant = 'field', ...props }: TextInputProps) {
  return (
    <NativeTextInput
      {...props}
      className={`text-text placeholder:text-muted ${variantClassNames[variant]}`}
    />
  );
}
