import { useState } from 'react';
import { requireApiClient } from '../../api/client';
import { errorMessage } from '../../api/errorMessage';

export type Login = {
  email: string;
  password: string;
  error: string | null;
  submitting: boolean;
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

  async function signIn(): Promise<void> {
    setError(null);
    setSubmitting(true);
    try {
      await client.login({ email, password });
      onSignedIn();
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setSubmitting(false);
    }
  }

  function login(): void {
    if (!submitting) {
      void signIn();
    }
  }

  return { email, password, error, submitting, setEmail, setPassword, login };
}
