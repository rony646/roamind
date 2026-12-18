import { ApiError } from '@roamind/api-client';
import { HTTP_UNAUTHORIZED } from '../constants';

export function isUnauthorized(error: unknown): boolean {
  return error instanceof ApiError && error.status === HTTP_UNAUTHORIZED;
}
