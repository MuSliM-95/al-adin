import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { isNotImplemented, type AdminCategory } from '@/shared/admin';
import { useAdminResource } from '@/shared/admin/useAdminResource';
import ContentState from '@/shared/components/ContentState';
import { useT } from '@/shared/i18n';
import { COLORS } from '@/shared/styles/style';

import AdminShell from './AdminShell';
import { confirmDestructive } from './confirm';
import { useAdminApi, useAdminMessages, useAdminReady } from './useAdmin';

// Список категорий: порядок по position, число глав, переход в категорию.
export default function AdminCategoriesScreen() {
  const t = useT();
  const router = useRouter();
  const api = useAdminApi();
  const ready = useAdminReady();
  const { confirmCategory } = useAdminMessages();

  const [actionMessage, setActionMessage] = useState<string | null>(null);
  // Удаление блокирует все строки: два параллельных удаления иначе
  // считали бы поправку от устаревшего списка.
  const [deleting, setDeleting] = useState(false);

  const { data, loading, error, reload, updateData } = useAdminResource(
    ready ? 'categories' : 'idle',
    useCallback(() => (ready ? api.getCategories() : Promise.resolve([] as AdminCategory[])), [
      api,
      ready,
    ])
  );

  const remove = useCallback(
    async (category: AdminCategory) => {
      if (deleting) return;
      const confirmed = await confirmDestructive({
        message: confirmCategory(category.title),
        confirmLabel: t('admin.delete'),
        cancelLabel: t('admin.cancel'),
      });
      if (!confirmed) return;

      setActionMessage(null);
      setDeleting(true);
      try {
        await api.deleteCategory(category.id);
        // Из списка исчезает ровно одна категория, остальные не трогаем.
        updateData((current) => current.filter((item) => item.id !== category.id));
      } catch (deleteError) {
        // Неудачное удаление список не меняет.
        setActionMessage(
          isNotImplemented(deleteError) ? t('admin.notImplemented') : t('admin.deleteFailed')
        );
      } finally {
        setDeleting(false);
      }
    },
    [api, confirmCategory, deleting, t, updateData]
  );

  const categories = data ?? [];

  return (
    <AdminShell
      title={t('admin.categoriesTitle')}
      showSignOut
    >
      <Pressable
        onPress={() => router.push('/admin/categories/new')}
        accessibilityRole="button"
        style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
      >
        <Ionicons name="add" size={18} color={COLORS.background} />
        <Text style={styles.addText}>{t('admin.addCategory')}</Text>
      </Pressable>

      {actionMessage ? <Text style={styles.message}>{actionMessage}</Text> : null}

      {data === null ? (
        <ContentState
          loading={loading}
          error={error}
          onRetry={reload}
          color={COLORS.cream}
        />
      ) : categories.length === 0 ? (
        <Text style={styles.empty}>{t('admin.categoriesEmpty')}</Text>
      ) : (
        categories.map((category) => (
          <View key={category.id} style={styles.card}>
            <Pressable
              onPress={() => router.push(`/admin/categories/${category.id}` as never)}
              accessibilityRole="button"
              style={({ pressed }) => [styles.cardMain, pressed && styles.pressed]}
            >
              <View style={styles.position}>
                <Text style={styles.positionText}>{category.position}</Text>
              </View>

              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>{category.title}</Text>
                <Text style={styles.cardSubtitle}>{category.subtitle}</Text>
                <Text style={styles.cardMeta}>
                  {t('admin.chaptersCount', { count: category.chaptersCount ?? 0 })}
                  {' · '}
                  {category.name}
                </Text>
              </View>

              <Ionicons name="chevron-forward" size={20} color={COLORS.goldDark} />
            </Pressable>

            <Pressable
              onPress={() => void remove(category)}
              disabled={deleting}
              accessibilityRole="button"
              style={({ pressed }) => [styles.delete, pressed && styles.pressed]}
            >
              {deleting ? (
                <ActivityIndicator size="small" color={COLORS.danger} />
              ) : (
                <Text style={styles.deleteText}>{t('admin.delete')}</Text>
              )}
            </Pressable>
          </View>
        ))
      )}
    </AdminShell>
  );
}

const styles = StyleSheet.create({
  addButton: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 40,
    borderRadius: 12,
    borderWidth: 1.2,
    borderColor: COLORS.gold,
    backgroundColor: COLORS.cream,
    paddingHorizontal: 14,
  },

  addText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.background,
  },

  message: {
    fontSize: 12,
    color: COLORS.danger,
  },

  empty: {
    fontSize: 14,
    color: COLORS.cream,
    textAlign: 'center',
    paddingVertical: 18,
  },

  card: {
    borderRadius: 16,
    borderWidth: 1.4,
    borderColor: COLORS.gold,
    backgroundColor: COLORS.cream,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 6,
  },

  cardMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },

  position: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.creamDeep,
    alignItems: 'center',
    justifyContent: 'center',
  },

  positionText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.goldDark,
  },

  cardContent: {
    flex: 1,
    gap: 2,
  },

  cardTitle: {
    fontSize: 17,
    fontFamily: 'serif',
    fontWeight: '700',
    color: COLORS.darkText,
  },

  cardSubtitle: {
    fontSize: 12,
    color: COLORS.secondaryText,
  },

  cardMeta: {
    fontSize: 11,
    color: COLORS.goldDark,
  },

  delete: {
    alignSelf: 'flex-end',
    minHeight: 30,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },

  deleteText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.danger,
  },

  pressed: {
    opacity: 0.75,
  },
});
