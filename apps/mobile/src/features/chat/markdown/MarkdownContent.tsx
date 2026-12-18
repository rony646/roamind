import { useMemo } from 'react';
import { View } from 'react-native';
import { useMarkdown } from 'react-native-marked';
import { ChatRenderer } from './ChatRenderer';
import { closeOpenMarkers } from './closeOpenMarkers';
import { MARKDOWN_STYLES } from './markdownStyles';

type MarkdownContentProps = {
  markdown: string;
  streaming: boolean;
};

export function MarkdownContent({ markdown, streaming }: MarkdownContentProps) {
  const renderer = useMemo(() => new ChatRenderer(), []);
  const elements = useMarkdown(streaming ? closeOpenMarkers(markdown) : markdown, {
    renderer,
    styles: MARKDOWN_STYLES,
  });

  return <View className="gap-3">{elements}</View>;
}
