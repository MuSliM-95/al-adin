import { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { isDemoMode } from '@/shared/admin';
import { useAdminSession } from '@/shared/admin/session';
import { useT } from '@/shared/i18n';
import { COLORS } from '@/shared/styles/style';

type Props = {
  title: string;
  children: React.ReactNode;
  // Ссылка «Назад» в шапке. На экране входа её нет.
  onBack?: () => void;
  // Кнопка «Выйти» доступна только вошедшему администратору.
  showSignOut?: boolean;
};

// Общая обёртка экранов панели: тёмно-зелёный градиент, кремовая шапка
// с золотой рамкой и прокручиваемая область содержимого.
export default function AdminShell({ title, children, onBack, showSignOut }: Props) {
  const t = useT();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { signOut } = useAdminSession();
  const [busy, setBusy] = useState(false);
  // Повторное нажатие не должно отправить второй выход, пока идёт первый.
  const signingOut = useRef(false);

  const handleSignOut = useCallback(async () => {
    if (signingOut.current) return;
    signingOut.current = true;
    setBusy(true);
    try {
      await signOut();
      router.replace('/admin/login');
    } finally {
      signingOut.current = false;
      setBusy(false);
    }
  }, [router, signOut]);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      <LinearGradient
        colors={[
          COLORS.backgroundDark,
          COLORS.background,
          COLORS.backgroundLight,
          COLORS.background,
        ]}
        locations={[0, 0.25, 0.65, 1]}
        style={StyleSheet.absoluteFill}
      />

      <ScrollView
        style={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 32 },
        ]}
      >
        <View style={styles.header}>
          <View style={styles.headerTop}>
            {onBack ? (
              <Pressable
                onPress={onBack}
                accessibilityRole="button"
                accessibilityLabel={t('admin.back')}
                hitSlop={8}
                style={({ pressed }) => [styles.back, pressed && styles.pressed]}
              >
                <Ionicons name="chevron-back" size={20} color={COLORS.goldDark} />
                <Text style={styles.backText}>{t('admin.back')}</Text>
              </Pressable>
            ) : (
              <View style={styles.back} />
            )}

            {showSignOut ? (
              <Pressable
                onPress={handleSignOut}
                disabled={busy}
                accessibilityRole="button"
                hitSlop={8}
                style={({ pressed }) => [
                  styles.signOut,
                  (pressed || busy) && styles.pressed,
                ]}
              >
                {busy ? (
                  <ActivityIndicator size="small" color={COLORS.goldDark} />
                ) : (
                  <Text style={styles.signOutText}>{t('admin.signOut')}</Text>
                )}
              </Pressable>
            ) : null}
          </View>

          <View style={styles.titleRow}>
            <Text style={styles.eyebrow}>{t('admin.title')}</Text>
            <Text style={styles.title}>{title}</Text>
          </View>

          {isDemoMode() ? (
            <View style={styles.demoBadge}>
              <Ionicons name="information-circle-outline" size={15} color={COLORS.goldDark} />
              <Text style={styles.demoText}>{t('admin.demoMode')}</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.body}>{children}</View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scroll: {
    flex: 1,
  },

  content: {
    paddingHorizontal: 18,
    alignItems: 'center',
  },

  // Шапка
  header: {
    width: '100%',
    maxWidth: 720,
    borderRadius: 20,
    borderWidth: 1.6,
    borderColor: COLORS.gold,
    backgroundColor: COLORS.cream,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 10,
  },

  headerTop: {
    minHeight: 26,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  back: {
    minHeight: 26,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },

  backText: {
    fontSize: 13,
    color: COLORS.goldDark,
  },

  signOut: {
    minHeight: 26,
    minWidth: 54,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },

  signOutText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.goldDark,
  },

  titleRow: {
    gap: 2,
  },

  eyebrow: {
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: COLORS.secondaryText,
  },

  title: {
    fontSize: 24,
    fontFamily: 'serif',
    fontWeight: '700',
    color: COLORS.darkText,
  },

  demoBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.goldLight,
    backgroundColor: COLORS.creamDeep,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },

  demoText: {
    fontSize: 11,
    color: COLORS.goldDark,
  },

  // Содержимое
  body: {
    width: '100%',
    maxWidth: 720,
    marginTop: 16,
    gap: 12,
  },

  pressed: {
    opacity: 0.7,
  },
});
