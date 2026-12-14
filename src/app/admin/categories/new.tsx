import { useCallback } from 'react';

import { useRouter } from 'expo-router';

import AdminGuard from '@/features/admin/components/AdminGuard';
import AdminShell from '@/features/admin/components/AdminShell';
import CategoryForm from '@/features/admin/components/CategoryForm';
import { useAdminApi } from '@/features/admin/components/useAdmin';
import type { AdminCategory } from '@/shared/admin';
import { useT } from '@/shared/i18n';

// Новая категория: пустая форма, после сохранения — возврат к списку.
export default function NewCategoryPage() {
  return (
    <AdminGuard>
      <NewCategoryScreen />
    </AdminGuard>
  );
}

function NewCategoryScreen() {
  const t = useT();
  const router = useRouter();
  const api = useAdminApi();

  const back = useCallback(() => router.replace('/admin'), [router]);

  const onSaved = useCallback(
    (_category: AdminCategory) => {
      router.replace('/admin');
    },
    [router]
  );

  return (
    <AdminShell title={t('admin.newCategoryTitle')} onBack={back} showSignOut>
      <CategoryForm api={api} onSaved={onSaved} onCancel={back} />
    </AdminShell>
  );
}
