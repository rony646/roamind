import * as Clipboard from 'expo-clipboard';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { COPIED_LABEL, COPY_FEEDBACK_MS, COPY_LABEL } from '../../constants';

type CodeBlockProps = {
  code: string;
  language?: string;
};

export function CodeBlock({ code, language }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) {
      return;
    }
    const timer = setTimeout(() => setCopied(false), COPY_FEEDBACK_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy(): Promise<void> {
    await Clipboard.setStringAsync(code);
    setCopied(true);
  }

  return (
    <View className="overflow-hidden rounded-lg bg-surface">
      <View className="flex-row items-center justify-between border-b border-line px-3 py-2">
        <Text className="font-mono text-meta text-muted">{language}</Text>
        <Pressable accessibilityRole="button" onPress={() => void copy()} className="px-2 py-1">
          <Text className="text-meta text-muted">{copied ? COPIED_LABEL : COPY_LABEL}</Text>
        </Pressable>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="p-3">
        <Text selectable className="font-mono text-meta leading-5 text-text">
          {code}
        </Text>
      </ScrollView>
    </View>
  );
}
