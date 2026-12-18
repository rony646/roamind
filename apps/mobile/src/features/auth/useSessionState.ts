import { useCallback, useEffect, useState } from 'react';
import { requireApiClient } from '../../api/client';

export const CHECKING = 'checking';
export const SIGNED_IN = 'signedIn';
export const SIGNED_OUT = 'signedOut';

function ignoreLogoutFailure(): void {
  return;
}

export type SessionStatus = typeof CHECKING | typeof SIGNED_IN | typeof SIGNED_OUT;

export type Session = {
  status: SessionStatus;
  signIn: () => void;
  signOut: () => void;
};

export function useSessionState(): Session {
  const client = requireApiClient();
  const [status, setStatus] = useState<SessionStatus>(CHECKING);

  useEffect(() => {
    client
      .hasSession()
      .then((signedIn) => setStatus(signedIn ? SIGNED_IN : SIGNED_OUT))
      .catch(() => setStatus(SIGNED_OUT));
  }, [client]);

  const signIn = useCallback(() => setStatus(SIGNED_IN), []);
  const signOut = useCallback(() => {
    setStatus(SIGNED_OUT);
    client.logout().catch(ignoreLogoutFailure);
  }, [client]);

  return { status, signIn, signOut };
}
