import { z } from 'zod';

export const MAX_SYSTEM_PROMPT_LENGTH = 4000;

const SYSTEM_PROMPT_TOO_LONG_MESSAGE = `System prompt must be at most ${MAX_SYSTEM_PROMPT_LENGTH} characters`;
const EMPTY = '';

export const systemPromptSchema = z
  .string()
  .trim()
  .max(MAX_SYSTEM_PROMPT_LENGTH, { error: SYSTEM_PROMPT_TOO_LONG_MESSAGE })
  .transform((prompt) => (prompt === EMPTY ? null : prompt))
  .nullable();

export const accountPromptBodySchema = z.object({
  defaultSystemPrompt: systemPromptSchema,
});

export const conversationPromptBodySchema = z.object({
  systemPrompt: systemPromptSchema,
});

export type AccountPromptBody = z.input<typeof accountPromptBodySchema>;
export type ConversationPromptBody = z.input<typeof conversationPromptBodySchema>;
