import { Fragment } from 'react';
import { Text } from 'react-native';
import { Prism, useTokenize } from 'prism-react-renderer';
import { tokenKind, type TokenKind } from './tokenKind';

type HighlightedCodeProps = {
  code: string;
  language?: string;
};

const LINE_BREAK = '\n';
const PLAIN_LANGUAGE = 'plain';

const kindClassNames: Record<TokenKind, string> = {
  keyword: 'text-code-keyword',
  function: 'text-code-function',
  string: 'text-code-string',
  number: 'text-code-number',
  type: 'text-code-type',
  tag: 'text-code-tag',
  operator: 'text-code-operator',
  comment: 'italic text-code-comment',
  plain: '',
};

export function HighlightedCode({ code, language }: HighlightedCodeProps) {
  const name = language?.toLowerCase() ?? PLAIN_LANGUAGE;
  const lines = useTokenize({ prism: Prism, code, grammar: Prism.languages[name], language: name });

  return (
    <Text selectable className="font-mono text-meta leading-5 text-code-plain">
      {lines.map((line, lineIndex) => (
        <Fragment key={lineIndex}>
          {lineIndex > 0 ? LINE_BREAK : null}
          {line.map((token, tokenIndex) => (
            <Text key={tokenIndex} className={kindClassNames[tokenKind(token.types)]}>
              {token.content}
            </Text>
          ))}
        </Fragment>
      ))}
    </Text>
  );
}
