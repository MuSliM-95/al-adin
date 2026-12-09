import { Platform, StyleSheet, Text, View } from 'react-native';

import { Redirect } from 'expo-router';

import { useAdminSession } from '@/shared/admin/session';
import ContentState from '@/shared/components/ContentState';
import { useT } from '@/shared/i18n';
import { COLORS } from '@/shared/styles/style';

// Панель нужна только в браузере: на iOS и Android данные не запрашиваются.
export function isAdminPlatformSupported(): boolean {
  return Platform.OS === 'web';
}

type Props = {
  children: React.ReactNode;
};

// Без сессии администратора содержимое не рендерится: запросов категорий
// и глав в этом состоянии не происходит.
export default function AdminGuard({ children }: Props) {
  const t = useT();
  const { state } = useAdminSession();

  if (!isAdminPlatformSupported()) {
    return (
      <View style={styles.centered}>
        <Text style={styles.message}>{t('admin.webOnly')}</Text>
      </View>
    );
  }

  if (state === 'loading') {
    return (
      <View style={styles.centered}>
        <ContentState
          loading
          error={null}
          onRetry={() => {}}
          color={COLORS.cream}
        />
      </View>
    );
  }

  if (state === 'anonymous') {
    return <Redirect href="/admin/login" />;
  }

  if (state === 'denied') {
    return (
      <View style={styles.centered}>
        <Text style={styles.message}>{t('admin.accessDenied')}</Text>
      </View>
    );
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    minHeight: 240,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },

  message: {
    fontSize: 15,
    textAlign: 'center',
    color: COLORS.cream,
  },
});
