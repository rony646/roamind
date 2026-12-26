import type { AuthTokens, StreamEvent } from '@roamind/shared';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createClient, type TokenStore } from './client.js';
import {
  HEALTH_TIMEOUT_MS,
  HTTP_UNAUTHORIZED,
  JSON_MEDIA_TYPE,
  SSE_MEDIA_TYPE,
} from './constants.js';
import { ApiError } from './errors.js';

const BASE_URL = 'http://api.test';
const EMAIL = 'ada@example.com';
const NAME = 'Ada Lovelace';
const TAKEN_MESSAGE = 'Email is already registered';
const HTTP_CONFLICT = 409;
const HTTP_SERVICE_UNAVAILABLE = 503;
const UNAVAILABLE_MESSAGE = 'Service unavailable';
const PASSWORD = 'password1';
const CONTENT = 'Hello';
const ACCESS_TOKEN = 'access-token';
const REFRESH_TOKEN = 'refresh-token';
const NEXT_ACCESS_TOKEN = 'next-access-token';
const NEXT_REFRESH_TOKEN = 'next-refresh-token';
const CONVERSATION_ID = '8b2d8e1c-3f40-4152-ad9e-1f2a3b4c5d6e';
const MESSAGE_ID = '9c3e9f2d-4051-4263-be0f-2a3b4c5d6e7f';
const HTTP_OK = 200;
const HTTP_NOT_FOUND = 404;
const HTTP_NO_CONTENT = 204;
const NEWER_UPDATED_AT = '2026-12-01T16:00:00.000Z';
const OLDER_UPDATED_AT = '2026-12-01T15:00:00.000Z';
const OLDER_CONVERSATION_ID = 'be5a1b4f-6273-4485-a021-4c5d6e7f8091';
const NOT_FOUND_MESSAGE = 'Conversation not found';
const MODEL = 'deepseek-v4.1-flash-1017-uncensored';
const TOKEN_PREFIX = 'data: {"type":"token","con';
const TOKEN_SUFFIX = 'tent":"Hi"}\n\n';
const DONE_FRAME = `data: {"type":"done","conversationId":"${CONVERSATION_ID}","messageId":"${MESSAGE_ID}"}\n\n`;
const UNAUTHORIZED_MESSAGE = 'Unauthorized';
const INVALID_REFRESH_TOKEN_MESSAGE = 'Invalid refresh token';
const NETWORK_FAILURE_MESSAGE = 'Network request failed';
const USER_ID = '6f0b6c9a-1d2e-4f3a-8b7c-9d0e1f2a3b4c';
const ACCOUNT_PROMPT = 'Answer in Portuguese.';
const CONVERSATION_PROMPT = 'Act as an English teacher.';
const BLANK_PROMPT = '  \n ';
const HTTP_GET = 'GET';
const HTTP_PATCH = 'PATCH';

type StoredTokens = AuthTokens | null;

type RecordedRequest = {
  url: string;
  authorization: string | null;
  body: unknown;
};

function createStore(initial: StoredTokens = null): TokenStore & { tokens: StoredTokens } {
  let tokens = initial;
  return {
    get tokens() {
      return tokens;
    },
    async getAccessToken() {
      return tokens?.accessToken ?? null;
    },
    async getRefreshToken() {
      return tokens?.refreshToken ?? null;
    },
    async setTokens(next) {
      tokens = next;
    },
    async clear() {
      tokens = null;
    },
  };
}

function createFetch(
  handler: (request: RecordedRequest, signal: AbortSignal | null) => Response | Promise<Response>,
): {
  fetch: typeof fetch;
  requests: RecordedRequest[];
  signals: (AbortSignal | null)[];
  methods: string[];
} {
  const requests: RecordedRequest[] = [];
  const signals: (AbortSignal | null)[] = [];
  const methods: string[] = [];
  const fetchImpl: typeof fetch = async (input, init) => {
    const headers = new Headers(init?.headers);
    const rawBody = init?.body;
    const request = {
      url: String(input),
      authorization: headers.get('authorization'),
      body: typeof rawBody === 'string' ? (JSON.parse(rawBody) as unknown) : null,
    };
    const signal = init?.signal ?? null;
    requests.push(request);
    signals.push(signal);
    methods.push(init?.method ?? HTTP_GET);
    return handler(request, signal);
  };
  return { fetch: fetchImpl, requests, signals, methods };
}

