import { TextInput as NativeTextInput, type TextInputProps } from 'react-native';

export function TextInput(props: TextInputProps) {
  return (
    <NativeTextInput
      {...props}
      className="rounded-xl border border-line bg-surface px-4 py-3 text-body text-text placeholder:text-muted"
    />
  );
}
