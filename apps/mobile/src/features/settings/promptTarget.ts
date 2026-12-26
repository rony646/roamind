import {
  ACCOUNT_PROMPT_HINT,
  ACCOUNT_PROMPT_LABEL,
  CONVERSATION_PROMPT_HINT,
  CONVERSATION_PROMPT_LABEL,
} from '../../constants';

export type PromptTarget = { kind: 'account' } | { kind: 'conversation'; conversationId: string };

export type PromptCopy = {
  label: string;
  hint: string;
};

export function promptTarget(conversationId: string | null): PromptTarget {
  return conversationId ? { kind: 'conversation', conversationId } : { kind: 'account' };
}

export function promptCopy(target: PromptTarget): PromptCopy {
  return target.kind === 'conversation'
    ? { label: CONVERSATION_PROMPT_LABEL, hint: CONVERSATION_PROMPT_HINT }
    : { label: ACCOUNT_PROMPT_LABEL, hint: ACCOUNT_PROMPT_HINT };
}
