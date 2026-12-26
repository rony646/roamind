import type { ReactNode } from 'react';
import { SessionContext } from './SessionContext';
import { useSessionState } from './useSessionState';
import { useWakeBackend } from './useWakeBackend';

type SessionProviderProps = {
  children: ReactNode;
};

export function SessionProvider({ children }: SessionProviderProps) {
  useWakeBackend();
  const session = useSessionState();

  return <SessionContext value={session}>{children}</SessionContext>;
}
