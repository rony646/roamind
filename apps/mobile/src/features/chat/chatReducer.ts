import type { ConversationDetail, Message, StreamEvent } from '@roamind/shared';
import { ASSISTANT_ROLE, USER_ROLE } from '../../constants';

export type ChatRole = typeof USER_ROLE | typeof ASSISTANT_ROLE;

export type ChatMessage = {
  role: ChatRole;
  content: string;
};

export type ChatState = {
  conversationId: string | null;
  messages: ChatMessage[];
  pendingReply: string | null;
  replacedReply: ChatMessage | null;
  error: string | null;
};

export type ChatAction =
  | { type: 'opened'; conversation: ConversationDetail }
  | { type: 'sent'; content: string }
  | { type: 'regenerating' }
  | { type: 'received'; event: StreamEvent }
  | { type: 'ended' }
  | { type: 'failed'; message: string };

export function initialChatState(conversationId: string | null): ChatState {
  return {
    conversationId,
    messages: [],
    pendingReply: null,
    replacedReply: null,
    error: null,
  };
}

export function isStreaming(state: ChatState): boolean {
  return state.pendingReply !== null;
}

export function lastReply(state: ChatState): string | null {
  const last = state.messages.at(-1);
  return !isStreaming(state) && last?.role === ASSISTANT_ROLE ? last.content : null;
}

export function canRegenerate(state: ChatState): boolean {
  return !isStreaming(state) && state.conversationId !== null && state.messages.length > 0;
}

export function chatReducer(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case 'opened':
      return {
        ...state,
        conversationId: action.conversation.id,
        messages: toChatMessages(action.conversation.messages),
        error: null,
      };
    case 'sent':
      return {
        ...state,
        messages: [...state.messages, { role: USER_ROLE, content: action.content }],
        pendingReply: '',
        replacedReply: null,
        error: null,
      };
    case 'regenerating':
      return startRegenerating(state);
    case 'received':
      return receive(state, action.event);
    case 'ended':
      return finishReply(state);
    case 'failed':
      return dropReply(state, action.message);
  }
}

function startRegenerating(state: ChatState): ChatState {
  const last = state.messages.at(-1);
  const replacesLast = last?.role === ASSISTANT_ROLE;
  return {
    ...state,
    messages: replacesLast ? state.messages.slice(0, -1) : state.messages,
    pendingReply: '',
    replacedReply: replacesLast ? last : null,
    error: null,
  };
}

function receive(state: ChatState, event: StreamEvent): ChatState {
  switch (event.type) {
    case 'start':
      return { ...state, conversationId: event.conversationId };
    case 'token':
      return state.pendingReply === null
        ? state
        : { ...state, pendingReply: state.pendingReply + event.content };
    case 'done':
      return finishReply({ ...state, conversationId: event.conversationId });
    case 'error':
      return dropReply(state, event.message);
  }
}

function finishReply(state: ChatState): ChatState {
  if (state.pendingReply === null) {
    return state;
  }
  if (state.pendingReply.length === 0) {
    return { ...restoreReplaced(state), pendingReply: null };
  }
  return {
    ...state,
    messages: [...state.messages, { role: ASSISTANT_ROLE, content: state.pendingReply }],
    pendingReply: null,
    replacedReply: null,
  };
}

function dropReply(state: ChatState, message: string): ChatState {
  return { ...restoreReplaced(state), pendingReply: null, error: message };
}

function restoreReplaced(state: ChatState): ChatState {
  if (!state.replacedReply) {
    return state;
  }
  return {
    ...state,
    messages: [...state.messages, state.replacedReply],
    replacedReply: null,
  };
}

function toChatMessages(messages: Message[]): ChatMessage[] {
  return messages.flatMap((message) =>
    message.role === USER_ROLE || message.role === ASSISTANT_ROLE
      ? [{ role: message.role, content: message.content }]
      : [],
  );
}
