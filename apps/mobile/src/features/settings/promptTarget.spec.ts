import { describe, expect, it } from 'vitest';
import {
  ACCOUNT_PROMPT_HINT,
  ACCOUNT_PROMPT_LABEL,
  CONVERSATION_PROMPT_HINT,
  CONVERSATION_PROMPT_LABEL,
} from '../../constants';
import { promptCopy, promptTarget } from './promptTarget';

describe('promptTarget', () => {
  it('edits the account prompt without a conversation', () => {
    expect(promptTarget(null)).toEqual({ kind: 'account' });
  });

  it('edits the conversation prompt when a conversation is given', () => {
    expect(promptTarget('c1')).toEqual({ kind: 'conversation', conversationId: 'c1' });
  });
});

describe('promptCopy', () => {
  it('names the account prompt', () => {
    expect(promptCopy({ kind: 'account' })).toEqual({
      label: ACCOUNT_PROMPT_LABEL,
      hint: ACCOUNT_PROMPT_HINT,
    });
  });

  it('names the conversation prompt', () => {
    expect(promptCopy({ kind: 'conversation', conversationId: 'c1' })).toEqual({
      label: CONVERSATION_PROMPT_LABEL,
      hint: CONVERSATION_PROMPT_HINT,
    });
  });
});
