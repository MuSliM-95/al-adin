import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { Platform } from 'react-native';

import { getAdminApi } from './index';
import { confirmAdminSession, type SessionDecision } from './sessionLogic';
import type { AdminSession, AdminUserInput } from './types';
import { onAdminUnauthorized } from './unauthorized';

export type AdminSessionState = 'loading' | 'anonymous' | 'admin' | 'denied';

type AdminSessionContextValue = {
  state: AdminSessionState;
  session: AdminSession | null;
  signIn(input: AdminUserInput): Promise<void>;
  signOut(): Promise<void>;
  refresh(): Promise<void>;
};

const AdminSessionContext = createContext<AdminSessionContextValue | null>(null);

// Состояние сессии администратора. Пароль и cookie приложение не хранит:
// при монтировании и при каждом refresh() сессия запрашивается у сервера,
// а серверная httpOnly-cookie прикладывается к запросу сама.
export function AdminSessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AdminSessionState>('loading');
  const [session, setSession] = useState<AdminSession | null>(null);

  const apply = useCallback((decision: SessionDecision) => {
    if (decision.state === 'admin') {
      setSession(decision.session);
      setState('admin');
      return;
    }
    setSession(null);
    setState(decision.state);
  }, []);

  // Роль не ADMIN: серверная сессия сразу закрывается.
  const closeForbidden = useCallback(() => {
    getAdminApi()
      .logout()
      .catch(() => {
        // Сессия уже недействительна — выходить некуда.
      });
  }, []);

  const refresh = useCallback(async () => {
    const decision = await confirmAdminSession(getAdminApi());
    apply(decision);
    if (decision.state === 'denied') {
      closeForbidden();
    }
  }, [apply, closeForbidden]);

  // Вход открывает панель только после успешного GET /auth/me с ролью ADMIN.
  const signIn = useCallback(
    async (input: AdminUserInput) => {
      const api = getAdminApi();
      await api.login(input);

      const decision = await confirmAdminSession(api);
      apply(decision);

      if (decision.state === 'admin') {
        return;
      }
      if (decision.state === 'denied') {
        closeForbidden();
        throw new Error('Access denied');
      }
      // Сервер принял пароль, но сессии нет: cookie не установилась.
      throw new Error('Session is not confirmed');
    },
    [apply, closeForbidden]
  );

  const signOut = useCallback(async () => {
    try {
      await getAdminApi().logout();
    } catch {
      // Даже если сервер недоступен, панель сессию больше не показывает.
    }
    setSession(null);
    setState('anonymous');
  }, []);

  // Сессия восстанавливается при открытии панели: getSession() читает
  // httpOnly-cookie сервера, ничего не сохраняя в приложении.
  // На iOS и Android панель недоступна, поэтому запрос не отправляется.
  useEffect(() => {
    if (Platform.OS !== 'web') {
      return;
    }

    let active = true;

    confirmAdminSession(getAdminApi()).then((decision) => {
      // После размонтирования ответ состояние не меняет.
      if (!active) return;
      apply(decision);
      if (decision.state === 'denied') {
        closeForbidden();
      }
    });

    return () => {
      active = false;
    };
  }, [apply, closeForbidden]);

  // Истёкшая сессия (401 от любого запроса панели) сразу закрывает доступ.
  useEffect(() => {
    return onAdminUnauthorized(() => {
      setSession(null);
      setState('anonymous');
    });
  }, []);

  const value = useMemo(
    () => ({ state, session, signIn, signOut, refresh }),
    [state, session, signIn, signOut, refresh]
  );

  return (
    <AdminSessionContext.Provider value={value}>{children}</AdminSessionContext.Provider>
  );
}

export function useAdminSession(): AdminSessionContextValue {
  const value = useContext(AdminSessionContext);
  if (!value) {
    throw new Error('useAdminSession используется вне AdminSessionProvider');
  }
  return value;
}
