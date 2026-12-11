import { MAX_TITLE_LENGTH } from '@roamind/shared';
import type { LLMMessage } from '../llm/llm-provider.js';
import {
  MESSAGE_ROLE_ASSISTANT,
  MESSAGE_ROLE_SYSTEM,
  MESSAGE_ROLE_USER,
} from './conversations.constants.js';

export const TITLE_SOURCE_MAX_LENGTH = 2000;
const TITLE_INSTRUCTION =
  'Write a title for this conversation in at most six words, in the language of the question. Reply with the title only: no quotes, no label, no final period.';
const QUESTION_LABEL = 'Question:';
const ANSWER_LABEL = 'Answer:';
const LINE_BREAK = /\r?\n/;
const TITLE_LABEL = /^title\s*:\s*/i;
const EDGE_MARKS = /^["'“”‘’`*#\s]+|["'“”‘’`*.\s]+$/g;

export type TitleExchange = {
  question: string;
  answer: string;
};

export function titleExchange(history: LLMMessage[], reply: string): TitleExchange | null {
  const question = history.find((message) => message.role === MESSAGE_ROLE_USER);
  if (!question) {
    return null;
  }
  const answer = history.find((message) => message.role === MESSAGE_ROLE_ASSISTANT);
  return { question: question.content, answer: answer?.content ?? reply };
}

export function titleMessages(exchange: TitleExchange): LLMMessage[] {
  const question = exchange.question.slice(0, TITLE_SOURCE_MAX_LENGTH);
  const answer = exchange.answer.slice(0, TITLE_SOURCE_MAX_LENGTH);
  return [
    { role: MESSAGE_ROLE_SYSTEM, content: TITLE_INSTRUCTION },
    {
      role: MESSAGE_ROLE_USER,
      content: `${QUESTION_LABEL}\n${question}\n\n${ANSWER_LABEL}\n${answer}`,
    },
  ];
}

export function cleanTitle(raw: string): string | null {
  const firstLine = raw
    .split(LINE_BREAK)
    .map((line) => line.trim())
    .find((line) => line.length > 0);
  if (!firstLine) {
    return null;
  }
  const title = firstLine
    .replace(TITLE_LABEL, '')
    .replace(EDGE_MARKS, '')
    .slice(0, MAX_TITLE_LENGTH)
    .trim();
  return title.length > 0 ? title : null;
}
