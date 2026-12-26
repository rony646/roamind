import { useState } from 'react';
import { requireApiClient } from '../../api/client';
import { registerErrorMessage } from './registerErrorMessage';
import { validateRegister } from './validateRegister';

export type Register = {
  name: string;
  email: string;
  password: string;
  confirmation: string;
  error: string | null;
  submitting: boolean;
  canSubmit: boolean;
  setName: (name: string) => void;
  setEmail: (email: string) => void;
  setPassword: (password: string) => void;
  setConfirmation: (confirmation: string) => void;
  register: () => void;
};

export function useRegister(onSignedIn: () => void): Register {
  const client = requireApiClient();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const filled = [name, email, password, confirmation].every((value) => value.length > 0);
  const canSubmit = !submitting && filled;

  async function signUp(): Promise<void> {
    setError(null);
    setSubmitting(true);
    try {
      await client.register({ name: name.trim(), email: email.trim(), password });
      onSignedIn();
    } catch (caught) {
      setError(registerErrorMessage(caught));
      setSubmitting(false);
    }
  }

  function register(): void {
    if (!canSubmit) {
      return;
    }
    const problem = validateRegister({ name, email, password, confirmation });
    if (problem) {
      setError(problem);
      return;
    }
    void signUp();
  }

  return {
    name,
    email,
    password,
    confirmation,
    error,
    submitting,
    canSubmit,
    setName,
    setEmail,
    setPassword,
    setConfirmation,
    register,
  };
}
