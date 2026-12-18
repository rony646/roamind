import { ScrollView, Text, View } from 'react-native';
import { COPIED_LABEL, COPY_LABEL } from '../../constants';
import { ActionChip } from './ActionChip';
import { HighlightedCode } from './HighlightedCode';
import { Icon } from './Icon';
import { useCopyToClipboard } from './useCopyToClipboard';

type CodeBlockProps = {
  code: string;
  language?: string;
};

export function CodeBlock({ code, language }: CodeBlockProps) {
  const { copied, copy } = useCopyToClipboard();

  return (
    <View className="overflow-hidden rounded-lg bg-surface">
      <View className="flex-row items-center justify-between bg-line py-1.5 pl-3 pr-1.5">
        <View className="flex-row items-center gap-2">
          <Icon name="console" size="small" />
          <Text className="font-mono text-meta text-text">{language}</Text>
        </View>
        <ActionChip
          icon={copied ? 'check' : 'content-copy'}
          label={copied ? COPIED_LABEL : COPY_LABEL}
          onPress={() => copy(code)}
        />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="p-3">
        <HighlightedCode code={code} language={language} />
      </ScrollView>
    </View>
  );
}
