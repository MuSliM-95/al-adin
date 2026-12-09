import { useCallback } from 'react';

import { useT } from '@/shared/i18n';
import { useAdminSession } from '@/shared/admin/session';
import { getAdminApi, type AdminApi } from '@/shared/admin';

// Клиент панели плюс готовый текст подтверждения удаления.
// Сессия администратора уже проверена AdminGuard и AdminSessionProvider.
export function useAdminApi(): AdminApi {
  return getAdminApi();
}

// Тексты подтверждения и ошибок общие для экранов панели.
export function useAdminMessages() {
  const t = useT();

  const confirmCategory = useCallback(
    (title: string) => t('admin.confirmDeleteCategory', { title }),
    [t]
  );

  const confirmChapter = useCallback(
    (name: string) => t('admin.confirmDeleteChapter', { name }),
    [t]
  );

  return { confirmCategory, confirmChapter };
}

// Пока сессия не подтверждена, экраны данные не запрашивают.
export function useAdminReady(): boolean {
  const { state } = useAdminSession();
  return state === 'admin';
}
