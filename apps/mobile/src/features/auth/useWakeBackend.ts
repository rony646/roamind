import { useEffect } from 'react';
import { requireApiClient } from '../../api/client';

function ignoreFailure(): void {
  return;
}

export function useWakeBackend(): void {
  const client = requireApiClient();

  useEffect(() => {
    client.health().catch(ignoreFailure);
  }, [client]);
}
