import { describe, expect, it } from 'vitest';
import { MESSAGE_ROLE_SYSTEM, MESSAGE_ROLE_USER } from './conversations.constants.js';
import { chooseSystemPrompt, ROAMIND_SYSTEM_PROMPT, withSystemPrompt } from './system-prompt.js';

const CONVERSATION_PROMPT = 'Act as an English teacher.';
const ACCOUNT_PROMPT = 'Answer in Portuguese.';
const CONTENT = 'Hello';

describe('chooseSystemPrompt', () => {
  it('uses the conversation prompt over the account prompt', () => {
    expect(chooseSystemPrompt(CONVERSATION_PROMPT, ACCOUNT_PROMPT)).toBe(CONVERSATION_PROMPT);
  });

  it('falls back to the account prompt when the conversation has none', () => {
    expect(chooseSystemPrompt(null, ACCOUNT_PROMPT)).toBe(ACCOUNT_PROMPT);
  });

  it('falls back to the Roamind prompt when neither is set', () => {
    expect(chooseSystemPrompt(null, null)).toBe(ROAMIND_SYSTEM_PROMPT);
  });
});

describe('withSystemPrompt', () => {
  it('puts one system message before the history', () => {
    const history = [{ role: MESSAGE_ROLE_USER, content: CONTENT }] as const;

    expect(withSystemPrompt([...history], ACCOUNT_PROMPT)).toEqual([
      { role: MESSAGE_ROLE_SYSTEM, content: ACCOUNT_PROMPT },
      ...history,
    ]);
  });
});
