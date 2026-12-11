export const ACCESS_TOKEN_KEY = 'roamind.access-token';
export const REFRESH_TOKEN_KEY = 'roamind.refresh-token';

export const TITLE = 'Roamind';
export const EMAIL_LABEL = 'Email';
export const PASSWORD_LABEL = 'Password';
export const LOGIN_LABEL = 'Log in';
export const LOGGING_IN_LABEL = 'Logging in';
export const MESSAGE_LABEL = 'Mensagem';
export const SEND_LABEL = 'Enviar';
export const STOP_LABEL = 'Parar';
export const REGENERATE_LABEL = 'Regenerar';
export const NEW_CHAT_LABEL = 'Nova conversa';
export const BACK_LABEL = 'Voltar';
export const DELETE_LABEL = 'Apagar';
export const CANCEL_LABEL = 'Cancelar';
export const DELETE_CONVERSATION_TITLE = 'Apagar conversa';
export const DELETE_CONVERSATION_MESSAGE = 'Isso apaga a conversa e as mensagens.';
export const NEW_CONVERSATION_ID = 'new';
export const CHAT_ROUTE = '/chat/[id]';
export const USER_ROLE = 'user';
export const ASSISTANT_ROLE = 'assistant';
export const MISSING_API_URL_MESSAGE = 'Set EXPO_PUBLIC_API_URL and restart Expo.';
export const UNKNOWN_ERROR_MESSAGE = 'Something went wrong.';

export const SCREEN_PADDING = 16;
export const FIELD_GAP = 12;
export const FIELD_BORDER_COLOR = '#cccccc';
export const ERROR_COLOR = '#b00020';

export const COPY_LABEL = 'Copiar';
export const COPIED_LABEL = 'Copiado';
export const COPY_FEEDBACK_MS = 2000;
export const YOU_LABEL = 'Você';
export const GENERATING_LABEL = 'Gerando';
export const COMPOSING_LABEL = 'Roamind está escrevendo…';
export const CONVERSATIONS_TITLE = 'Conversas';
export const TODAY_LABEL = 'Hoje';
export const YESTERDAY_LABEL = 'Ontem';
export const EARLIER_LABEL = 'Anteriores';
export const MONTH_LABELS = [
  'jan',
  'fev',
  'mar',
  'abr',
  'mai',
  'jun',
  'jul',
  'ago',
  'set',
  'out',
  'nov',
  'dez',
] as const;
export const EMPTY_CONVERSATIONS_TITLE = 'Nenhuma conversa ainda';
export const EMPTY_CONVERSATIONS_MESSAGE = 'Comece uma conversa e ela aparece aqui.';
export const SEARCH_PLACEHOLDER = 'Buscar conversas';
export const CLEAR_SEARCH_LABEL = 'Limpar busca';
export const NO_SEARCH_RESULTS_MESSAGE = 'Nenhuma conversa encontrada';
