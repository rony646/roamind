import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Icon } from '../../components/ui/Icon';
import { TextInput } from '../../components/ui/TextInput';
import { MESSAGE_LABEL, SEND_LABEL, STOP_LABEL } from '../../constants';
import { ComposingPill } from './ComposingPill';

type ComposerProps = {
  streaming: boolean;
  onSend: (content: string) => void;
  onStop: () => void;
};

export function Composer({ streaming, onSend, onStop }: ComposerProps) {
  const [draft, setDraft] = useState('');
  const [sentCount, setSentCount] = useState(0);
  const canSend = draft.trim().length > 0;
  const active = streaming || canSend;

  function press(): void {
    if (streaming) {
      onStop();
      return;
    }
    if (canSend) {
      onSend(draft);
      setDraft('');
      setSentCount((count) => count + 1);
    }
  }

  return (
    <View className="px-4 pb-2 pt-1">
      {streaming ? <ComposingPill /> : null}
      <View className="flex-row items-end gap-2 rounded-xl border border-line bg-surface p-2">
        <View className="flex-1">
          <TextInput
            key={sentCount}
            autoFocus={sentCount > 0}
            variant="bare"
            value={draft}
            onChangeText={setDraft}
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
