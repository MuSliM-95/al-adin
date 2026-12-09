import { useLocalSearchParams } from 'expo-router';

import AdminCategoryScreen from '@/features/admin/components/AdminCategoryScreen';
import AdminGuard from '@/features/admin/components/AdminGuard';

export default function AdminCategoryPage() {
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const raw = params.id;
  const id = Array.isArray(raw) ? (raw[0] ?? '') : (raw ?? '');

  return (
    <AdminGuard>
      <AdminCategoryScreen id={id} />
    </AdminGuard>
  );
}
