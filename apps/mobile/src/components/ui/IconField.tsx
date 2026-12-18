import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Icon, type IconName } from './Icon';
import { TextInput, type TextInputProps } from './TextInput';

type IconFieldProps = Omit<TextInputProps, 'variant'> & {
  icon: IconName;
  trailing?: ReactNode;
};

export function IconField({ icon, trailing, ...inputProps }: IconFieldProps) {
  return (
    <View className="flex-row items-center rounded-xl bg-surface pl-3 pr-1">
      <Icon name={icon} size="large" />
      <View className="flex-1">
        <TextInput variant="inline" {...inputProps} />
      </View>
      {trailing}
    </View>
  );
}
