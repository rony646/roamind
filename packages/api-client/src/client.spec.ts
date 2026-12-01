import type { AuthTokens, StreamEvent } from '@roamind/shared';
import { describe, expect, it } from 'vitest';
import { createClient, type TokenStore } from './client.js';
import { HTTP_UNAUTHORIZED, JSON_MEDIA_TYPE, SSE_MEDIA_TYPE } from './constants.js';
import { ApiError } from './errors.js';

const BASE_URL = 'http://api.test';
const EMAIL = 'ada@example.com';
const PASSWORD = 'password1';
const CONTENT = 'Hello';
const ACCESS_TOKEN = 'access-token';
const REFRESH_TOKEN = 'refresh-token';
const NEXT_ACCESS_TOKEN = 'next-access-token';
const NEXT_REFRESH_TOKEN = 'next-refresh-token';
const CONVERSATION_ID = '8b2d8e1c-3f40-4152-ad9e-1f2a3b4c5d6e';
const MESSAGE_ID = '9c3e9f2d-4051-4263-be0f-2a3b4c5d6e7f';
const HTTP_OK = 200;
const TOKEN_PREFIX = 'data: {"type":"token","con';
const TOKEN_SUFFIX = 'tent":"Hi"}\n\n';
const DONE_FRAME = `data: {"type":"done","conversationId":"${CONVERSATION_ID}","messageId":"${MESSAGE_ID}"}\n\n`;
const UNAUTHORIZED_MESSAGE = 'Unauthorized';
const INVALID_REFRESH_TOKEN_MESSAGE = 'Invalid refresh token';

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

function createFetch(handler: (request: RecordedRequest) => Response | Promise<Response>): {
  fetch: typeof fetch;
  requests: RecordedRequest[];
} {
  const requests: RecordedRequest[] = [];
  const fetchImpl: typeof fetch = async (input, init) => {
    const headers = new Headers(init?.headers);
    const rawBody = init?.body;
    const request = {
      url: String(input),
      authorization: headers.get('authorization'),
      body: typeof rawBody === 'string' ? (JSON.parse(rawBody) as unknown) : null,
    };
    requests.push(request);
    return handler(request);
  };
  return { fetch: fetchImpl, requests };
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

async function collect(events: AsyncIterable<StreamEvent>): Promise<StreamEvent[]> {
  const result: StreamEvent[] = [];
  for await (const event of events) {
    result.push(event);
  }
  return result;
}

describe('createClient', () => {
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
});
