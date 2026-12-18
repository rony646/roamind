import { ApiError } from '@roamind/api-client';
import { describe, expect, it } from 'vitest';
import {
  HTTP_TOO_MANY_REQUESTS,
  HTTP_UNAUTHORIZED,
  INVALID_CREDENTIALS_MESSAGE,
  SERVER_UNREACHABLE_MESSAGE,
  TOO_MANY_ATTEMPTS_MESSAGE,
} from '../../constants';
import { loginErrorMessage } from './loginErrorMessage';

const SERVER_MESSAGE = 'Invalid email or password';
const BAD_REQUEST = 400;
const BAD_REQUEST_MESSAGE = 'Invalid request body';
const NETWORK_MESSAGE = 'Network request failed';

describe('loginErrorMessage', () => {
  it('explains wrong credentials in Portuguese', () => {
    expect(loginErrorMessage(new ApiError(HTTP_UNAUTHORIZED, SERVER_MESSAGE))).toBe(
      INVALID_CREDENTIALS_MESSAGE,
    );
  });

  it('asks to wait after too many attempts', () => {
    expect(loginErrorMessage(new ApiError(HTTP_TOO_MANY_REQUESTS, SERVER_MESSAGE))).toBe(
      TOO_MANY_ATTEMPTS_MESSAGE,
    );
  });

  it('keeps the server message for another API error', () => {
    expect(loginErrorMessage(new ApiError(BAD_REQUEST, BAD_REQUEST_MESSAGE))).toBe(
      BAD_REQUEST_MESSAGE,
    );
  });

  it('reports an unreachable server when the request never got an answer', () => {
    expect(loginErrorMessage(new TypeError(NETWORK_MESSAGE))).toBe(SERVER_UNREACHABLE_MESSAGE);
  });
});
