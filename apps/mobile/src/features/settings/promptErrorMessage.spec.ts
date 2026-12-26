import { ApiError } from '@roamind/api-client';
import { describe, expect, it } from 'vitest';
import {
  CONVERSATION_NOT_FOUND_MESSAGE,
  HTTP_BAD_REQUEST,
  HTTP_NOT_FOUND,
  PROMPT_TOO_LONG_MESSAGE,
  SERVER_UNREACHABLE_MESSAGE,
} from '../../constants';
import { promptErrorMessage } from './promptErrorMessage';

const SERVER_ERROR = 500;
const SERVER_MESSAGE = 'Internal server error';

describe('promptErrorMessage', () => {
  it('explains a missing conversation', () => {
    expect(promptErrorMessage(new ApiError(HTTP_NOT_FOUND, 'Not found'))).toBe(
      CONVERSATION_NOT_FOUND_MESSAGE,
    );
  });

  it('explains a prompt the server rejected', () => {
    expect(promptErrorMessage(new ApiError(HTTP_BAD_REQUEST, 'Too long'))).toBe(
      PROMPT_TOO_LONG_MESSAGE,
    );
  });

  it('keeps the server message for another API error', () => {
    expect(promptErrorMessage(new ApiError(SERVER_ERROR, SERVER_MESSAGE))).toBe(SERVER_MESSAGE);
  });

  it('reports a network failure as unreachable', () => {
    expect(promptErrorMessage(new TypeError('Network request failed'))).toBe(
      SERVER_UNREACHABLE_MESSAGE,
    );
  });
});
