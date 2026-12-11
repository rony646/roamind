import { View } from 'react-native';
import { CodeBlock } from '../../components/ui/CodeBlock';
import { MessageBubble } from '../../components/ui/MessageBubble';
import { ASSISTANT_ROLE } from '../../constants';
import { AssistantIdentity } from './AssistantIdentity';
import { splitMessage, TEXT_SEGMENT } from './splitMessage';

type AssistantMessageProps = {
  content: string;
  streaming: boolean;
};

export function AssistantMessage({ content, streaming }: AssistantMessageProps) {
  return (
    <View className="gap-3 pt-1">
      <AssistantIdentity streaming={streaming} />
      {splitMessage(content).map((segment, index) =>
        segment.kind === TEXT_SEGMENT ? (
          <MessageBubble key={index} role={ASSISTANT_ROLE} content={segment.text} />
        ) : (
          <CodeBlock key={index} code={segment.code} language={segment.language} />
        ),
      )}
    </View>
  );
}
