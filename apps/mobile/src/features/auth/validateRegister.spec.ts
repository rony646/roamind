import { MIN_PASSWORD_LENGTH } from '@roamind/shared';
import { describe, expect, it } from 'vitest';
import {
  EMAIL_INVALID_MESSAGE,
  NAME_REQUIRED_MESSAGE,
  PASSWORD_TOO_SHORT_MESSAGE,
  PASSWORDS_DIFFERENT_MESSAGE,
} from '../../constants';
import { validateRegister, type RegisterInput } from './validateRegister';

const LETTER = 'a';
const password = LETTER.repeat(MIN_PASSWORD_LENGTH);
const valid: RegisterInput = {
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  password,
  confirmation: password,
};

describe('validateRegister', () => {
  it('accepts a complete form', () => {
    expect(validateRegister(valid)).toBeNull();
  });

  it('ignores spaces around the email', () => {
    expect(validateRegister({ ...valid, email: ' ada@example.com ' })).toBeNull();
  });

  it('asks for a name', () => {
    expect(validateRegister({ ...valid, name: '   ' })).toBe(NAME_REQUIRED_MESSAGE);
  });

  it('asks for a valid email', () => {
    expect(validateRegister({ ...valid, email: 'ada@' })).toBe(EMAIL_INVALID_MESSAGE);
  });

  it('asks for a longer password', () => {
    const short = password.slice(1);
    expect(validateRegister({ ...valid, password: short, confirmation: short })).toBe(
      PASSWORD_TOO_SHORT_MESSAGE,
    );
  });

  it('reports the first problem in field order', () => {
    expect(validateRegister({ ...valid, name: '', email: 'ada@' })).toBe(NAME_REQUIRED_MESSAGE);
  });

  it('asks for matching passwords', () => {
    expect(validateRegister({ ...valid, confirmation: `${password}${LETTER}` })).toBe(
      PASSWORDS_DIFFERENT_MESSAGE,
    );
  });
});
