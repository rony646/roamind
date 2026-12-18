import { View } from 'react-native';
import { AssistantIdentity } from './AssistantIdentity';
import { MarkdownContent } from './markdown/MarkdownContent';

type AssistantMessageProps = {
  content: string;
  streaming: boolean;
};

export function AssistantMessage({ content, streaming }: AssistantMessageProps) {
  return (
    <View className="gap-3 pt-1">
      <AssistantIdentity streaming={streaming} />
      <MarkdownContent markdown={content} streaming={streaming} />
    </View>
  );
}
