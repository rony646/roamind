import type { LucideIcon } from 'lucide-react-native';
import ArrowUp from 'lucide-react-native/icons/arrow-up';
import Brain from 'lucide-react-native/icons/brain';
import Check from 'lucide-react-native/icons/check';
import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import CircleAlert from 'lucide-react-native/icons/circle-alert';
import CircleUserRound from 'lucide-react-native/icons/circle-user-round';
import CircleX from 'lucide-react-native/icons/circle-x';
import Copy from 'lucide-react-native/icons/copy';
import Eye from 'lucide-react-native/icons/eye';
import EyeOff from 'lucide-react-native/icons/eye-off';
import Lock from 'lucide-react-native/icons/lock';
import LogOut from 'lucide-react-native/icons/log-out';
import Mail from 'lucide-react-native/icons/mail';
import MessageSquareText from 'lucide-react-native/icons/message-square-text';
import Plus from 'lucide-react-native/icons/plus';
import RefreshCw from 'lucide-react-native/icons/refresh-cw';
import Search from 'lucide-react-native/icons/search';
import Settings from 'lucide-react-native/icons/settings';
import Square from 'lucide-react-native/icons/square';
import SquarePen from 'lucide-react-native/icons/square-pen';
import Terminal from 'lucide-react-native/icons/terminal';
import Trash2 from 'lucide-react-native/icons/trash-2';
import User from 'lucide-react-native/icons/user';
import { cssInterop } from 'nativewind';

const glyphs = {
  account: CircleUserRound,
  'account-outline': User,
  'alert-circle-outline': CircleAlert,
  'arrow-up': ArrowUp,
  brain: Brain,
  check: Check,
  'chevron-left': ChevronLeft,
  'chevron-right': ChevronRight,
  'close-circle': CircleX,
  cog: Settings,
  console: Terminal,
  'content-copy': Copy,
  'email-outline': Mail,
  'eye-off-outline': EyeOff,
  'eye-outline': Eye,
  'lock-outline': Lock,
  logout: LogOut,
  magnify: Search,
  'message-text-outline': MessageSquareText,
  plus: Plus,
  refresh: RefreshCw,
  'square-edit-outline': SquarePen,
  stop: Square,
  'trash-can-outline': Trash2,
} satisfies Record<string, LucideIcon>;

for (const glyph of Object.values(glyphs)) {
  cssInterop(glyph, {
    className: { target: 'style', nativeStyleToProp: { color: true } },
  });
}

const SMALL = 16;
const MEDIUM = 18;
const LARGE = 22;
const STROKE_WIDTH = 2;

export type IconName = keyof typeof glyphs;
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
  const Glyph = glyphs[name];
  return <Glyph size={sizes[size]} strokeWidth={STROKE_WIDTH} className={className} />;
}
