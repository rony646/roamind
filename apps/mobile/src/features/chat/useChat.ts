import type { StreamEvent } from '@roamind/shared';
import { useEffect, useReducer, useRef } from 'react';
import { requireApiClient } from '../../api/client';
import { errorMessage } from '../../api/errorMessage';
import {
  canRegenerate,
  chatReducer,
  initialChatState,
  isStreaming,
  lastReply,
  type ChatMessage,
} from './chatReducer';

export type Chat = {
  conversationId: string | null;
  messages: ChatMessage[];
  pendingReply: string | null;
  lastReply: string | null;
  error: string | null;
  streaming: boolean;
  canRegenerate: boolean;
  send: (content: string) => void;
  stop: () => void;
  regenerate: () => void;
};

export function useChat(conversationId: string | null): Chat {
  const client = requireApiClient();
  const [state, dispatch] = useReducer(chatReducer, conversationId, initialChatState);
  const stopController = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!conversationId) {
      return;
    }
    let active = true;
    client
      .getConversation(conversationId)
      .then((conversation) => {
        if (active) {
          dispatch({ type: 'opened', conversation });
        }
      })
      .catch((error: unknown) => {
        if (active) {
          dispatch({ type: 'failed', message: errorMessage(error) });
        }
      });
    return () => {
      active = false;
    };
  }, [client, conversationId]);

  useEffect(() => () => stopController.current?.abort(), []);

  async function follow(events: AsyncIterable<StreamEvent>): Promise<void> {
    try {
      for await (const event of events) {
        dispatch({ type: 'received', event });
      }
      dispatch({ type: 'ended' });
    } catch (error) {
      dispatch({ type: 'failed', message: errorMessage(error) });
    }
  }

  function nextSignal(): AbortSignal {
    stopController.current = new AbortController();
    return stopController.current.signal;
  }

  function send(content: string): void {
    if (isStreaming(state)) {
      return;
    }
    const signal = nextSignal();
    dispatch({ type: 'sent', content });
    void follow(
      state.conversationId
        ? client.sendMessage(state.conversationId, content, signal)
        : client.createConversation(content, signal),
    );
  }

  function regenerate(): void {
    if (!canRegenerate(state) || !state.conversationId) {
      return;
    }
    const signal = nextSignal();
    dispatch({ type: 'regenerating' });
    void follow(client.regenerate(state.conversationId, signal));
  }

  function stop(): void {
    stopController.current?.abort();
  }

  return {
    conversationId: state.conversationId,
    messages: state.messages,
    pendingReply: state.pendingReply,
    lastReply: lastReply(state),
    error: state.error,
    streaming: isStreaming(state),
    canRegenerate: canRegenerate(state),
    send,
    stop,
    regenerate,
  };
}
