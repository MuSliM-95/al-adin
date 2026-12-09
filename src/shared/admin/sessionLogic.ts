import type { AdminApi } from './client';
import type { AdminSession } from './types';

// Роль, которая даёт доступ к панели. Настоящая проверка — на сервере (RoleGuard).
export const ADMIN_ROLE = 'ADMIN';

export type SessionDecision =
  | { state: 'admin'; session: AdminSession }
  | { state: 'anonymous' }
  | { state: 'denied' };

// Доступ открывается только по ответу GET /auth/me с ролью ADMIN.
// Ответ login сам по себе ничего не подтверждает: если cookie не установилась,
// /auth/me вернёт 401, и состояние останется anonymous.
export async function confirmAdminSession(api: AdminApi): Promise<SessionDecision> {
  let session: AdminSession | null;
  try {
    session = await api.getSession();
  } catch {
    // Сеть или 5xx: подтвердить сессию нельзя.
    return { state: 'anonymous' };
  }

  if (!session) {
    return { state: 'anonymous' };
  }
  if (session.role !== ADMIN_ROLE) {
    return { state: 'denied' };
  }
  return { state: 'admin', session };
}
