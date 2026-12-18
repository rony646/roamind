import type { ReactNode } from 'react';
import { SessionContext } from './SessionContext';
import { useSessionState } from './useSessionState';

type SessionProviderProps = {
  children: ReactNode;
};

export function SessionProvider({ children }: SessionProviderProps) {
  const session = useSessionState();

  return <SessionContext value={session}>{children}</SessionContext>;
}
