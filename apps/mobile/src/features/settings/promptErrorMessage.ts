import { ApiError } from '@roamind/api-client';
import { errorMessage } from '../../api/errorMessage';
import {
  CONVERSATION_NOT_FOUND_MESSAGE,
  HTTP_BAD_REQUEST,
  HTTP_NOT_FOUND,
  PROMPT_TOO_LONG_MESSAGE,
  SERVER_UNREACHABLE_MESSAGE,
} from '../../constants';

export function promptErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return SERVER_UNREACHABLE_MESSAGE;
  }
  if (error.status === HTTP_NOT_FOUND) {
    return CONVERSATION_NOT_FOUND_MESSAGE;
  }
  if (error.status === HTTP_BAD_REQUEST) {
    return PROMPT_TOO_LONG_MESSAGE;
  }
  return errorMessage(error);
}
