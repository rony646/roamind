import { MaterialCommunityIcons } from '@expo/vector-icons';
import { cssInterop } from 'nativewind';
import type { ComponentProps } from 'react';

cssInterop(MaterialCommunityIcons, {
  className: { target: 'style', nativeStyleToProp: { color: true } },
});

const SMALL = 16;
const MEDIUM = 18;
const LARGE = 22;

export type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];
export type IconSize = 'small' | 'medium' | 'large';

const sizes: Record<IconSize, number> = {
  small: SMALL,
  medium: MEDIUM,
  large: LARGE,
};

type IconProps = {
  name: IconName;
  size?: IconSize;
  className?: string;
};

export function Icon({ name, size = 'medium', className = 'text-muted' }: IconProps) {
  return <MaterialCommunityIcons name={name} size={sizes[size]} className={className} />;
}
