import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  fetchMe,
  loginUser,
  registerUser,
  setUnauthorizedHandler,
  tokenStore,
} from '../lib/api';
import type { User } from '../lib/types';
import { AuthContext, type AuthStatus } from './context';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>('loading');

  useEffect(() => {
    let active = true;

    async function hydrate() {
      if (!tokenStore.get()) {
        if (active) setStatus('anonymous');
        return;
      }

      try {
        const currentUser = await fetchMe();
        if (active) {
          setUser(currentUser);
          setStatus('authenticated');
        }
      } catch {
        tokenStore.clear();
        if (active) {
          setUser(null);
          setStatus('anonymous');
        }
      }
    }

    void hydrate();

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const response = await loginUser({ email, password });
    tokenStore.set(response.token);
    setUser(response.user);
    setStatus('authenticated');
    return response.user;
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const response = await registerUser({ name, email, password });
    tokenStore.set(response.token);
    setUser(response.user);
    setStatus('authenticated');
    return response.user;
  }, []);

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
    setStatus('anonymous');
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  const value = useMemo(
    () => ({ user, status, login, register, logout }),
    [user, status, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
