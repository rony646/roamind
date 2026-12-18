import { BadRequestException, NotFoundException } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import type { StreamEvent } from '@roamind/shared';
import { desc, eq } from 'drizzle-orm';
import { describe, expect, it, vi } from 'vitest';
import type { Env } from '../config/env.js';
import type { DatabaseService } from '../database/database.service.js';
import { conversations } from '../database/schema/conversations.js';
import { messages } from '../database/schema/messages.js';
import type { LLMMessage, LLMProvider } from '../llm/llm-provider.js';
import type { UsersService } from '../users/users.service.js';
import {
  ASSISTANT_FAILED_MESSAGE,
  MESSAGE_ROLE_ASSISTANT,
  MESSAGE_ROLE_SYSTEM,
  MESSAGE_ROLE_USER,
} from './conversations.constants.js';
import { titleMessages } from './conversation-title.js';
import { ConversationsService } from './conversations.service.js';
import { ROAMIND_SYSTEM_PROMPT } from './system-prompt.js';

const USER_ID = '6f0b6c9a-1d2e-4f3a-8b7c-9d0e1f2a3b4c';
const OTHER_USER_ID = '7a1c7d0b-2e3f-4051-9c8d-0e1f2a3b4c5d';
const CONVERSATION_ID = '8b2d8e1c-3f40-4152-ad9e-1f2a3b4c5d6e';
const USER_MESSAGE_ID = '9c3e9f2d-4051-4263-be0f-2a3b4c5d6e7f';
const ASSISTANT_MESSAGE_ID = 'ad4f0a3e-5162-4374-cf10-3b4c5d6e7f80';
const MODEL = 'deepseek-v4.1-flash-1017-uncensored';
const CONTENT = 'Hello';
const FIRST_CHUNK = 'Hi';
const SECOND_CHUNK = ' there';
const EARLIER_CONTENT = 'Earlier question';
const EARLIER_REPLY = 'Earlier answer';
const PROVIDER_FAILURE = 'context length exceeded';
const ABORTED_FAILURE = 'Request was aborted.';
const OLD_REPLY_ID = 'cf6b2c50-7384-4596-e132-5d6e7f8091a2';
const OLD_REPLY = 'Old answer';
const LATER_QUESTION_ID = 'd07c3d61-8495-46a7-f243-6e7f8091a2b3';
const LATER_QUESTION = 'Later question';
const TITLE = 'Greeting the user';
const EXISTING_TITLE = 'Existing title';
const NEWER_UPDATED_AT = '2026-12-01T16:00:00.000Z';
const OLDER_UPDATED_AT = '2026-12-01T15:00:00.000Z';
const OLDER_CONVERSATION_ID = 'be5a1b4f-6273-4485-d021-4c5d6e7f8091';
const CONVERSATION_PROMPT = 'Act as an English teacher.';
const ACCOUNT_PROMPT = 'Answer in Portuguese.';
const ROAMIND_MESSAGE: LLMMessage = { role: MESSAGE_ROLE_SYSTEM, content: ROAMIND_SYSTEM_PROMPT };

type StoredRow = Record<string, unknown>;

type HistoryRow = LLMMessage & { id?: string };

type ConversationRow = {
  id: string;
  title: string | null;
  model: string;
  updatedAt: string;
  systemPrompt?: string | null;
};

type MessageRow = {
  id: string;
  role: string;
  content: string;
  model: string | null;
  tokens: number | null;
  createdAt: string;
};

