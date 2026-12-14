import AdminCategoriesScreen from '@/features/admin/components/AdminCategoriesScreen';
import AdminGuard from '@/features/admin/components/AdminGuard';

export default function AdminIndexPage() {
  return (
    <AdminGuard>
      <AdminCategoriesScreen />
    </AdminGuard>
  );
}
