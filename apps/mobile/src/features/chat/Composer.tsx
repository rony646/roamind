import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Icon } from '../../components/ui/Icon';
import { TextInput } from '../../components/ui/TextInput';
import { MESSAGE_LABEL, SEND_LABEL, STOP_LABEL } from '../../constants';
import { COLORS } from '../../theme/colors';
import { ComposingPill } from './ComposingPill';

const GLOW_RADIUS = 12;
const FOCUS_GLOW = { boxShadow: `0 0 ${GLOW_RADIUS}px ${COLORS.accent}` };

type ComposerProps = {
  streaming: boolean;
  onSend: (content: string) => void;
  onStop: () => void;
};

export function Composer({ streaming, onSend, onStop }: ComposerProps) {
  const [draft, setDraft] = useState('');
  const [sentCount, setSentCount] = useState(0);
  const [focused, setFocused] = useState(false);
  const canSend = draft.trim().length > 0;
  const active = streaming || canSend;
  const highlighted = focused && !streaming;

  function press(): void {
    if (streaming) {
      onStop();
      return;
    }
    if (canSend) {
      onSend(draft);
      setDraft('');
      setSentCount((count) => count + 1);
      setFocused(false);
    }
  }

  return (
    <View className="px-4 pb-2 pt-1">
      {streaming ? <ComposingPill /> : null}
      <View
        className={`flex-row items-end gap-2 rounded-xl border bg-surface p-2 ${highlighted ? 'border-accent' : 'border-line'}`}
        style={highlighted ? FOCUS_GLOW : undefined}
      >
        <View className="min-h-11 flex-1 justify-center">
          <TextInput
            key={sentCount}
            variant="bare"
            value={draft}
            onChangeText={setDraft}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder={MESSAGE_LABEL}
            accessibilityLabel={MESSAGE_LABEL}
            multiline
          />
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={streaming ? STOP_LABEL : SEND_LABEL}
          accessibilityState={{ disabled: !active }}
          disabled={!active}
          onPress={press}
          className={`h-11 w-11 items-center justify-center rounded-xl active:opacity-80 ${active ? (streaming ? 'bg-danger' : 'bg-accent') : 'bg-line'}`}
        >
          <Icon
            name={streaming ? 'stop' : 'arrow-up'}
            size="large"
            className={active ? 'text-text' : 'text-muted'}
          />
        </Pressable>
      </View>
    </View>
  );
}
