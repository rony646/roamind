import { useCallback, useEffect, useState } from 'react';
import { requireApiClient } from '../../api/client';
import { isUnauthorized } from '../../api/isUnauthorized';
import { SAVE_FEEDBACK_MS } from '../../constants';
import { useSession } from '../auth/useSession';
import { canSavePrompt, isPromptTooLong, toPromptValue } from './promptDraft';
import { promptErrorMessage } from './promptErrorMessage';
import { promptTarget, type PromptTarget } from './promptTarget';

const EMPTY_DRAFT = '';

export type PromptSettings = {
  target: PromptTarget;
  userName: string | null;
  email: string | null;
  accountPrompt: string | null;
  draft: string;
  loaded: boolean;
  saving: boolean;
  saved: boolean;
  tooLong: boolean;
  canSave: boolean;
  error: string | null;
  setDraft: (draft: string) => void;
  save: () => void;
};

export function usePromptSettings(conversationId: string | null): PromptSettings {
  const client = requireApiClient();
  const { signOut } = useSession();
  const target = promptTarget(conversationId);
  const [userName, setUserName] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [accountPrompt, setAccountPrompt] = useState<string | null>(null);
  const [savedPrompt, setSavedPrompt] = useState<string | null>(null);
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fail = useCallback(
    (caught: unknown) => {
      if (isUnauthorized(caught)) {
        signOut();
        return;
      }
      setError(promptErrorMessage(caught));
    },
    [signOut],
  );

  function showSaved(prompt: string | null): void {
    setSavedPrompt(prompt);
    setDraft(prompt ?? EMPTY_DRAFT);
    setSaved(true);
  }

  useEffect(() => {
    let active = true;
    Promise.all([client.getMe(), conversationId ? client.getConversation(conversationId) : null])
      .then(([account, conversation]) => {
        if (!active) {
          return;
        }
        const prompt = conversation ? conversation.systemPrompt : account.defaultSystemPrompt;
        setUserName(account.name);
        setEmail(account.email);
        setAccountPrompt(account.defaultSystemPrompt);
        setSavedPrompt(prompt);
        setDraft(prompt ?? EMPTY_DRAFT);
        setLoaded(true);
      })
      .catch((caught: unknown) => {
        if (active) {
          fail(caught);
        }
      });
    return () => {
      active = false;
    };
  }, [client, conversationId, fail]);

  useEffect(() => {
    if (!saved) {
      return;
    }
    const timer = setTimeout(() => setSaved(false), SAVE_FEEDBACK_MS);
    return () => clearTimeout(timer);
  }, [saved]);

  async function persist(): Promise<void> {
    const prompt = toPromptValue(draft);
    setError(null);
    setSaving(true);
    try {
      if (target.kind === 'conversation') {
        await client.updateConversationPrompt(target.conversationId, prompt);
        showSaved(prompt);
      } else {
        const account = await client.updateAccountPrompt(prompt);
        setAccountPrompt(account.defaultSystemPrompt);
        showSaved(account.defaultSystemPrompt);
      }
    } catch (caught) {
      fail(caught);
    } finally {
      setSaving(false);
    }
  }

  const canSave = loaded && !saving && canSavePrompt(draft, savedPrompt);

  function save(): void {
    if (canSave) {
      void persist();
    }
  }

  function changeDraft(next: string): void {
    setSaved(false);
    setDraft(next);
  }

  return {
    target,
    userName,
    email,
    accountPrompt,
    draft,
    loaded,
    saving,
    saved,
    tooLong: isPromptTooLong(draft),
    canSave,
    error,
    setDraft: changeDraft,
    save,
  };
}
