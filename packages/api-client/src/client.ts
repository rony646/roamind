import {
  accountPromptBodySchema,
  accountSchema,
  authTokensSchema,
  conversationDetailSchema,
  conversationListItemSchema,
  conversationPromptBodySchema,
  loginBodySchema,
  messageBodySchema,
  refreshTokenBodySchema,
  registerBodySchema,
  type Account,
  type AuthTokens,
  type ConversationDetail,
  type ConversationListItem,
  type LoginBody,
  type RegisterBody,
  type StreamEvent,
} from '@roamind/shared';
import {
  BEARER_SCHEME,
  CONVERSATIONS_PATH,
  conversationPath,
  CREATE_CONVERSATION_PATH,
  EMPTY_STREAM_MESSAGE,
  HTTP_DELETE,
  HTTP_GET,
  HTTP_NO_CONTENT,
  HTTP_PATCH,
  HTTP_POST,
  HTTP_UNAUTHORIZED,
  INVALID_CONVERSATION_LIST_MESSAGE,
  JSON_MEDIA_TYPE,
  LOGIN_PATH,
  LOGOUT_PATH,
  ME_PATH,
  messagesPath,
  MISSING_REFRESH_TOKEN_MESSAGE,
  REFRESH_PATH,
  REGISTER_PATH,
  regeneratePath,
  REQUEST_FAILED_MESSAGE,
  SSE_MEDIA_TYPE,
  HEALTH_PATH,
  HEALTH_TIMEOUT_MS,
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
  health(): Promise<void>;
  login(body: LoginBody): Promise<AuthTokens>;
  register(body: RegisterBody): Promise<AuthTokens>;
  hasSession(): Promise<boolean>;
  logout(): Promise<void>;
  createConversation(content: string, signal?: AbortSignal): AsyncIterable<StreamEvent>;
  sendMessage(
    conversationId: string,
    content: string,
    signal?: AbortSignal,
  ): AsyncIterable<StreamEvent>;
  regenerate(conversationId: string, signal?: AbortSignal): AsyncIterable<StreamEvent>;
  listConversations(): Promise<ConversationListItem[]>;
  getConversation(conversationId: string): Promise<ConversationDetail>;
  deleteConversation(conversationId: string): Promise<void>;
  getMe(): Promise<Account>;
  updateAccountPrompt(defaultSystemPrompt: string | null): Promise<Account>;
  updateConversationPrompt(conversationId: string, systemPrompt: string | null): Promise<void>;
};

