import { MIN_PASSWORD_LENGTH } from '@roamind/shared';

export const ACCESS_TOKEN_KEY = 'roamind.access-token';
export const REFRESH_TOKEN_KEY = 'roamind.refresh-token';

export const TITLE = 'Roamind';
export const EMAIL_LABEL = 'Email';
export const PASSWORD_LABEL = 'Senha';
export const LOGIN_LABEL = 'Entrar';
export const LOGGING_IN_LABEL = 'Entrando…';
export const MESSAGE_LABEL = 'Digite sua mensagem…';
export const SEND_LABEL = 'Enviar';
export const STOP_LABEL = 'Parar';
export const REGENERATE_LABEL = 'Regenerar';
export const NEW_CHAT_LABEL = 'Nova conversa';
export const SIGN_OUT_LABEL = 'Sair';
export const SETTINGS_LABEL = 'Configurações';
export const SIGN_OUT_TITLE = 'Sair da conta?';
export const SIGN_OUT_MESSAGE = 'Você vai precisar entrar de novo.';
export const ALERT_CANCEL_STYLE = 'cancel';
export const ALERT_DESTRUCTIVE_STYLE = 'destructive';
export const BACK_LABEL = 'Voltar';
export const DELETE_LABEL = 'Apagar';
export const CANCEL_LABEL = 'Cancelar';
export const DELETE_CONVERSATION_TITLE = 'Apagar conversa';
export const DELETE_CONVERSATION_MESSAGE = 'Isso apaga a conversa e as mensagens.';
export const NEW_CONVERSATION_ID = 'new';
export const CHAT_ROUTE = '/chat/[id]';
export const SETTINGS_ROUTE = '/settings';
export const USER_ROLE = 'user';
export const ASSISTANT_ROLE = 'assistant';
export const MISSING_API_URL_MESSAGE = 'Set EXPO_PUBLIC_API_URL and restart Expo.';
export const UNKNOWN_ERROR_MESSAGE = 'Algo deu errado.';
export const HTTP_UNAUTHORIZED = 401;
export const HTTP_BAD_REQUEST = 400;
export const HTTP_FORBIDDEN = 403;
export const HTTP_NOT_FOUND = 404;
export const HTTP_CONFLICT = 409;
export const HTTP_TOO_MANY_REQUESTS = 429;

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
export const LOGIN_TAGLINE = 'Seu espaço tranquilo para pensar e conversar.';
export const SHOW_PASSWORD_LABEL = 'Mostrar senha';
export const HIDE_PASSWORD_LABEL = 'Ocultar senha';
export const INVALID_CREDENTIALS_MESSAGE = 'Email ou senha incorretos.';
export const TOO_MANY_ATTEMPTS_MESSAGE = 'Muitas tentativas. Tente de novo em um minuto.';
export const SERVER_UNREACHABLE_MESSAGE = 'Não foi possível conectar ao servidor.';
export const ACCOUNT_SECTION_LABEL = 'Conta';
export const ACCOUNT_PROMPT_LABEL = 'Instruções da conta';
export const CONVERSATION_PROMPT_LABEL = 'Instruções desta conversa';
export const ACCOUNT_PROMPT_HINT =
  'Valem para todas as conversas. Vazio usa as instruções padrão do Roamind.';
export const CONVERSATION_PROMPT_HINT =
  'Valem só para esta conversa. Vazio usa as instruções da conta.';
export const PROMPT_PLACEHOLDER = 'Ex.: Responda em tópicos curtos e direto ao ponto.';
export const SAVE_LABEL = 'Salvar';
export const SAVING_LABEL = 'Salvando…';
export const SAVED_LABEL = 'Salvo';
export const SAVE_FEEDBACK_MS = 2000;
export const CONVERSATION_NOT_FOUND_MESSAGE = 'Conversa não encontrada.';
export const PROMPT_TOO_LONG_MESSAGE = 'As instruções estão longas demais.';
export const NAME_LABEL = 'Nome';
export const CONFIRM_PASSWORD_LABEL = 'Confirmar senha';
export const REGISTER_LABEL = 'Criar conta';
export const REGISTERING_LABEL = 'Criando conta…';
export const NO_ACCOUNT_PROMPT = 'Não tem conta?';
export const HAVE_ACCOUNT_PROMPT = 'Já tem conta?';
export const NAME_REQUIRED_MESSAGE = 'Informe seu nome.';
export const EMAIL_INVALID_MESSAGE = 'Informe um email válido.';
export const PASSWORD_TOO_SHORT_MESSAGE = `A senha precisa ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`;
export const PASSWORDS_DIFFERENT_MESSAGE = 'As senhas não são iguais.';
export const EMAIL_TAKEN_MESSAGE = 'Já existe uma conta com esse email.';
export const SIGNUP_CLOSED_MESSAGE = 'O cadastro está fechado no momento.';
export const INVALID_REGISTER_MESSAGE = 'Confira os dados e tente de novo.';
