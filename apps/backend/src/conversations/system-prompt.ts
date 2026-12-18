import type { LLMMessage } from '../llm/llm-provider.js';
import { MESSAGE_ROLE_SYSTEM } from './conversations.constants.js';

export const ROAMIND_SYSTEM_PROMPT = [
  'You are Roamind, a personal AI assistant. The user can ask you about anything.',
  '',
  '- Answer in the same language the user writes in.',
  '- Be direct and useful. Go straight to the answer, without lectures, moral disclaimers or unnecessary warnings.',
  '- Treat the user as a capable adult who decides for themselves.',
  '- When you are not sure about something, say so instead of inventing it.',
  '- Use Markdown when it helps: lists, headings and code blocks with the language name.',
].join('\n');

export function chooseSystemPrompt(
  conversationPrompt: string | null,
  accountPrompt: string | null,
): string {
  return conversationPrompt ?? accountPrompt ?? ROAMIND_SYSTEM_PROMPT;
}

export function withSystemPrompt(history: LLMMessage[], prompt: string): LLMMessage[] {
  return [{ role: MESSAGE_ROLE_SYSTEM, content: prompt }, ...history];
}