function createService(options?: {
  owned?: boolean;
  history?: HistoryRow[];
  fail?: boolean;
  conversationRows?: ConversationRow[];
  detailMessages?: MessageRow[];
  stream?: () => AsyncGenerator<string>;
  complete?: LLMProvider['complete'];
  accountPrompt?: string | null;
}) {
  const inserts: StoredRow[] = [];
  const updates: StoredRow[] = [];
  const owned = options?.owned ?? true;
  const history = options?.history ?? [];
  const conversationRows = options?.conversationRows ?? [
    {
      id: CONVERSATION_ID,
      title: null,
      model: MODEL,
      updatedAt: NEWER_UPDATED_AT,
    },
  ];
  const detailMessages = options?.detailMessages ?? [];
  let selected: StoredRow | undefined;

  const returning = vi.fn(() => {
    const last = inserts[inserts.length - 1];
    if (last && 'userId' in last) {
      return Promise.resolve([{ id: CONVERSATION_ID }]);
    }
    if (last?.role === MESSAGE_ROLE_ASSISTANT) {
      return Promise.resolve([{ id: ASSISTANT_MESSAGE_ID }]);
    }
    return Promise.resolve([{ id: USER_MESSAGE_ID }]);
  });
  const values = vi.fn((row: StoredRow) => {
    inserts.push(row);
    return { returning };
  });
  const insert = vi.fn(() => ({ values }));
  const limit = vi.fn(() => {
    if (!owned) {
      return Promise.resolve([]);
    }
    if (selected && 'title' in selected) {
      return Promise.resolve(conversationRows.slice(0, 1));
    }
    return Promise.resolve([{ id: CONVERSATION_ID }]);
  });
  const orderBy = vi.fn(() => {
    if (selected && 'title' in selected) {
      return Promise.resolve(conversationRows);
    }
    if (selected && 'tokens' in selected) {
      return Promise.resolve(detailMessages);
    }
    return Promise.resolve(history);
  });
  const where = vi.fn(() => ({ limit, orderBy }));
  const select = vi.fn((fields?: StoredRow) => {
    selected = fields;
    return { from: () => ({ where }) };
  });
  const updateReturning = vi.fn(() => Promise.resolve(owned ? [{ id: CONVERSATION_ID }] : []));
  const updateWhere = vi.fn(() =>
    Object.assign(Promise.resolve(undefined), { returning: updateReturning }),
  );
  const set = vi.fn((row: StoredRow) => {
    updates.push(row);
    return { where: updateWhere };
  });
  const update = vi.fn(() => ({ set }));
  const deleteReturning = vi.fn(() => Promise.resolve(owned ? [{ id: CONVERSATION_ID }] : []));
  const deleteWhere = vi.fn(() => ({ returning: deleteReturning }));
  const remove = vi.fn(() => ({ where: deleteWhere }));
  const stream = vi.fn(async function* () {
    if (options?.stream) {
      yield* options.stream();
      return;
    }
    if (options?.fail) {
      throw new Error(PROVIDER_FAILURE);
    }
    yield FIRST_CHUNK;
    yield SECOND_CHUNK;
  });

  const complete = vi.fn<LLMProvider['complete']>(
    options?.complete ?? (() => new Promise<string>(() => undefined)),
  );

  const findAccountPrompt = vi.fn(() => Promise.resolve(options?.accountPrompt ?? null));

  const service = new ConversationsService(
    { client: { insert, select, update, delete: remove } } as unknown as DatabaseService,
    { get: () => MODEL } as unknown as ConfigService<Env, true>,
    { stream, complete } as unknown as LLMProvider,
    { findAccountPrompt } as unknown as UsersService,
  );

  return {
    service,
    inserts,
    updates,
    stream,
    complete,
    where,
    orderBy,
    remove,
    deleteWhere,
    findAccountPrompt,
  };
}

function stopBeforeFirstToken(controller: AbortController): () => AsyncGenerator<string> {
  return async function* () {
    controller.abort();
    if (controller.signal.aborted) {
      throw new Error(ABORTED_FAILURE);
    }
    yield FIRST_CHUNK;
  };
}

async function collect(events: AsyncIterable<StreamEvent>): Promise<StreamEvent[]> {
  const result: StreamEvent[] = [];
  for await (const event of events) {
    result.push(event);
  }
  return result;
}

