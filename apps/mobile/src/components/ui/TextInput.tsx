import type { Ref } from 'react';
import {
  TextInput as NativeTextInput,
  type TextInputInstance,
  type TextInputProps as NativeProps,
  type TextStyle,
} from 'react-native';
import { LINE_HEIGHT } from '../../theme/typography';

const CONTROL_HEIGHT = 44;
const VERTICAL_SIDES = 2;
const BARE_PADDING_Y = (CONTROL_HEIGHT - LINE_HEIGHT.body) / VERTICAL_SIDES;

const bareStyle: TextStyle = {
  paddingTop: BARE_PADDING_Y,
  paddingBottom: BARE_PADDING_Y,
  textAlignVertical: 'center',
};

type TextInputVariant = 'field' | 'bare' | 'inline' | 'area';

export type TextInputProps = NativeProps & {
  variant?: TextInputVariant;
  ref?: Ref<TextInputInstance>;
};

const variantClassNames: Record<TextInputVariant, string> = {
  field: 'text-field rounded-xl border border-line bg-surface px-4 py-3',
  bare: 'text-body max-h-28 min-h-11 px-3',
  inline: 'text-field h-11 px-3',
  area: 'text-body min-h-40 max-h-72 rounded-xl border border-line bg-background px-4 py-3',
};

export function TextInput({ variant = 'field', style, ...props }: TextInputProps) {
  return (
    <NativeTextInput
      {...props}
      className={`text-text placeholder:text-muted ${variantClassNames[variant]}`}
      style={[variant === 'bare' ? bareStyle : undefined, style]}
    />
  );
}
