import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { authApi } from '@/api/auth';
import { refreshAccessToken, setAccessToken } from '@/api/client';
import { queryClient } from '@/api/queryClient';
import type { CefrLevel, User } from '@/types';

type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

interface AuthContextValue {
  user: User | null;
  status: AuthStatus;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, level: CefrLevel) => Promise<void>;
  loginWithGoogle: (idToken: string) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>('loading');

  // «Тихий вход» при загрузке приложения: если в cookie есть живой
  // refresh-токен — получаем access-токен и профиль без участия пользователя.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const token = await refreshAccessToken();
      if (cancelled) return;
      if (!token) {
        setStatus('unauthenticated');
        return;
      }
      try {
        const me = await authApi.me();
        if (cancelled) return;
        setUserState(me);
        setStatus('authenticated');
      } catch {
        if (!cancelled) setStatus('unauthenticated');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const applyAuth = useCallback((nextUser: User, accessToken: string) => {
    setAccessToken(accessToken);
    setUserState(nextUser);
    setStatus('authenticated');
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const { user: u, accessToken } = await authApi.login(email, password);
      applyAuth(u, accessToken);
    },
    [applyAuth],
  );

  const register = useCallback(
    async (email: string, password: string, level: CefrLevel) => {
      const { user: u, accessToken } = await authApi.register(email, password, level);
      applyAuth(u, accessToken);
    },
    [applyAuth],
  );

  const loginWithGoogle = useCallback(
    async (idToken: string) => {
      const { user: u, accessToken } = await authApi.loginGoogle(idToken);
      applyAuth(u, accessToken);
    },
    [applyAuth],
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      setAccessToken(null);
      setUserState(null);
      setStatus('unauthenticated');
      queryClient.clear(); // сбрасываем кеш слов/статистики предыдущего пользователя
    }
  }, []);

  const setUser = useCallback((u: User) => setUserState(u), []);

  const value = useMemo(
    () => ({ user, status, login, register, loginWithGoogle, logout, setUser }),
    [user, status, login, register, loginWithGoogle, logout, setUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
