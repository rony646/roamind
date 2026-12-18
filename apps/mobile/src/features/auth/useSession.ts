import { useContext } from 'react';
import { SessionContext } from './SessionContext';
import type { Session } from './useSessionState';

const MISSING_PROVIDER_MESSAGE = 'useSession must be used inside SessionProvider';

export function useSession(): Session {
  const session = useContext(SessionContext);
  if (!session) {
    throw new Error(MISSING_PROVIDER_MESSAGE);
  }
  return session;
}
