import type { ConversationDetail, StreamEvent } from '@roamind/shared';
import { describe, expect, it } from 'vitest';
import { ASSISTANT_ROLE, USER_ROLE } from '../../constants';
import {
  canRegenerate,
  chatReducer,
  lastReply,
  initialChatState,
  isStreaming,
  type ChatAction,
  type ChatState,
} from './chatReducer';

const CONVERSATION_ID = '8b2d8e1c-3f40-4152-ad9e-1f2a3b4c5d6e';
const MESSAGE_ID = '9c3e9f2d-4051-4263-be0f-2a3b4c5d6e7f';
const CREATED_AT = '2026-12-01T15:00:00.000Z';
const QUESTION = 'Hello';
const OLD_REPLY = 'Old answer';
const FIRST_TOKEN = 'Hi';
const SECOND_TOKEN = ' there';
const FAILURE = 'The assistant could not complete the reply.';
const SYSTEM_PROMPT = 'Be brief.';

const question = { role: USER_ROLE, content: QUESTION } as const;
const oldReply = { role: ASSISTANT_ROLE, content: OLD_REPLY } as const;

function run(state: ChatState, actions: ChatAction[]): ChatState {
  return actions.reduce(chatReducer, state);
}

function received(event: StreamEvent): ChatAction {
  return { type: 'received', event };
}

const token = (content: string) => received({ type: 'token', content });
const done = received({ type: 'done', conversationId: CONVERSATION_ID, messageId: MESSAGE_ID });

function withThread(messages: ChatState['messages']): ChatState {
  return { ...initialChatState(CONVERSATION_ID), messages };
}

describe('chatReducer', () => {
  it('opens a conversation with only user and assistant messages', () => {
    const conversation: ConversationDetail = {
      id: CONVERSATION_ID,
      title: null,
      model: 'model',
      updatedAt: CREATED_AT,
      systemPrompt: null,
      messages: [
        {
          id: MESSAGE_ID,
          role: 'system',
          content: SYSTEM_PROMPT,
          model: null,
          tokens: null,
          createdAt: CREATED_AT,
        },
        {
          id: MESSAGE_ID,
          role: 'user',
          content: QUESTION,
          model: null,
          tokens: null,
          createdAt: CREATED_AT,
        },
      ],
    };

    const state = chatReducer(initialChatState(null), { type: 'opened', conversation });

    expect(state.conversationId).toBe(CONVERSATION_ID);
    expect(state.messages).toEqual([question]);
  });

  it('grows a reply token by token and keeps it on done', () => {
    const streaming = run(initialChatState(null), [
      { type: 'sent', content: QUESTION },
      received({ type: 'start', conversationId: CONVERSATION_ID }),
      token(FIRST_TOKEN),
      token(SECOND_TOKEN),
    ]);

    expect(isStreaming(streaming)).toBe(true);
    expect(streaming.conversationId).toBe(CONVERSATION_ID);
    expect(streaming.pendingReply).toBe(`${FIRST_TOKEN}${SECOND_TOKEN}`);

    const finished = chatReducer(streaming, done);

    expect(isStreaming(finished)).toBe(false);
    expect(finished.messages).toEqual([
      question,
      { role: ASSISTANT_ROLE, content: `${FIRST_TOKEN}${SECOND_TOKEN}` },
    ]);
  });

  it('keeps the partial text when the stream ends without done', () => {
    const state = run(initialChatState(null), [
      { type: 'sent', content: QUESTION },
      received({ type: 'start', conversationId: CONVERSATION_ID }),
      token(FIRST_TOKEN),
      { type: 'ended' },
    ]);

    expect(state.conversationId).toBe(CONVERSATION_ID);
    expect(state.messages).toEqual([question, { role: ASSISTANT_ROLE, content: FIRST_TOKEN }]);
    expect(isStreaming(state)).toBe(false);
  });

  it('adds no reply when stopped before the first token', () => {
    const state = run(initialChatState(null), [
      { type: 'sent', content: QUESTION },
      { type: 'ended' },
    ]);

    expect(state.messages).toEqual([question]);
    expect(isStreaming(state)).toBe(false);
  });

  it('drops the pending reply and shows the error event', () => {
    const state = run(initialChatState(null), [
      { type: 'sent', content: QUESTION },
      token(FIRST_TOKEN),
      received({ type: 'error', message: FAILURE }),
      { type: 'ended' },
    ]);

    expect(state.messages).toEqual([question]);
    expect(state.error).toBe(FAILURE);
  });

  it('replaces the last reply when regenerate finishes', () => {
    const state = run(withThread([question, oldReply]), [
      { type: 'regenerating' },
      token(FIRST_TOKEN),
      done,
    ]);

    expect(state.messages).toEqual([question, { role: ASSISTANT_ROLE, content: FIRST_TOKEN }]);
  });

  it('hides the old reply while regenerating', () => {
    const state = chatReducer(withThread([question, oldReply]), { type: 'regenerating' });

    expect(state.messages).toEqual([question]);
    expect(isStreaming(state)).toBe(true);
  });

  it.each<[string, ChatAction]>([
    ['stopped before the first token', { type: 'ended' }],
    ['failed', { type: 'failed', message: FAILURE }],
    ['answered with an error', received({ type: 'error', message: FAILURE })],
  ])('restores the old reply when regenerate is %s', (_case, ending) => {
    const state = run(withThread([question, oldReply]), [{ type: 'regenerating' }, ending]);

    expect(state.messages).toEqual([question, oldReply]);
  });

  it('answers an unanswered last message without removing anything', () => {
    const state = run(withThread([question]), [{ type: 'regenerating' }, token(FIRST_TOKEN), done]);

    expect(state.messages).toEqual([question, { role: ASSISTANT_ROLE, content: FIRST_TOKEN }]);
  });

  it('offers the last reply for copy only when it is an assistant reply at rest', () => {
    expect(lastReply(withThread([question, oldReply]))).toBe(OLD_REPLY);
    expect(lastReply(withThread([question]))).toBeNull();
    expect(
      lastReply(chatReducer(withThread([question, oldReply]), { type: 'regenerating' })),
    ).toBeNull();
  });

  it('allows regenerate only for a saved conversation at rest', () => {
    expect(canRegenerate(withThread([question, oldReply]))).toBe(true);
    expect(canRegenerate(withThread([]))).toBe(false);
    expect(canRegenerate({ ...initialChatState(null), messages: [question] })).toBe(false);
    expect(canRegenerate(chatReducer(withThread([question]), { type: 'regenerating' }))).toBe(
      false,
    );
  });
});
