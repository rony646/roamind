import { MAX_SYSTEM_PROMPT_LENGTH } from '@roamind/shared';

export function toPromptValue(draft: string): string | null {
  const prompt = draft.trim();
  return prompt.length > 0 ? prompt : null;
}

export function isPromptTooLong(draft: string): boolean {
  return draft.trim().length > MAX_SYSTEM_PROMPT_LENGTH;
}

export function canSavePrompt(draft: string, saved: string | null): boolean {
  return !isPromptTooLong(draft) && toPromptValue(draft) !== saved;
}
