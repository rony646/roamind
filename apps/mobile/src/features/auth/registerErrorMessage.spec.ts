import { ApiError } from '@roamind/api-client';
import { describe, expect, it } from 'vitest';
import {
  EMAIL_TAKEN_MESSAGE,
  HTTP_BAD_REQUEST,
  HTTP_CONFLICT,
  HTTP_FORBIDDEN,
  INVALID_REGISTER_MESSAGE,
  SERVER_UNREACHABLE_MESSAGE,
  SIGNUP_CLOSED_MESSAGE,
} from '../../constants';
import { registerErrorMessage } from './registerErrorMessage';

const SERVER_ERROR = 500;
const SERVER_MESSAGE = 'Internal server error';

describe('registerErrorMessage', () => {
  it('explains an email that already has an account', () => {
    expect(registerErrorMessage(new ApiError(HTTP_CONFLICT, 'Email is already registered'))).toBe(
      EMAIL_TAKEN_MESSAGE,
    );
  });

  it('explains that signup is closed', () => {
    expect(registerErrorMessage(new ApiError(HTTP_FORBIDDEN, 'Signup is closed'))).toBe(
      SIGNUP_CLOSED_MESSAGE,
    );
  });

  it('asks to check the data when the server rejects it', () => {
    expect(registerErrorMessage(new ApiError(HTTP_BAD_REQUEST, 'Email is invalid'))).toBe(
      INVALID_REGISTER_MESSAGE,
    );
  });

  it('keeps the server message for another API error', () => {
    expect(registerErrorMessage(new ApiError(SERVER_ERROR, SERVER_MESSAGE))).toBe(SERVER_MESSAGE);
  });

  it('reports a network failure as unreachable', () => {
    expect(registerErrorMessage(new TypeError('Network request failed'))).toBe(
      SERVER_UNREACHABLE_MESSAGE,
    );
  });
});
