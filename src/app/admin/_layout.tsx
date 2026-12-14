import { Stack } from 'expo-router';

import { AdminSessionProvider } from '@/shared/admin/session';

// Провайдер сессии живёт только в разделе /admin:
// публичные экраны приложения о панели ничего не знают.
export default function AdminLayout() {
  return (
    <AdminSessionProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </AdminSessionProvider>
  );
}
