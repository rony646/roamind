import { useState } from 'react';
import { requireApiClient } from '../../api/client';
import { loginErrorMessage } from './loginErrorMessage';

export type Login = {
  email: string;
  password: string;
  error: string | null;
  submitting: boolean;
  canSubmit: boolean;
  setEmail: (email: string) => void;
  setPassword: (password: string) => void;
  login: () => void;
};

export function useLogin(onSignedIn: () => void): Login {
  const client = requireApiClient();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const canSubmit = !submitting && email.trim().length > 0 && password.length > 0;

  async function signIn(): Promise<void> {
    setError(null);
    setSubmitting(true);
    try {
      await client.login({ email: email.trim(), password });
      onSignedIn();
    } catch (caught) {
      setError(loginErrorMessage(caught));
      setSubmitting(false);
    }
  }

  function login(): void {
    if (canSubmit) {
      void signIn();
    }
  }

  return { email, password, error, submitting, canSubmit, setEmail, setPassword, login };
}
