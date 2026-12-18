import { ApiError } from '@roamind/api-client';
import { describe, expect, it } from 'vitest';
import { HTTP_TOO_MANY_REQUESTS, HTTP_UNAUTHORIZED } from '../constants';
import { isUnauthorized } from './isUnauthorized';

const MESSAGE = 'message';

describe('isUnauthorized', () => {
  it('is true for an API 401', () => {
    expect(isUnauthorized(new ApiError(HTTP_UNAUTHORIZED, MESSAGE))).toBe(true);
  });

  it('is false for another API status or a plain error', () => {
    expect(isUnauthorized(new ApiError(HTTP_TOO_MANY_REQUESTS, MESSAGE))).toBe(false);
    expect(isUnauthorized(new Error(MESSAGE))).toBe(false);
  });
});
