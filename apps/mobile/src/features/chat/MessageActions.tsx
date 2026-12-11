import { View } from 'react-native';
import { ActionChip } from '../../components/ui/ActionChip';
import { useCopyToClipboard } from '../../components/ui/useCopyToClipboard';
import { COPIED_LABEL, COPY_LABEL, REGENERATE_LABEL } from '../../constants';

type MessageActionsProps = {
  reply: string | null;
  canRegenerate: boolean;
  onRegenerate: () => void;
};

export function MessageActions({ reply, canRegenerate, onRegenerate }: MessageActionsProps) {
  const { copied, copy } = useCopyToClipboard();

  if (reply === null && !canRegenerate) {
    return null;
  }

  return (
    <View className="flex-row gap-2">
      {reply === null ? null : (
        <ActionChip
          icon={copied ? 'check' : 'content-copy'}
          label={copied ? COPIED_LABEL : COPY_LABEL}
          onPress={() => copy(reply)}
        />
      )}
      {canRegenerate ? (
        <ActionChip icon="refresh" label={REGENERATE_LABEL} onPress={onRegenerate} />
      ) : null}
    </View>
  );
}
