import { MAX_SYSTEM_PROMPT_LENGTH } from '@roamind/shared';
import { describe, expect, it } from 'vitest';
import { canSavePrompt, isPromptTooLong, toPromptValue } from './promptDraft';

const LETTER = 'a';
const longest = LETTER.repeat(MAX_SYSTEM_PROMPT_LENGTH);
const tooLong = longest + LETTER;

describe('toPromptValue', () => {
  it('trims the prompt', () => {
    expect(toPromptValue('  Seja breve.  ')).toBe('Seja breve.');
  });

  it('turns an empty or blank prompt into null', () => {
    expect(toPromptValue('')).toBeNull();
    expect(toPromptValue('   \n ')).toBeNull();
  });
});

describe('isPromptTooLong', () => {
  it('allows the maximum length', () => {
    expect(isPromptTooLong(longest)).toBe(false);
  });

  it('rejects one character more', () => {
    expect(isPromptTooLong(tooLong)).toBe(true);
  });

  it('does not count surrounding spaces', () => {
    expect(isPromptTooLong(` ${longest} `)).toBe(false);
  });
});

describe('canSavePrompt', () => {
  it('allows saving a changed prompt', () => {
    expect(canSavePrompt('Seja breve.', null)).toBe(true);
    expect(canSavePrompt('Seja breve.', 'Seja formal.')).toBe(true);
  });

  it('allows clearing a saved prompt', () => {
    expect(canSavePrompt('', 'Seja breve.')).toBe(true);
  });

  it('blocks saving when nothing changed', () => {
    expect(canSavePrompt('Seja breve.', 'Seja breve.')).toBe(false);
    expect(canSavePrompt(' Seja breve. ', 'Seja breve.')).toBe(false);
    expect(canSavePrompt('', null)).toBe(false);
  });

  it('blocks saving a prompt that is too long', () => {
    expect(canSavePrompt(tooLong, null)).toBe(false);
  });
});
