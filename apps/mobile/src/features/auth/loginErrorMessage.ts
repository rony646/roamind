import { ApiError } from '@roamind/api-client';
import { errorMessage } from '../../api/errorMessage';
import { isUnauthorized } from '../../api/isUnauthorized';
import {
  HTTP_TOO_MANY_REQUESTS,
  INVALID_CREDENTIALS_MESSAGE,
  SERVER_UNREACHABLE_MESSAGE,
  TOO_MANY_ATTEMPTS_MESSAGE,
} from '../../constants';

export function loginErrorMessage(error: unknown): string {
  if (isUnauthorized(error)) {
    return INVALID_CREDENTIALS_MESSAGE;
  }
  if (error instanceof ApiError && error.status === HTTP_TOO_MANY_REQUESTS) {
    return TOO_MANY_ATTEMPTS_MESSAGE;
  }
  if (error instanceof ApiError) {
    return errorMessage(error);
  }
  return SERVER_UNREACHABLE_MESSAGE;
}
