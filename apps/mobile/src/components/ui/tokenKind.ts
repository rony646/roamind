export type TokenKind =
  'keyword' | 'function' | 'string' | 'number' | 'type' | 'tag' | 'operator' | 'comment' | 'plain';

const KIND_BY_TYPE: Record<string, TokenKind> = {
  keyword: 'keyword',
  function: 'function',
  string: 'string',
  char: 'string',
  regex: 'string',
  'attr-value': 'string',
  inserted: 'string',
  number: 'number',
  boolean: 'number',
  constant: 'number',
  'attr-name': 'number',
  'class-name': 'type',
  'maybe-class-name': 'type',
  tag: 'tag',
  property: 'tag',
  symbol: 'tag',
  deleted: 'tag',
  operator: 'operator',
  builtin: 'operator',
  url: 'operator',
  comment: 'comment',
  prolog: 'comment',
  doctype: 'comment',
};

export function tokenKind(types: string[]): TokenKind {
  const match = types.findLast((type) => type in KIND_BY_TYPE);
  return match === undefined ? 'plain' : KIND_BY_TYPE[match];
}
