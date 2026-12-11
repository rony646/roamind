import { UNKNOWN_ERROR_MESSAGE } from '../constants';

export function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message.length > 0) {
    return error.message;
  }
  return UNKNOWN_ERROR_MESSAGE;
}
