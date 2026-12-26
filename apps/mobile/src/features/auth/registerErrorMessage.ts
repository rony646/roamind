import { ApiError } from '@roamind/api-client';
import {
  EMAIL_TAKEN_MESSAGE,
  HTTP_BAD_REQUEST,
  HTTP_CONFLICT,
  HTTP_FORBIDDEN,
  INVALID_REGISTER_MESSAGE,
  SERVER_UNREACHABLE_MESSAGE,
  SIGNUP_CLOSED_MESSAGE,
} from '../../constants';
import { errorMessage } from '../../api/errorMessage';

const MESSAGES_BY_STATUS: Record<number, string> = {
  [HTTP_BAD_REQUEST]: INVALID_REGISTER_MESSAGE,
  [HTTP_FORBIDDEN]: SIGNUP_CLOSED_MESSAGE,
  [HTTP_CONFLICT]: EMAIL_TAKEN_MESSAGE,
};

export function registerErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return SERVER_UNREACHABLE_MESSAGE;
  }
  return MESSAGES_BY_STATUS[error.status] ?? errorMessage(error);
}
