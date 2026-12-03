import {
  authTokensSchema,
  loginBodySchema,
  messageBodySchema,
  refreshTokenBodySchema,
  type AuthTokens,
  type LoginBody,
  type StreamEvent,
} from '@roamind/shared';
import {
  BEARER_SCHEME,
  CREATE_CONVERSATION_PATH,
  EMPTY_STREAM_MESSAGE,
  HTTP_POST,
  HTTP_UNAUTHORIZED,
  JSON_MEDIA_TYPE,
  LOGIN_PATH,
  messagesPath,
  MISSING_REFRESH_TOKEN_MESSAGE,
  REFRESH_PATH,
  REQUEST_FAILED_MESSAGE,
  SSE_MEDIA_TYPE,
} from './constants.js';
import { ApiError } from './errors.js';
import { readServerSentEvents } from './sse.js';

export type TokenStore = {
  getAccessToken(): Promise<string | null>;
  getRefreshToken(): Promise<string | null>;
  setTokens(tokens: AuthTokens): Promise<void>;
  clear(): Promise<void>;
};

export type ClientFetch = (input: string, init?: RequestInit) => Promise<Response>;

export type ClientOptions = {
  baseUrl: string;
  fetch: ClientFetch;
  tokenStore: TokenStore;
};

export type ApiClient = {
  login(body: LoginBody): Promise<AuthTokens>;
  createConversation(content: string): AsyncIterable<StreamEvent>;
  sendMessage(conversationId: string, content: string): AsyncIterable<StreamEvent>;
};

export function createClient(options: ClientOptions): ApiClient {
  const baseUrl = trimTrailingSlash(options.baseUrl);
  let refreshInFlight: Promise<void> | null = null;

  return {
    login,
    createConversation,
    sendMessage,
  };

  async function login(body: LoginBody): Promise<AuthTokens> {
    const response = await options.fetch(url(LOGIN_PATH), {
      method: HTTP_POST,
      headers: requestHeaders(JSON_MEDIA_TYPE, null),
      body: JSON.stringify(loginBodySchema.parse(body)),
    });

    if (!response.ok) {
      throw await readApiError(response);
    }

    const tokens = authTokensSchema.parse(await response.json());
    await options.tokenStore.setTokens(tokens);
    return tokens;
  }

  async function* createConversation(content: string): AsyncGenerator<StreamEvent> {
    yield* postStream(CREATE_CONVERSATION_PATH, messageBodySchema.parse({ content }));
  }

  async function* sendMessage(
    conversationId: string,
    content: string,
  ): AsyncGenerator<StreamEvent> {
    yield* postStream(messagesPath(conversationId), messageBodySchema.parse({ content }));
  }

  async function* postStream(path: string, body: { content: string }): AsyncGenerator<StreamEvent> {
    const response = await post(path, body, SSE_MEDIA_TYPE, true);
    if (!response.ok) {
      throw await readApiError(response);
    }
    if (!response.body) {
      throw new ApiError(response.status, EMPTY_STREAM_MESSAGE);
    }
    yield* readServerSentEvents(response.body);
  }

  async function post(
    path: string,
    body: unknown,
    accept: string,
    retry: boolean,
  ): Promise<Response> {
    const accessToken = await options.tokenStore.getAccessToken();
    const response = await options.fetch(url(path), {
      method: HTTP_POST,
      headers: requestHeaders(accept, accessToken),
      body: JSON.stringify(body),
    });

    if (response.status !== HTTP_UNAUTHORIZED || !retry) {
      return response;
    }

    await response.body?.cancel();
    await refreshTokens();
    return post(path, body, accept, false);
  }

  async function refreshTokens(): Promise<void> {
    if (!refreshInFlight) {
      refreshInFlight = refreshTokensOnce().finally(() => {
        refreshInFlight = null;
      });
    }
    await refreshInFlight;
  }

  async function refreshTokensOnce(): Promise<void> {
    const refreshToken = await options.tokenStore.getRefreshToken();
    if (!refreshToken) {
      await options.tokenStore.clear();
      throw new ApiError(HTTP_UNAUTHORIZED, MISSING_REFRESH_TOKEN_MESSAGE);
    }

    const response = await options.fetch(url(REFRESH_PATH), {
      method: HTTP_POST,
      headers: requestHeaders(JSON_MEDIA_TYPE, null),
      body: JSON.stringify(refreshTokenBodySchema.parse({ refreshToken })),
    });

    if (!response.ok) {
      await options.tokenStore.clear();
      throw await readApiError(response);
    }

    const tokens = authTokensSchema.parse(await response.json());
    await options.tokenStore.setTokens(tokens);
  }

  function url(path: string): string {
    return `${baseUrl}${path}`;
  }
}

function requestHeaders(accept: string, accessToken: string | null): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: accept,
    'Content-Type': JSON_MEDIA_TYPE,
  };
  if (accessToken) {
    headers.Authorization = `${BEARER_SCHEME} ${accessToken}`;
  }
  return headers;
}

async function readApiError(response: Response): Promise<ApiError> {
  return new ApiError(response.status, await readErrorMessage(response));
}

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const body: unknown = await response.json();
    if (isErrorBody(body)) {
      return body.message;
    }
  } catch {
    return response.statusText || REQUEST_FAILED_MESSAGE;
  }
  return response.statusText || REQUEST_FAILED_MESSAGE;
}

function isErrorBody(body: unknown): body is { message: string } {
  return (
    typeof body === 'object' &&
    body !== null &&
    'message' in body &&
    typeof body.message === 'string'
  );
}

function trimTrailingSlash(baseUrl: string): string {
  return baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
}
