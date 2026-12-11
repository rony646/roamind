import { MAX_TITLE_LENGTH } from '@roamind/shared';
import { describe, expect, it } from 'vitest';
import type { LLMMessage } from '../llm/llm-provider.js';
import {
  cleanTitle,
  TITLE_SOURCE_MAX_LENGTH,
  titleExchange,
  titleMessages,
} from './conversation-title.js';
import {
  MESSAGE_ROLE_ASSISTANT,
  MESSAGE_ROLE_SYSTEM,
  MESSAGE_ROLE_USER,
} from './conversations.constants.js';

const FIRST_QUESTION = 'How do plants make food?';
const FIRST_ANSWER = 'Through photosynthesis.';
const LATER_QUESTION = 'And at night?';
const REPLY = 'They use stored sugar.';
const TITLE = 'How plants make food';
const LONG_TEXT_LENGTH = 5000;

describe('titleExchange', () => {
  it('uses the first question and the reply when there is no earlier answer', () => {
    const history: LLMMessage[] = [{ role: MESSAGE_ROLE_USER, content: FIRST_QUESTION }];

    expect(titleExchange(history, REPLY)).toEqual({ question: FIRST_QUESTION, answer: REPLY });
  });

  it('uses the first question and the first answer of a longer conversation', () => {
    const history: LLMMessage[] = [
      { role: MESSAGE_ROLE_USER, content: FIRST_QUESTION },
      { role: MESSAGE_ROLE_ASSISTANT, content: FIRST_ANSWER },
      { role: MESSAGE_ROLE_USER, content: LATER_QUESTION },
    ];

    expect(titleExchange(history, REPLY)).toEqual({
      question: FIRST_QUESTION,
      answer: FIRST_ANSWER,
    });
  });

  it('returns null when there is no user message', () => {
    expect(titleExchange([], REPLY)).toBeNull();
  });
});

describe('titleMessages', () => {
  it('sends an instruction and only the exchange, each cut to the source limit', () => {
    const long = 'a'.repeat(LONG_TEXT_LENGTH);

    const messages = titleMessages({ question: long, answer: long });

    expect(messages.map((message) => message.role)).toEqual([
      MESSAGE_ROLE_SYSTEM,
      MESSAGE_ROLE_USER,
    ]);
    expect(messages[1]?.content).toContain('a'.repeat(TITLE_SOURCE_MAX_LENGTH));
    expect(messages[1]?.content).not.toContain('a'.repeat(TITLE_SOURCE_MAX_LENGTH + 1));
  });
});

describe('cleanTitle', () => {
  it.each([
    [TITLE, TITLE],
    [`"${TITLE}"`, TITLE],
    [`Title: ${TITLE}.`, TITLE],
    [`\n  **${TITLE}**\nSome explanation`, TITLE],
  ])('cleans %j', (raw, expected) => {
    expect(cleanTitle(raw)).toBe(expected);
  });

  it('cuts the title to the maximum length', () => {
    const title = cleanTitle('word '.repeat(MAX_TITLE_LENGTH));

    expect(title?.length).toBeLessThanOrEqual(MAX_TITLE_LENGTH);
  });

  it('returns null when nothing is left', () => {
    expect(cleanTitle(' "" \n ')).toBeNull();
  });
});
