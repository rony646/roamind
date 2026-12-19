import type { ReactNode } from 'react';
import { Text, type TextStyle } from 'react-native';
import { Renderer } from 'react-native-marked';
import { CodeBlock } from '../../../components/ui/CodeBlock';

export class ChatRenderer extends Renderer {
  code(text: string, language?: string): ReactNode {
    return <CodeBlock key={this.getKey()} code={text} language={language || undefined} />;
  }

  codespan(text: string, styles?: TextStyle): ReactNode {
    return (
      <Text key={this.getKey()} selectable style={styles}>
        {text}
      </Text>
    );
  }
}