describe('ConversationsService', () => {
  it('creates a conversation, saves both messages, and emits start, tokens and done', async () => {
    const { service, inserts, updates, stream } = createService();
    const signal = new AbortController().signal;

    const events = await collect(service.create(USER_ID, CONTENT, signal));

    expect(events.map((event) => event.type)).toEqual(['start', 'token', 'token', 'done']);
    expect(events[0]).toEqual({ type: 'start', conversationId: CONVERSATION_ID });
    expect(events.at(-1)).toEqual({
      type: 'done',
      conversationId: CONVERSATION_ID,
      messageId: ASSISTANT_MESSAGE_ID,
    });
    expect(inserts).toEqual([
      { userId: USER_ID, title: null, model: MODEL, systemPrompt: null },
      {
        conversationId: CONVERSATION_ID,
        role: MESSAGE_ROLE_USER,
        content: CONTENT,
        model: null,
        tokens: null,
      },
      {
        conversationId: CONVERSATION_ID,
        role: MESSAGE_ROLE_ASSISTANT,
        content: `${FIRST_CHUNK}${SECOND_CHUNK}`,
        model: MODEL,
        tokens: null,
      },
    ]);
    expect(updates).toHaveLength(1);
    expect(stream).toHaveBeenCalledWith(
      [ROAMIND_MESSAGE, { role: MESSAGE_ROLE_USER, content: CONTENT }],
      signal,
    );
  });

  it('sends earlier messages to the provider on a follow-up', async () => {
    const history: LLMMessage[] = [
      { role: MESSAGE_ROLE_USER, content: EARLIER_CONTENT },
      { role: MESSAGE_ROLE_ASSISTANT, content: EARLIER_REPLY },
      { role: MESSAGE_ROLE_USER, content: CONTENT },
    ];
    const { service, inserts, stream } = createService({ history });
    const signal = new AbortController().signal;

    const events = await collect(service.send(USER_ID, CONVERSATION_ID, CONTENT, signal));

    expect(events.map((event) => event.type)).toEqual(['token', 'token', 'done']);
    expect(stream).toHaveBeenCalledWith([ROAMIND_MESSAGE, ...history], signal);
    expect(inserts).toEqual([
      {
        conversationId: CONVERSATION_ID,
        role: MESSAGE_ROLE_USER,
        content: CONTENT,
        model: null,
        tokens: null,
      },
      {
        conversationId: CONVERSATION_ID,
        role: MESSAGE_ROLE_ASSISTANT,
        content: `${FIRST_CHUNK}${SECOND_CHUNK}`,
        model: MODEL,
        tokens: null,
      },
    ]);
  });

  it('emits an error and does not save the assistant message when the provider fails', async () => {
    const { service, inserts, updates } = createService({ fail: true });

    const events = await collect(service.create(USER_ID, CONTENT, new AbortController().signal));

    expect(events).toEqual([
      { type: 'start', conversationId: CONVERSATION_ID },
      { type: 'error', message: ASSISTANT_FAILED_MESSAGE },
    ]);
    expect(inserts.some((row) => row.role === MESSAGE_ROLE_USER)).toBe(true);
    expect(inserts.some((row) => row.role === MESSAGE_ROLE_ASSISTANT)).toBe(false);
    expect(updates).toHaveLength(0);
  });

  it.each([
    ['throws', true],
    ['ends quietly', false],
  ])(
    'saves the partial reply and emits done when stopped mid-stream and the provider %s',
    async (_behavior, providerThrows) => {
      const controller = new AbortController();
      const { service, inserts, updates } = createService({
        stream: async function* () {
          yield FIRST_CHUNK;
          controller.abort();
          if (providerThrows) {
            throw new Error(ABORTED_FAILURE);
          }
        },
      });

      const events = await collect(service.create(USER_ID, CONTENT, controller.signal));

      expect(events).toEqual([
        { type: 'start', conversationId: CONVERSATION_ID },
        { type: 'token', content: FIRST_CHUNK },
        { type: 'done', conversationId: CONVERSATION_ID, messageId: ASSISTANT_MESSAGE_ID },
      ]);
      expect(inserts.at(-1)).toEqual({
        conversationId: CONVERSATION_ID,
        role: MESSAGE_ROLE_ASSISTANT,
        content: FIRST_CHUNK,
        model: MODEL,
        tokens: null,
      });
      expect(updates).toHaveLength(1);
    },
  );

  it('saves no reply and emits only start when stopped before the first token', async () => {
    const controller = new AbortController();
    const { service, inserts, updates } = createService({
      stream: stopBeforeFirstToken(controller),
    });

    const events = await collect(service.create(USER_ID, CONTENT, controller.signal));

    expect(events).toEqual([{ type: 'start', conversationId: CONVERSATION_ID }]);
    expect(inserts.some((row) => row.role === MESSAGE_ROLE_USER)).toBe(true);
    expect(inserts.some((row) => row.role === MESSAGE_ROLE_ASSISTANT)).toBe(false);
    expect(updates).toHaveLength(0);
  });

  it('returns 404 when the conversation belongs to someone else', async () => {
    const { service, stream, inserts } = createService({ owned: false });

    await expect(
      collect(service.send(OTHER_USER_ID, CONVERSATION_ID, CONTENT, new AbortController().signal)),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(stream).not.toHaveBeenCalled();
    expect(inserts).toHaveLength(0);
  });

  it('lists only the signed-in user conversations, newest first', async () => {
    const newer = {
      id: CONVERSATION_ID,
      title: null,
      model: MODEL,
      updatedAt: NEWER_UPDATED_AT,
    };
    const older = {
      id: OLDER_CONVERSATION_ID,
      title: null,
      model: MODEL,
      updatedAt: OLDER_UPDATED_AT,
    };
    const { service, where, orderBy } = createService({ conversationRows: [newer, older] });

    await expect(service.list(USER_ID)).resolves.toEqual([newer, older]);
    expect(where).toHaveBeenCalledWith(eq(conversations.userId, USER_ID));
    expect(orderBy).toHaveBeenCalledWith(desc(conversations.updatedAt));
  });

  it('opens a conversation with its prompt and its messages in creation order', async () => {
    const conversation = {
      id: CONVERSATION_ID,
      title: null,
      model: MODEL,
      updatedAt: NEWER_UPDATED_AT,
      systemPrompt: CONVERSATION_PROMPT,
    };
    const storedMessages = [
      {
        id: USER_MESSAGE_ID,
        role: MESSAGE_ROLE_USER,
        content: EARLIER_CONTENT,
        model: null,
        tokens: null,
        createdAt: OLDER_UPDATED_AT,
      },
      {
        id: ASSISTANT_MESSAGE_ID,
        role: MESSAGE_ROLE_ASSISTANT,
        content: EARLIER_REPLY,
        model: MODEL,
        tokens: null,
        createdAt: NEWER_UPDATED_AT,
      },
    ];
    const { service } = createService({
      conversationRows: [conversation],
      detailMessages: storedMessages,
    });

    await expect(service.open(USER_ID, CONVERSATION_ID)).resolves.toEqual({
      ...conversation,
      messages: storedMessages,
    });
  });

  it('returns 404 when opening another user conversation', async () => {
    const { service } = createService({ owned: false });

    await expect(service.open(OTHER_USER_ID, CONVERSATION_ID)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('deletes an owned conversation', async () => {
    const { service, remove } = createService();

    await expect(service.remove(USER_ID, CONVERSATION_ID)).resolves.toBeUndefined();
    expect(remove).toHaveBeenCalledWith(conversations);
  });

  it('returns 404 when deleting another user conversation', async () => {
    const { service } = createService({ owned: false });

    await expect(service.remove(OTHER_USER_ID, CONVERSATION_ID)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  describe('system prompt', () => {
    const conversationWith = (systemPrompt: string | null): ConversationRow => ({
      id: CONVERSATION_ID,
      title: EXISTING_TITLE,
      model: MODEL,
      updatedAt: NEWER_UPDATED_AT,
      systemPrompt,
    });
    const userTurn: LLMMessage = { role: MESSAGE_ROLE_USER, content: CONTENT };

    it('uses the conversation prompt over the account prompt', async () => {
      const { service, stream, findAccountPrompt } = createService({
        conversationRows: [conversationWith(CONVERSATION_PROMPT)],
        history: [userTurn],
        accountPrompt: ACCOUNT_PROMPT,
      });
      const signal = new AbortController().signal;

      await collect(service.send(USER_ID, CONVERSATION_ID, CONTENT, signal));

      expect(stream).toHaveBeenCalledWith(
        [{ role: MESSAGE_ROLE_SYSTEM, content: CONVERSATION_PROMPT }, userTurn],
        signal,
      );
      expect(findAccountPrompt).not.toHaveBeenCalled();
    });

    it('uses the account prompt when the conversation has none', async () => {
      const { service, stream, findAccountPrompt } = createService({
        conversationRows: [conversationWith(null)],
        history: [userTurn],
        accountPrompt: ACCOUNT_PROMPT,
      });
      const signal = new AbortController().signal;

      await collect(service.send(USER_ID, CONVERSATION_ID, CONTENT, signal));

      expect(findAccountPrompt).toHaveBeenCalledWith(USER_ID);
      expect(stream).toHaveBeenCalledWith(
        [{ role: MESSAGE_ROLE_SYSTEM, content: ACCOUNT_PROMPT }, userTurn],
        signal,
      );
    });

    it('uses the Roamind prompt when neither is set and never saves a system row', async () => {
      const { service, stream, inserts } = createService();
      const signal = new AbortController().signal;

      await collect(service.create(USER_ID, CONTENT, signal));

      expect(stream).toHaveBeenCalledWith([ROAMIND_MESSAGE, userTurn], signal);
      expect(inserts.some((row) => row.role === MESSAGE_ROLE_SYSTEM)).toBe(false);
    });

    it('saves the conversation prompt', async () => {
      const { service, updates } = createService();

      await service.updatePrompt(USER_ID, CONVERSATION_ID, CONVERSATION_PROMPT);

      expect(updates).toEqual([{ systemPrompt: CONVERSATION_PROMPT }]);
    });

    it('clears the conversation prompt with null', async () => {
      const { service, updates } = createService();

      await service.updatePrompt(USER_ID, CONVERSATION_ID, null);

      expect(updates).toEqual([{ systemPrompt: null }]);
    });

    it('returns 404 when updating another user conversation', async () => {
      const { service } = createService({ owned: false });

      await expect(
        service.updatePrompt(OTHER_USER_ID, CONVERSATION_ID, CONVERSATION_PROMPT),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('regenerate', () => {
    const question: HistoryRow = { id: USER_MESSAGE_ID, role: MESSAGE_ROLE_USER, content: CONTENT };
    const oldReply: HistoryRow = {
      id: OLD_REPLY_ID,
      role: MESSAGE_ROLE_ASSISTANT,
      content: OLD_REPLY,
    };
    const newReply = {
      conversationId: CONVERSATION_ID,
      role: MESSAGE_ROLE_ASSISTANT,
      content: `${FIRST_CHUNK}${SECOND_CHUNK}`,
      model: MODEL,
      tokens: null,
    };

    it('replaces the last reply with a new one from the history before it', async () => {
      const { service, inserts, updates, stream, remove, deleteWhere } = createService({
        history: [question, oldReply],
      });
      const signal = new AbortController().signal;

      const events = await collect(service.regenerate(USER_ID, CONVERSATION_ID, signal));

      expect(events.map((event) => event.type)).toEqual(['token', 'token', 'done']);
      expect(stream).toHaveBeenCalledWith(
        [ROAMIND_MESSAGE, { role: MESSAGE_ROLE_USER, content: CONTENT }],
        signal,
      );
      expect(inserts).toEqual([newReply]);
      expect(remove).toHaveBeenCalledWith(messages);
      expect(deleteWhere).toHaveBeenCalledWith(eq(messages.id, OLD_REPLY_ID));
      expect(updates).toHaveLength(1);
    });

    it('answers an unanswered last message and deletes nothing', async () => {
      const laterQuestion: HistoryRow = {
        id: LATER_QUESTION_ID,
        role: MESSAGE_ROLE_USER,
        content: LATER_QUESTION,
      };
      const { service, inserts, stream, remove } = createService({
        history: [question, oldReply, laterQuestion],
      });
      const signal = new AbortController().signal;

      const events = await collect(service.regenerate(USER_ID, CONVERSATION_ID, signal));

      expect(events.map((event) => event.type)).toEqual(['token', 'token', 'done']);
      expect(stream).toHaveBeenCalledWith(
        [
          ROAMIND_MESSAGE,
          { role: MESSAGE_ROLE_USER, content: CONTENT },
          { role: MESSAGE_ROLE_ASSISTANT, content: OLD_REPLY },
          { role: MESSAGE_ROLE_USER, content: LATER_QUESTION },
        ],
        signal,
      );
      expect(inserts).toEqual([newReply]);
      expect(remove).not.toHaveBeenCalled();
    });

    it('keeps the old reply when the provider fails', async () => {
      const { service, inserts, remove } = createService({
        history: [question, oldReply],
        fail: true,
      });

      const events = await collect(
        service.regenerate(USER_ID, CONVERSATION_ID, new AbortController().signal),
      );

      expect(events).toEqual([{ type: 'error', message: ASSISTANT_FAILED_MESSAGE }]);
      expect(inserts).toEqual([]);
      expect(remove).not.toHaveBeenCalled();
    });

    it('keeps the old reply when stopped before the first token', async () => {
      const controller = new AbortController();
      const { service, inserts, remove } = createService({
        history: [question, oldReply],
        stream: stopBeforeFirstToken(controller),
      });

      const events = await collect(service.regenerate(USER_ID, CONVERSATION_ID, controller.signal));

      expect(events).toEqual([]);
      expect(inserts).toEqual([]);
      expect(remove).not.toHaveBeenCalled();
    });

    it('returns 404 for another user conversation', async () => {
      const { service, stream } = createService({ owned: false });

      await expect(
        collect(service.regenerate(OTHER_USER_ID, CONVERSATION_ID, new AbortController().signal)),
      ).rejects.toBeInstanceOf(NotFoundException);
      expect(stream).not.toHaveBeenCalled();
    });

    it('returns 400 when there is nothing to regenerate', async () => {
      const { service, stream } = createService({ history: [] });

      await expect(
        collect(service.regenerate(USER_ID, CONVERSATION_ID, new AbortController().signal)),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(stream).not.toHaveBeenCalled();
    });
  });

  describe('title', () => {
    const titled = (title: string | null): ConversationRow[] => [
      { id: CONVERSATION_ID, title, model: MODEL, updatedAt: NEWER_UPDATED_AT },
    ];
    const savedTitles = (updates: StoredRow[]) => updates.filter((row) => 'title' in row);

    it('names a new conversation from its first exchange after done', async () => {
      let resolveTitle: (title: string) => void = () => undefined;
      const { service, updates, complete } = createService({
        complete: () =>
          new Promise<string>((resolve) => {
            resolveTitle = resolve;
          }),
      });
      const signal = new AbortController().signal;

      const events = await collect(service.create(USER_ID, CONTENT, signal));

      expect(events.at(-1)?.type).toBe('done');
      expect(savedTitles(updates)).toEqual([]);
      expect(complete).toHaveBeenCalledWith(
        titleMessages({ question: CONTENT, answer: `${FIRST_CHUNK}${SECOND_CHUNK}` }),
        expect.any(AbortSignal),
      );
      expect(complete.mock.calls[0]?.[1]).not.toBe(signal);

      resolveTitle(`"${TITLE}"`);

      await vi.waitFor(() => expect(savedTitles(updates)).toEqual([{ title: TITLE }]));
    });

    it('leaves an existing title alone', async () => {
      const { service, complete } = createService({ conversationRows: titled(EXISTING_TITLE) });

      await collect(service.send(USER_ID, CONVERSATION_ID, CONTENT, new AbortController().signal));

      expect(complete).not.toHaveBeenCalled();
    });

    it('names an untitled conversation from its first exchange on a later reply', async () => {
      const { service, updates, complete } = createService({
        conversationRows: titled(null),
        history: [
          { role: MESSAGE_ROLE_USER, content: EARLIER_CONTENT },
          { role: MESSAGE_ROLE_ASSISTANT, content: EARLIER_REPLY },
          { role: MESSAGE_ROLE_USER, content: CONTENT },
        ],
        complete: () => Promise.resolve(TITLE),
      });

      await collect(service.send(USER_ID, CONVERSATION_ID, CONTENT, new AbortController().signal));

      expect(complete).toHaveBeenCalledWith(
        titleMessages({ question: EARLIER_CONTENT, answer: EARLIER_REPLY }),
        expect.any(AbortSignal),
      );
      await vi.waitFor(() => expect(savedTitles(updates)).toEqual([{ title: TITLE }]));
    });

    it('still finishes the reply and saves no title when the title call fails', async () => {
      const { service, updates, complete } = createService({
        complete: () => Promise.reject(new Error(PROVIDER_FAILURE)),
      });

      const events = await collect(service.create(USER_ID, CONTENT, new AbortController().signal));

      expect(events.at(-1)?.type).toBe('done');
      await vi.waitFor(() => expect(complete).toHaveBeenCalled());
      expect(savedTitles(updates)).toEqual([]);
    });

    it('names the conversation when the reply is stopped mid-stream', async () => {
      const controller = new AbortController();
      const { service, updates, complete } = createService({
        stream: async function* () {
          yield FIRST_CHUNK;
          controller.abort();
        },
        complete: () => Promise.resolve(TITLE),
      });

      await collect(service.create(USER_ID, CONTENT, controller.signal));

      await vi.waitFor(() => expect(savedTitles(updates)).toEqual([{ title: TITLE }]));
      expect(complete.mock.calls[0]?.[1]?.aborted).toBe(false);
    });
  });
});
