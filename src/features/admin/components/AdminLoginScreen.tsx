import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { Redirect, useRouter } from 'expo-router';

import { isDemoMode } from '@/shared/admin';
import { useAdminSession } from '@/shared/admin/session';
import { useT } from '@/shared/i18n';
import { COLORS } from '@/shared/styles/style';

import AdminField from './AdminField';
import AdminShell from './AdminShell';
import { isAdminPlatformSupported } from './AdminGuard';

// Экран входа администратора. Пароль нигде не сохраняется: после POST /auth/login
// сессией управляет httpOnly-cookie сервера.
export default function AdminLoginScreen() {
  const t = useT();
  const router = useRouter();
  const { state, signIn } = useAdminSession();

  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = useCallback(async () => {
    if (busy) return;
    if (!login.trim() || !password) {
      setError(t('admin.loginEmpty'));
      return;
    }

    setError(null);
    setBusy(true);
    try {
      await signIn({ login: login.trim(), password });
      // Пароль в состоянии больше не нужен.
      setPassword('');
      router.replace('/admin');
    } catch {
      setError(t('admin.loginFailed'));
    } finally {
      setBusy(false);
    }
  }, [busy, login, password, router, signIn, t]);

  // Уже вошедшего администратора экран входа не показывает.
  if (state === 'admin') {
    return <Redirect href="/admin" />;
  }

  if (!isAdminPlatformSupported()) {
    return (
      <AdminShell title={t('admin.loginTitle')}>
        <Text style={styles.webOnly}>{t('admin.webOnly')}</Text>
      </AdminShell>
    );
  }

  return (
    <AdminShell title={t('admin.loginTitle')}>
      <View style={styles.card}>
        <Text style={styles.subtitle}>{t('admin.loginSubtitle')}</Text>

        <AdminField
          label="admin.login"
          value={login}
          onChangeText={setLogin}
          autoCapitalize="none"
        />

        <AdminField
          label="admin.password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
        />

        {error ? (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle-outline" size={16} color={COLORS.danger} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <Pressable
          onPress={submit}
          disabled={busy}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.primary,
            (pressed || busy) && styles.pressed,
          ]}
        >
          {busy ? (
            <ActivityIndicator color={COLORS.cream} />
          ) : (
            <Text style={styles.primaryText}>{t('admin.signIn')}</Text>
          )}
        </Pressable>

        {isDemoMode() ? (
          <Text style={styles.demoHint}>{t('admin.demoMode')}</Text>
        ) : null}
      </View>
    </AdminShell>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1.4,
    borderColor: COLORS.gold,
    backgroundColor: COLORS.cream,
    padding: 16,
    gap: 12,
  },

  subtitle: {
    fontSize: 13,
    color: COLORS.secondaryText,
  },

  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 10,
    backgroundColor: COLORS.dangerLight,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },

  errorText: {
    flex: 1,
    fontSize: 12,
    color: COLORS.danger,
  },

  primary: {
    minHeight: 46,
    borderRadius: 14,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },

  primaryText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.cream,
  },

  demoHint: {
    fontSize: 11,
    color: COLORS.goldDark,
    textAlign: 'center',
  },

  webOnly: {
    fontSize: 15,
    color: COLORS.cream,
    textAlign: 'center',
  },

  pressed: {
    opacity: 0.75,
  },
});
