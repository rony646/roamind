import { registerBodySchema } from '@roamind/shared';
import {
  EMAIL_INVALID_MESSAGE,
  NAME_REQUIRED_MESSAGE,
  PASSWORD_TOO_SHORT_MESSAGE,
  PASSWORDS_DIFFERENT_MESSAGE,
} from '../../constants';

export type RegisterInput = {
  name: string;
  email: string;
  password: string;
  confirmation: string;
};

const FIELD_MESSAGES: Record<string, string> = {
  name: NAME_REQUIRED_MESSAGE,
  email: EMAIL_INVALID_MESSAGE,
  password: PASSWORD_TOO_SHORT_MESSAGE,
};

export function validateRegister({
  name,
  email,
  password,
  confirmation,
}: RegisterInput): string | null {
  const result = registerBodySchema.safeParse({ name, email: email.trim(), password });
  if (!result.success) {
    const field = String(result.error.issues[0]?.path[0]);
    return FIELD_MESSAGES[field] ?? EMAIL_INVALID_MESSAGE;
  }
  return password === confirmation ? null : PASSWORDS_DIFFERENT_MESSAGE;
}
