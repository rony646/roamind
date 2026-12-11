import { NotFoundException } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import type { StreamEvent } from '@roamind/shared';
import { desc, eq } from 'drizzle-orm';
import { describe, expect, it, vi } from 'vitest';
import type { Env } from '../config/env.js';
import type { DatabaseService } from '../database/database.service.js';
import { conversations } from '../database/schema/conversations.js';
import type { LLMMessage, LLMProvider } from '../llm/llm-provider.js';
import {
  ASSISTANT_FAILED_MESSAGE,
  MESSAGE_ROLE_ASSISTANT,
  MESSAGE_ROLE_USER,
} from './conversations.constants.js';
import { ConversationsService } from './conversations.service.js';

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
const NEWER_UPDATED_AT = '2026-12-01T16:00:00.000Z';
const OLDER_UPDATED_AT = '2026-12-01T15:00:00.000Z';
const OLDER_CONVERSATION_ID = 'be5a1b4f-6273-4485-d021-4c5d6e7f8091';

type StoredRow = Record<string, unknown>;

type ConversationRow = {
  id: string;
  title: string | null;
  model: string;
  updatedAt: string;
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
  history?: LLMMessage[];
  fail?: boolean;
  conversationRows?: ConversationRow[];
  detailMessages?: MessageRow[];
  stream?: () => AsyncGenerator<string>;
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
  const updateWhere = vi.fn(() => Promise.resolve(undefined));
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

  const service = new ConversationsService(
    { client: { insert, select, update, delete: remove } } as unknown as DatabaseService,
    { get: () => MODEL } as unknown as ConfigService<Env, true>,
    { stream } as unknown as LLMProvider,
  );

  return { service, inserts, updates, stream, where, orderBy, remove };
}

async function collect(events: AsyncIterable<StreamEvent>): Promise<StreamEvent[]> {
  const result: StreamEvent[] = [];
  for await (const event of events) {
    result.push(event);
  }
  return result;
}

describe('ConversationsService', () => {
  it('creates a conversation, saves both messages, and emits token then done', async () => {
    const { service, inserts, updates, stream } = createService();
    const signal = new AbortController().signal;

    const events = await collect(service.create(USER_ID, CONTENT, signal));

    expect(events.map((event) => event.type)).toEqual(['token', 'token', 'done']);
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
    expect(stream).toHaveBeenCalledWith([{ role: MESSAGE_ROLE_USER, content: CONTENT }], signal);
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
    expect(stream).toHaveBeenCalledWith(history, signal);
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

    expect(events).toEqual([{ type: 'error', message: ASSISTANT_FAILED_MESSAGE }]);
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

  it('saves no reply and emits nothing when stopped before the first token', async () => {
    const controller = new AbortController();
    const { service, inserts, updates } = createService({
      stream: async function* () {
        controller.abort();
        if (controller.signal.aborted) {
          throw new Error(ABORTED_FAILURE);
        }
        yield FIRST_CHUNK;
      },
    });

    const events = await collect(service.create(USER_ID, CONTENT, controller.signal));

    expect(events).toEqual([]);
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

  it('opens a conversation with its messages in creation order', async () => {
    const conversation = {
      id: CONVERSATION_ID,
      title: null,
      model: MODEL,
      updatedAt: NEWER_UPDATED_AT,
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
});
