import { describe, expect, it } from 'vitest';
import { tokenKind } from './tokenKind';

describe('tokenKind', () => {
  it('maps prism token types to a color kind', () => {
    expect(tokenKind(['keyword'])).toBe('keyword');
    expect(tokenKind(['function'])).toBe('function');
    expect(tokenKind(['string'])).toBe('string');
    expect(tokenKind(['number'])).toBe('number');
    expect(tokenKind(['boolean'])).toBe('number');
    expect(tokenKind(['class-name'])).toBe('type');
    expect(tokenKind(['tag'])).toBe('tag');
    expect(tokenKind(['operator'])).toBe('operator');
    expect(tokenKind(['comment'])).toBe('comment');
  });

  it('uses the most specific known type', () => {
    expect(tokenKind(['template-string', 'string'])).toBe('string');
    expect(tokenKind(['function', 'punctuation'])).toBe('function');
  });

  it('falls back to plain', () => {
    expect(tokenKind(['plain'])).toBe('plain');
    expect(tokenKind(['punctuation'])).toBe('plain');
    expect(tokenKind([])).toBe('plain');
  });
});