export function createClient(options: ClientOptions): ApiClient {
  const baseUrl = trimTrailingSlash(options.baseUrl);
  let refreshInFlight: Promise<void> | null = null;

  return {
    health,
    login,
    register,
    hasSession,
    logout,
    createConversation,
    sendMessage,
    regenerate,
    listConversations,
    getConversation,
    deleteConversation,
    getMe,
    updateAccountPrompt,
    updateConversationPrompt,
  };

  async function login(body: LoginBody): Promise<AuthTokens> {
    return requestTokens(LOGIN_PATH, loginBodySchema.parse(body));
  }

  async function register(body: RegisterBody): Promise<AuthTokens> {
    return requestTokens(REGISTER_PATH, registerBodySchema.parse(body));
  }

  async function health(): Promise<void> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), HEALTH_TIMEOUT_MS);
    try {
      const response = await options.fetch(url(HEALTH_PATH), {
        method: HTTP_GET,
        signal: controller.signal,
      });
      if (!response.ok) {
        throw await readApiError(response);
      }
    } finally {
      clearTimeout(timer);
    }
  }

  async function requestTokens(path: string, body: LoginBody | RegisterBody): Promise<AuthTokens> {
    const response = await options.fetch(url(path), {
      method: HTTP_POST,
      headers: requestHeaders(JSON_MEDIA_TYPE, null),
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      throw await readApiError(response);
    }

    const tokens = authTokensSchema.parse(await response.json());
    await options.tokenStore.setTokens(tokens);
    return tokens;
  }

  async function hasSession(): Promise<boolean> {
    return (await options.tokenStore.getRefreshToken()) !== null;
  }

  async function logout(): Promise<void> {
    const refreshToken = await options.tokenStore.getRefreshToken();
    await options.tokenStore.clear();
    if (refreshToken) {
      await options.fetch(url(LOGOUT_PATH), {
        method: HTTP_POST,
        headers: requestHeaders(JSON_MEDIA_TYPE, null),
        body: JSON.stringify(refreshTokenBodySchema.parse({ refreshToken })),
      });
    }
  }

  async function* createConversation(
    content: string,
    signal?: AbortSignal,
  ): AsyncGenerator<StreamEvent> {
    yield* postStream(CREATE_CONVERSATION_PATH, messageBodySchema.parse({ content }), signal);
  }

  async function* sendMessage(
    conversationId: string,
    content: string,
    signal?: AbortSignal,
  ): AsyncGenerator<StreamEvent> {
    yield* postStream(messagesPath(conversationId), messageBodySchema.parse({ content }), signal);
  }

  async function* regenerate(
    conversationId: string,
    signal?: AbortSignal,
  ): AsyncGenerator<StreamEvent> {
    yield* postStream(regeneratePath(conversationId), null, signal);
  }

  async function listConversations(): Promise<ConversationListItem[]> {
    const response = await request(CONVERSATIONS_PATH, HTTP_GET, null, JSON_MEDIA_TYPE, true);
    if (!response.ok) {
      throw await readApiError(response);
    }
    return parseConversationList(await response.json());
  }

  async function getConversation(conversationId: string): Promise<ConversationDetail> {
    const response = await request(
      conversationPath(conversationId),
      HTTP_GET,
      null,
      JSON_MEDIA_TYPE,
      true,
    );
    if (!response.ok) {
      throw await readApiError(response);
    }
    return conversationDetailSchema.parse(await response.json());
  }

  async function deleteConversation(conversationId: string): Promise<void> {
    const response = await request(
      conversationPath(conversationId),
      HTTP_DELETE,
      null,
      JSON_MEDIA_TYPE,
      true,
    );
    if (response.status === HTTP_NO_CONTENT) {
      return;
    }
    throw await readApiError(response);
  }

  async function getMe(): Promise<Account> {
    const response = await request(ME_PATH, HTTP_GET, null, JSON_MEDIA_TYPE, true);
    if (!response.ok) {
      throw await readApiError(response);
    }
    return accountSchema.parse(await response.json());
  }

  async function updateAccountPrompt(defaultSystemPrompt: string | null): Promise<Account> {
    const response = await request(
      ME_PATH,
      HTTP_PATCH,
      accountPromptBodySchema.parse({ defaultSystemPrompt }),
      JSON_MEDIA_TYPE,
      true,
    );
    if (!response.ok) {
      throw await readApiError(response);
    }
    return accountSchema.parse(await response.json());
  }

  async function updateConversationPrompt(
    conversationId: string,
    systemPrompt: string | null,
  ): Promise<void> {
    const response = await request(
      conversationPath(conversationId),
      HTTP_PATCH,
      conversationPromptBodySchema.parse({ systemPrompt }),
      JSON_MEDIA_TYPE,
      true,
    );
    if (response.status === HTTP_NO_CONTENT) {
      return;
    }
    throw await readApiError(response);
  }

  async function* postStream(
    path: string,
    body: { content: string } | null,
    signal: AbortSignal | undefined,
  ): AsyncGenerator<StreamEvent> {
    try {
      yield* readStream(path, body, signal);
    } catch (error) {
      if (signal?.aborted) {
        return;
      }
      throw error;
    }
  }

  async function* readStream(
    path: string,
    body: { content: string } | null,
    signal: AbortSignal | undefined,
  ): AsyncGenerator<StreamEvent> {
    const response = await request(path, HTTP_POST, body, SSE_MEDIA_TYPE, true, signal);
    if (!response.ok) {
      throw await readApiError(response);
    }
    if (!response.body) {
      throw new ApiError(response.status, EMPTY_STREAM_MESSAGE);
    }
    yield* readServerSentEvents(response.body);
  }

  async function request(
    path: string,
    method: string,
    body: unknown,
    accept: string,
    retry: boolean,
    signal?: AbortSignal,
  ): Promise<Response> {
    const accessToken = await options.tokenStore.getAccessToken();
    const response = await options.fetch(url(path), {
      method,
      headers: requestHeaders(accept, accessToken, body !== null),
      body: body === null ? undefined : JSON.stringify(body),
      signal,
    });

    if (response.status !== HTTP_UNAUTHORIZED || !retry) {
      return response;
    }

    await response.body?.cancel();
    await refreshTokens();
    return request(path, method, body, accept, false, signal);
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

function requestHeaders(
  accept: string,
  accessToken: string | null,
  jsonBody = true,
): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: accept,
  };
  if (jsonBody) {
    headers['Content-Type'] = JSON_MEDIA_TYPE;
  }
  if (accessToken) {
    headers.Authorization = `${BEARER_SCHEME} ${accessToken}`;
  }
  return headers;
}

function parseConversationList(body: unknown): ConversationListItem[] {
  if (!Array.isArray(body)) {
    throw new Error(INVALID_CONVERSATION_LIST_MESSAGE);
  }
  return body.map((item) => conversationListItemSchema.parse(item));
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
