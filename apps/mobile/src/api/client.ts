import { createClient, type ApiClient } from '@roamind/api-client';
import { fetch } from 'expo/fetch';
import Constants from 'expo-constants';
import { tokenStore } from './token-store';

export function readApiUrl(): string | null {
  const extra: unknown = Constants.expoConfig?.extra;
  if (typeof extra !== 'object' || extra === null || !('apiUrl' in extra)) {
    return null;
  }
  const apiUrl = extra.apiUrl;
  return typeof apiUrl === 'string' && apiUrl.length > 0 ? apiUrl : null;
}

export function createApiClient(baseUrl: string): ApiClient {
  return createClient({
    baseUrl,
    fetch,
    tokenStore,
  });
}
