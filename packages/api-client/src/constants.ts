export const HTTP_GET = 'GET';
export const HTTP_POST = 'POST';
export const HTTP_DELETE = 'DELETE';
export const HTTP_PATCH = 'PATCH';
export const HTTP_UNAUTHORIZED = 401;
export const HTTP_NO_CONTENT = 204;

export const JSON_MEDIA_TYPE = 'application/json';
export const SSE_MEDIA_TYPE = 'text/event-stream';

export const BEARER_SCHEME = 'Bearer';

export const LOGIN_PATH = '/auth/login';
export const REGISTER_PATH = '/auth/register';
export const REFRESH_PATH = '/auth/refresh';
export const LOGOUT_PATH = '/auth/logout';
export const ME_PATH = '/users/me';
export const CREATE_CONVERSATION_PATH = '/conversations/create';
export const CONVERSATIONS_PATH = '/conversations';
export const HEALTH_PATH = '/health';
export const HEALTH_TIMEOUT_MS = 10000;

export const SSE_FRAME_SEPARATOR = '\n\n';
export const SSE_DATA_PREFIX = 'data: ';
export const SSE_LINE_SEPARATOR = '\n';
export const CARRIAGE_RETURN = '\r';

export const REQUEST_FAILED_MESSAGE = 'Request failed';
export const MISSING_REFRESH_TOKEN_MESSAGE = 'Refresh token is missing';
export const EMPTY_STREAM_MESSAGE = 'Stream response has no body';
export const INVALID_STREAM_EVENT_MESSAGE = 'Stream event is invalid';
export const INVALID_CONVERSATION_LIST_MESSAGE = 'Conversation list is invalid';

export function messagesPath(conversationId: string): string {
  return `/conversations/${conversationId}/messages`;
}

export function conversationPath(conversationId: string): string {
  return `/conversations/${conversationId}`;
}

export function regeneratePath(conversationId: string): string {
  return `/conversations/${conversationId}/regenerate`;
}