function jsonResponse(body: unknown, status = HTTP_OK): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': JSON_MEDIA_TYPE },
  });
}

function streamResponse(chunks: string[]): Response {
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) {
        controller.enqueue(encoder.encode(chunk));
      }
      controller.close();
    },
  });
  return new Response(stream, {
    status: HTTP_OK,
    headers: { 'Content-Type': SSE_MEDIA_TYPE },
  });
}

function openStreamResponse(firstChunk: string, signal: AbortSignal | null): Response {
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(new TextEncoder().encode(firstChunk));
      signal?.addEventListener('abort', () => controller.error(signal.reason));
    },
  });
  return new Response(stream, {
    status: HTTP_OK,
    headers: { 'Content-Type': SSE_MEDIA_TYPE },
  });
}

function rejectWhenAborted(signal: AbortSignal | null): Promise<Response> {
  return new Promise((_resolve, reject) => {
    signal?.addEventListener('abort', () => reject(signal.reason));
  });
}

async function collect(events: AsyncIterable<StreamEvent>): Promise<StreamEvent[]> {
  const result: StreamEvent[] = [];
  for await (const event of events) {
    result.push(event);
  }
  return result;
}

describe('createClient', () => {
  describe('health', () => {
    afterEach(() => {
      vi.useRealTimers();
    });

    it('pings the health route without a token', async () => {
      const store = createStore({ accessToken: ACCESS_TOKEN, refreshToken: REFRESH_TOKEN });
      const { fetch, requests, methods } = createFetch(() => jsonResponse({ status: 'ok' }));
      const client = createClient({ baseUrl: BASE_URL, fetch, tokenStore: store });

      await expect(client.health()).resolves.toBeUndefined();
      expect(methods).toEqual([HTTP_GET]);
      expect(requests).toEqual([{ url: `${BASE_URL}/health`, authorization: null, body: null }]);
    });

    it('rejects when the server is not healthy', async () => {
      const { fetch } = createFetch(() =>
        jsonResponse({ message: UNAVAILABLE_MESSAGE }, HTTP_SERVICE_UNAVAILABLE),
      );
      const client = createClient({ baseUrl: BASE_URL, fetch, tokenStore: createStore() });

      await expect(client.health()).rejects.toMatchObject({
        status: HTTP_SERVICE_UNAVAILABLE,
        message: UNAVAILABLE_MESSAGE,
      });
    });

    it('gives up after the timeout', async () => {
      vi.useFakeTimers();
      const { fetch, signals } = createFetch(
        (_request, signal) =>
          new Promise<Response>((_resolve, reject) => {
            signal?.addEventListener('abort', () => reject(signal.reason));
          }),
      );
      const client = createClient({ baseUrl: BASE_URL, fetch, tokenStore: createStore() });

      const ping = client.health();
      const settled = expect(ping).rejects.toBeDefined();
      await vi.advanceTimersByTimeAsync(HEALTH_TIMEOUT_MS);

      await settled;
      expect(signals[0]?.aborted).toBe(true);
    });
  });

  it('stores the tokens returned by login', async () => {
    const store = createStore();
    const { fetch, requests } = createFetch(() =>
      jsonResponse({ accessToken: ACCESS_TOKEN, refreshToken: REFRESH_TOKEN }),
    );
    const client = createClient({ baseUrl: BASE_URL, fetch, tokenStore: store });

    await expect(client.login({ email: EMAIL, password: PASSWORD })).resolves.toEqual({
      accessToken: ACCESS_TOKEN,
      refreshToken: REFRESH_TOKEN,
    });
    expect(store.tokens).toEqual({ accessToken: ACCESS_TOKEN, refreshToken: REFRESH_TOKEN });
    expect(requests).toEqual([
      {
        url: `${BASE_URL}/auth/login`,
        authorization: null,
        body: { email: EMAIL, password: PASSWORD },
      },
    ]);
  });

  it('registers and stores the returned tokens', async () => {
    const store = createStore();
    const { fetch, requests } = createFetch(() =>
      jsonResponse({ accessToken: ACCESS_TOKEN, refreshToken: REFRESH_TOKEN }),
    );
    const client = createClient({ baseUrl: BASE_URL, fetch, tokenStore: store });

    await expect(
      client.register({ name: NAME, email: EMAIL, password: PASSWORD }),
    ).resolves.toEqual({ accessToken: ACCESS_TOKEN, refreshToken: REFRESH_TOKEN });
    expect(store.tokens).toEqual({ accessToken: ACCESS_TOKEN, refreshToken: REFRESH_TOKEN });
    expect(requests).toEqual([
      {
        url: `${BASE_URL}/auth/register`,
        authorization: null,
        body: { name: NAME, email: EMAIL, password: PASSWORD },
      },
    ]);
  });

  it('keeps the store empty when register is refused', async () => {
    const store = createStore();
    const { fetch } = createFetch(() => jsonResponse({ message: TAKEN_MESSAGE }, HTTP_CONFLICT));
    const client = createClient({ baseUrl: BASE_URL, fetch, tokenStore: store });

    await expect(
      client.register({ name: NAME, email: EMAIL, password: PASSWORD }),
    ).rejects.toMatchObject({ status: HTTP_CONFLICT, message: TAKEN_MESSAGE });
    expect(store.tokens).toBeNull();
  });

  it('has a session only while a refresh token is stored', async () => {
    const { fetch, requests } = createFetch(() => jsonResponse({}));
    const signedOut = createClient({ baseUrl: BASE_URL, fetch, tokenStore: createStore() });
    const signedIn = createClient({
      baseUrl: BASE_URL,
      fetch,
      tokenStore: createStore({ accessToken: ACCESS_TOKEN, refreshToken: REFRESH_TOKEN }),
    });

    await expect(signedOut.hasSession()).resolves.toBe(false);
    await expect(signedIn.hasSession()).resolves.toBe(true);
    expect(requests).toEqual([]);
  });

  it('revokes the refresh token and clears the store on logout', async () => {
    const store = createStore({ accessToken: ACCESS_TOKEN, refreshToken: REFRESH_TOKEN });
    const { fetch, requests } = createFetch(() => new Response(null, { status: HTTP_NO_CONTENT }));
    const client = createClient({ baseUrl: BASE_URL, fetch, tokenStore: store });

    await client.logout();

    expect(requests).toEqual([
      {
        url: `${BASE_URL}/auth/logout`,
        authorization: null,
        body: { refreshToken: REFRESH_TOKEN },
      },
    ]);
    expect(store.tokens).toBeNull();
  });

  it('clears the store on logout even when the server cannot be reached', async () => {
    const store = createStore({ accessToken: ACCESS_TOKEN, refreshToken: REFRESH_TOKEN });
    const { fetch } = createFetch(() => Promise.reject(new TypeError(NETWORK_FAILURE_MESSAGE)));
    const client = createClient({ baseUrl: BASE_URL, fetch, tokenStore: store });

    await expect(client.logout()).rejects.toThrow(NETWORK_FAILURE_MESSAGE);
    expect(store.tokens).toBeNull();
  });

  it('refreshes once and retries a private call after a 401', async () => {
    const store = createStore({ accessToken: ACCESS_TOKEN, refreshToken: REFRESH_TOKEN });
    let sendAttempts = 0;
    const { fetch, requests } = createFetch((request) => {
      if (request.url.endsWith('/auth/refresh')) {
        return jsonResponse({
          accessToken: NEXT_ACCESS_TOKEN,
          refreshToken: NEXT_REFRESH_TOKEN,
        });
      }
      sendAttempts += 1;
      if (sendAttempts === 1) {
        return jsonResponse({ message: UNAUTHORIZED_MESSAGE }, HTTP_UNAUTHORIZED);
      }
      return streamResponse([`${TOKEN_PREFIX}${TOKEN_SUFFIX}`, DONE_FRAME]);
    });
    const client = createClient({ baseUrl: BASE_URL, fetch, tokenStore: store });

    const events = await collect(client.sendMessage(CONVERSATION_ID, CONTENT));

    expect(events).toEqual([
      { type: 'token', content: 'Hi' },
      { type: 'done', conversationId: CONVERSATION_ID, messageId: MESSAGE_ID },
    ]);
    expect(store.tokens).toEqual({
      accessToken: NEXT_ACCESS_TOKEN,
      refreshToken: NEXT_REFRESH_TOKEN,
    });
    expect(requests.map((request) => request.url)).toEqual([
      `${BASE_URL}/conversations/${CONVERSATION_ID}/messages`,
      `${BASE_URL}/auth/refresh`,
      `${BASE_URL}/conversations/${CONVERSATION_ID}/messages`,
    ]);
    expect(requests.at(0)?.authorization).toBe(`Bearer ${ACCESS_TOKEN}`);
    expect(requests.at(1)?.body).toEqual({ refreshToken: REFRESH_TOKEN });
    expect(requests.at(-1)?.authorization).toBe(`Bearer ${NEXT_ACCESS_TOKEN}`);
  });

  it('clears the store when refresh fails', async () => {
    const store = createStore({ accessToken: ACCESS_TOKEN, refreshToken: REFRESH_TOKEN });
    const { fetch, requests } = createFetch((request) => {
      if (request.url.endsWith('/auth/refresh')) {
        return jsonResponse({ message: INVALID_REFRESH_TOKEN_MESSAGE }, HTTP_UNAUTHORIZED);
      }
      return jsonResponse({ message: UNAUTHORIZED_MESSAGE }, HTTP_UNAUTHORIZED);
    });
    const client = createClient({ baseUrl: BASE_URL, fetch, tokenStore: store });

    await expect(collect(client.createConversation(CONTENT))).rejects.toBeInstanceOf(ApiError);
    expect(store.tokens).toBeNull();
    expect(requests.map((request) => request.url)).toEqual([
      `${BASE_URL}/conversations/create`,
      `${BASE_URL}/auth/refresh`,
    ]);
  });

  it('yields events when a line is split across reads', async () => {
    const store = createStore({ accessToken: ACCESS_TOKEN, refreshToken: REFRESH_TOKEN });
    const { fetch } = createFetch(() => streamResponse([TOKEN_PREFIX, TOKEN_SUFFIX, DONE_FRAME]));
    const client = createClient({ baseUrl: BASE_URL, fetch, tokenStore: store });

    await expect(collect(client.createConversation(CONTENT))).resolves.toEqual([
      { type: 'token', content: 'Hi' },
      { type: 'done', conversationId: CONVERSATION_ID, messageId: MESSAGE_ID },
    ]);
  });

  it('returns conversations newest first', async () => {
    const newer = {
      id: CONVERSATION_ID,
      title: null,
      model: MODEL,
      updatedAt: NEWER_UPDATED_AT,
    };
    const older = {
      id: OLDER_CONVERSATION_ID,
      title: 'Older',
      model: MODEL,
      updatedAt: OLDER_UPDATED_AT,
    };
    const store = createStore({ accessToken: ACCESS_TOKEN, refreshToken: REFRESH_TOKEN });
    const { fetch, requests } = createFetch(() => jsonResponse([newer, older]));
    const client = createClient({ baseUrl: BASE_URL, fetch, tokenStore: store });

    await expect(client.listConversations()).resolves.toEqual([newer, older]);
    expect(requests).toEqual([
      {
        url: `${BASE_URL}/conversations`,
        authorization: `Bearer ${ACCESS_TOKEN}`,
        body: null,
      },
    ]);
  });

  it('returns 404 when opening a missing conversation', async () => {
    const store = createStore({ accessToken: ACCESS_TOKEN, refreshToken: REFRESH_TOKEN });
    const { fetch } = createFetch(() =>
      jsonResponse({ message: NOT_FOUND_MESSAGE }, HTTP_NOT_FOUND),
    );
    const client = createClient({ baseUrl: BASE_URL, fetch, tokenStore: store });

    await expect(client.getConversation(CONVERSATION_ID)).rejects.toMatchObject({
      status: HTTP_NOT_FOUND,
      message: NOT_FOUND_MESSAGE,
    });
  });

  it('returns 404 when deleting a missing conversation', async () => {
    const store = createStore({ accessToken: ACCESS_TOKEN, refreshToken: REFRESH_TOKEN });
    const { fetch } = createFetch(() =>
      jsonResponse({ message: NOT_FOUND_MESSAGE }, HTTP_NOT_FOUND),
    );
    const client = createClient({ baseUrl: BASE_URL, fetch, tokenStore: store });

    await expect(client.deleteConversation(CONVERSATION_ID)).rejects.toMatchObject({
      status: HTTP_NOT_FOUND,
    });
  });

  it('deletes a conversation with an empty response', async () => {
    const store = createStore({ accessToken: ACCESS_TOKEN, refreshToken: REFRESH_TOKEN });
    const { fetch } = createFetch(() => new Response(null, { status: HTTP_NO_CONTENT }));
    const client = createClient({ baseUrl: BASE_URL, fetch, tokenStore: store });

    await expect(client.deleteConversation(CONVERSATION_ID)).resolves.toBeUndefined();
  });

  it('aborts the request and ends quietly when stopped mid-stream', async () => {
    const controller = new AbortController();
    const { fetch, signals } = createFetch((_request, signal) =>
      openStreamResponse(`${TOKEN_PREFIX}${TOKEN_SUFFIX}`, signal),
    );
    const client = createClient({
      baseUrl: BASE_URL,
      fetch,
      tokenStore: createStore({ accessToken: ACCESS_TOKEN, refreshToken: REFRESH_TOKEN }),
    });

    const events: StreamEvent[] = [];
    for await (const event of client.createConversation(CONTENT, controller.signal)) {
      events.push(event);
      controller.abort();
    }

    expect(events).toEqual([{ type: 'token', content: 'Hi' }]);
    expect(signals[0]?.aborted).toBe(true);
  });

  it('ends quietly when stopped before the response arrives', async () => {
    const controller = new AbortController();
    const { fetch, signals } = createFetch((_request, signal) => rejectWhenAborted(signal));
    const client = createClient({
      baseUrl: BASE_URL,
      fetch,
      tokenStore: createStore({ accessToken: ACCESS_TOKEN, refreshToken: REFRESH_TOKEN }),
    });

    const pending = collect(client.sendMessage(CONVERSATION_ID, CONTENT, controller.signal));
    await Promise.resolve();
    controller.abort();

    await expect(pending).resolves.toEqual([]);
    expect(signals[0]?.aborted).toBe(true);
  });

  it('regenerates with no body and yields the streamed reply', async () => {
    const { fetch, requests } = createFetch(() =>
      streamResponse([`${TOKEN_PREFIX}${TOKEN_SUFFIX}`, DONE_FRAME]),
    );
    const client = createClient({
      baseUrl: BASE_URL,
      fetch,
      tokenStore: createStore({ accessToken: ACCESS_TOKEN, refreshToken: REFRESH_TOKEN }),
    });

    const events = await collect(client.regenerate(CONVERSATION_ID));

    expect(events).toEqual([
      { type: 'token', content: 'Hi' },
      { type: 'done', conversationId: CONVERSATION_ID, messageId: MESSAGE_ID },
    ]);
    expect(requests).toEqual([
      {
        url: `${BASE_URL}/conversations/${CONVERSATION_ID}/regenerate`,
        authorization: `Bearer ${ACCESS_TOKEN}`,
        body: null,
      },
    ]);
  });

  describe('prompts', () => {
    const signedIn = () => createStore({ accessToken: ACCESS_TOKEN, refreshToken: REFRESH_TOKEN });
    const account = { id: USER_ID, name: NAME, email: EMAIL, defaultSystemPrompt: ACCOUNT_PROMPT };

    it('reads the signed-in account with its prompt', async () => {
      const { fetch, requests, methods } = createFetch(() => jsonResponse(account));
      const client = createClient({ baseUrl: BASE_URL, fetch, tokenStore: signedIn() });

      await expect(client.getMe()).resolves.toEqual(account);
      expect(requests[0]?.url).toBe(`${BASE_URL}/users/me`);
      expect(methods).toEqual([HTTP_GET]);
    });

    it('saves the account prompt trimmed', async () => {
      const { fetch, requests, methods } = createFetch(() => jsonResponse(account));
      const client = createClient({ baseUrl: BASE_URL, fetch, tokenStore: signedIn() });

      await expect(client.updateAccountPrompt(`  ${ACCOUNT_PROMPT}  `)).resolves.toEqual(account);
      expect(requests).toEqual([
        {
          url: `${BASE_URL}/users/me`,
          authorization: `Bearer ${ACCESS_TOKEN}`,
          body: { defaultSystemPrompt: ACCOUNT_PROMPT },
        },
      ]);
      expect(methods).toEqual([HTTP_PATCH]);
    });

    it('sends a blank account prompt as null', async () => {
      const cleared = { ...account, defaultSystemPrompt: null };
      const { fetch, requests } = createFetch(() => jsonResponse(cleared));
      const client = createClient({ baseUrl: BASE_URL, fetch, tokenStore: signedIn() });

      await expect(client.updateAccountPrompt(BLANK_PROMPT)).resolves.toEqual(cleared);
      expect(requests[0]?.body).toEqual({ defaultSystemPrompt: null });
    });

    it('saves a conversation prompt with an empty response', async () => {
      const { fetch, requests, methods } = createFetch(
        () => new Response(null, { status: HTTP_NO_CONTENT }),
      );
      const client = createClient({ baseUrl: BASE_URL, fetch, tokenStore: signedIn() });

      await expect(
        client.updateConversationPrompt(CONVERSATION_ID, CONVERSATION_PROMPT),
      ).resolves.toBeUndefined();
      expect(requests).toEqual([
        {
          url: `${BASE_URL}/conversations/${CONVERSATION_ID}`,
          authorization: `Bearer ${ACCESS_TOKEN}`,
          body: { systemPrompt: CONVERSATION_PROMPT },
        },
      ]);
      expect(methods).toEqual([HTTP_PATCH]);
    });

    it('returns 404 when the conversation to update is missing', async () => {
      const { fetch } = createFetch(() =>
        jsonResponse({ message: NOT_FOUND_MESSAGE }, HTTP_NOT_FOUND),
      );
      const client = createClient({ baseUrl: BASE_URL, fetch, tokenStore: signedIn() });

      await expect(client.updateConversationPrompt(CONVERSATION_ID, null)).rejects.toMatchObject({
        status: HTTP_NOT_FOUND,
        message: NOT_FOUND_MESSAGE,
      });
    });

    it('opens a conversation with its prompt', async () => {
      const detail = {
        id: CONVERSATION_ID,
        title: null,
        model: MODEL,
        updatedAt: NEWER_UPDATED_AT,
        systemPrompt: CONVERSATION_PROMPT,
        messages: [],
      };
      const { fetch } = createFetch(() => jsonResponse(detail));
      const client = createClient({ baseUrl: BASE_URL, fetch, tokenStore: signedIn() });

      await expect(client.getConversation(CONVERSATION_ID)).resolves.toEqual(detail);
    });
  });
});
