import { createClient, type ApiClient } from '@roamind/api-client';
import { fetch } from 'expo/fetch';
import Constants from 'expo-constants';
import { MISSING_API_URL_MESSAGE } from '../constants';
import { tokenStore } from './token-store';

export const apiClient = createConfiguredClient();

export function requireApiClient(): ApiClient {
  if (!apiClient) {
    throw new Error(MISSING_API_URL_MESSAGE);
  }
  return apiClient;
}

function createConfiguredClient(): ApiClient | null {
  const apiUrl = readApiUrl();
  return apiUrl ? createClient({ baseUrl: apiUrl, fetch, tokenStore }) : null;
}

function readApiUrl(): string | null {
  const extra: unknown = Constants.expoConfig?.extra;
  if (typeof extra !== 'object' || extra === null || !('apiUrl' in extra)) {
    return null;
  }
  const apiUrl = extra.apiUrl;
  return typeof apiUrl === 'string' && apiUrl.length > 0 ? apiUrl : null;
}
