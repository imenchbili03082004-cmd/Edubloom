import axios from 'axios';
import type { AuthResult, User } from '../types';
import { demoAdapter } from './mock';

export const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === 'true';
export const API_BASE_URL: string = import.meta.env.VITE_API_BASE_URL ?? '';
export const UNAUTHORIZED_EVENT = 'edubloom:unauthorized';

const SESSION_KEY = 'edubloom.session';
const PUBLIC_AUTH_PATHS = ['/api/users/login', '/api/users/register'];

interface StoredSession {
  token: string;
  user: User;
  expiresAt: number;
}

export function loadSession(): { token: string; user: User } | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as StoredSession;
    if (!s.token || !s.user || s.expiresAt < Date.now()) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return { token: s.token, user: s.user };
  } catch {
    return null;
  }
}

export function saveSession(auth: AuthResult) {
  localStorage.setItem(
    SESSION_KEY,
    JSON.stringify({ token: auth.accessToken, user: auth.user, expiresAt: Date.now() + auth.expiresIn * 1000 }),
  );
}

export function updateStoredUser(user: User) {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return;
    const s = JSON.parse(raw) as StoredSession;
    localStorage.setItem(SESSION_KEY, JSON.stringify({ ...s, user }));
  } catch {
    
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    
  }
}


export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
  ...(DEMO_MODE ? { adapter: demoAdapter } : {}),
});

api.interceptors.request.use((config) => {
  const session = loadSession();
  if (session && !PUBLIC_AUTH_PATHS.includes(config.url ?? '')) {
    config.headers.set('Authorization', `Bearer ${session.token}`);
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      const sentToken = error.config?.headers?.get?.('Authorization');
      if (sentToken) {
        clearSession();
        window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
      }
    }
    return Promise.reject(error);
  },
);
