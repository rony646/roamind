import { createContext } from 'react';
import type { Session } from './useSessionState';

export const SessionContext = createContext<Session | null>(null);
