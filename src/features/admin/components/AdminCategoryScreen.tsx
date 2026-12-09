import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { useRouter } from 'expo-router';

import { isNotImplemented, type AdminCategory, type AdminChapter } from '@/shared/admin';
import { useAdminResource } from '@/shared/admin/useAdminResource';
import ContentState from '@/shared/components/ContentState';
import { useT } from '@/shared/i18n';
import { COLORS } from '@/shared/styles/style';

import AdminShell from './AdminShell';
import CategoryForm from './CategoryForm';
import ChapterForm from './ChapterForm';
import { confirmDestructive } from './confirm';
import { useAdminApi, useAdminMessages, useAdminReady } from './useAdmin';

type Props = {
  id: string;
};

// Экран категории: форма редактирования и главы этой категории.
// Список глав запрашивается по категории: GET /chapters?categoryId=.
export default function AdminCategoryScreen({ id }: Props) {
  const t = useT();
  const router = useRouter();
  const api = useAdminApi();
  const ready = useAdminReady();
  const { confirmChapter } = useAdminMessages();

  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [editing, setEditing] = useState<AdminChapter | null>(null);
  // Номер создания: ключ формы сбрасывает её поля после каждой сохранённой главы.
  const [formVersion, setFormVersion] = useState(0);
  // Удаление блокирует все строки, иначе два параллельных удаления
  // считали бы поправку от устаревшего списка.
  const [deleting, setDeleting] = useState(false);
  // Последняя успешно сохранённая категория: локальная правка без перезагрузки.
  const [savedCategory, setSavedCategory] = useState<AdminCategory | null>(null);

  const categories = useAdminResource(
    ready ? 'categories' : 'idle',
    useCallback(
      () => (ready ? api.getCategories() : Promise.resolve([] as AdminCategory[])),
      [api, ready]
    )
  );

  const chapters = useAdminResource(
    ready ? `chapters:${id}` : 'idle',
    useCallback(
      () => (ready ? api.getChapters(id) : Promise.resolve([] as AdminChapter[])),
      [api, id, ready]
    )
  );

  // Ответ сервера главнее локальной копии, но пока перезапрос не завершился,
  // показываем только что сохранённое значение, а не пустой экран.
  const fromServer = (categories.data ?? []).find((item) => item.id === id) ?? null;
  const category = fromServer ?? savedCategory;

  const onCategorySaved = useCallback(
    (updated: AdminCategory) => {
      setSavedCategory(updated);
      setActionMessage(null);
      categories.reload();
    },
    [categories]
  );

  const onChapterSaved = useCallback(() => {
    setEditing(null);
    setActionMessage(null);
    // Форма очищается: следующая глава не создастся с теми же значениями.
    setFormVersion((value) => value + 1);
    chapters.reload();
  }, [chapters]);

  const removeChapter = useCallback(
    async (chapter: AdminChapter) => {
      if (deleting) return;
      const confirmed = await confirmDestructive({
        message: confirmChapter(chapter.name),
        confirmLabel: t('admin.delete'),
        cancelLabel: t('admin.cancel'),
      });
      if (!confirmed) return;

      setActionMessage(null);
      setDeleting(true);
      try {
        await api.deleteChapter(chapter.id);
        // Из списка исчезает ровно одна глава; поправка от текущего списка,
        // поэтому параллельное удаление не вернёт уже удалённую строку.
        chapters.updateData((current) => current.filter((item) => item.id !== chapter.id));
      } catch (deleteError) {
        setActionMessage(
          isNotImplemented(deleteError) ? t('admin.notImplemented') : t('admin.deleteFailed')
        );
      } finally {
        setDeleting(false);
      }
    },
    [api, chapters, confirmChapter, deleting, t]
  );

  const back = useCallback(() => router.replace('/admin'), [router]);

  if (categories.data !== null && !categories.loading && !category) {
    return (
      <AdminShell title={t('admin.categoryNotFound')} onBack={back} showSignOut>
        <Text style={styles.message}>{t('admin.categoryNotFound')}</Text>
      </AdminShell>
    );
  }

  return (
    <AdminShell title={category?.title ?? t('admin.editCategoryTitle')} onBack={back} showSignOut>
      {category ? (
        <CategoryForm api={api} category={category} onSaved={onCategorySaved} />
      ) : (
        <ContentState
          loading={categories.loading}
          error={categories.error}
          onRetry={categories.reload}
          color={COLORS.cream}
        />
      )}

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{t('admin.chaptersTitle')}</Text>
        {editing ? (
          <Pressable
            onPress={() => setEditing(null)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.link, pressed && styles.pressed]}
          >
            <Text style={styles.linkText}>{t('admin.cancel')}</Text>
          </Pressable>
        ) : null}
      </View>

      {actionMessage ? <Text style={styles.message}>{actionMessage}</Text> : null}

      {chapters.data === null ? (
        <ContentState
          loading={chapters.loading}
          error={chapters.error}
          onRetry={chapters.reload}
          color={COLORS.cream}
        />
      ) : chapters.data.length === 0 ? (
        <Text style={styles.empty}>{t('admin.chaptersEmpty')}</Text>
      ) : (
        chapters.data.map((chapter) => (
          <View key={chapter.id} style={styles.chapterCard}>
            <View style={styles.chapterMain}>
              <Text style={styles.chapterName}>{chapter.name}</Text>
              {chapter.text ? (
                <Text style={styles.chapterText} numberOfLines={2}>
                  {chapter.text}
                </Text>
              ) : null}
            </View>

            <View style={styles.chapterActions}>
              <Pressable
                onPress={() => setEditing(chapter)}
                accessibilityRole="button"
                style={({ pressed }) => [styles.link, pressed && styles.pressed]}
              >
                <Text style={styles.linkText}>{t('admin.edit')}</Text>
              </Pressable>

              <Pressable
                onPress={() => void removeChapter(chapter)}
                disabled={deleting}
                accessibilityRole="button"
                style={({ pressed }) => [styles.link, pressed && styles.pressed]}
              >
                {deleting ? (
                  <ActivityIndicator size="small" color={COLORS.danger} />
                ) : (
                  <Text style={styles.deleteText}>{t('admin.delete')}</Text>
                )}
              </Pressable>
            </View>
          </View>
        ))
      )}

      <ChapterForm
        // key пересоздаёт форму при переходе между главами и после сохранения,
        // чтобы поля не оставались со старыми значениями.
        key={editing ? `edit:${editing.id}:${formVersion}` : `new:${formVersion}`}
        api={api}
        categoryId={id}
        chapter={editing ?? undefined}
        onSaved={onChapterSaved}
        onCancel={editing ? () => setEditing(null) : undefined}
      />
    </AdminShell>
  );
}

const styles = StyleSheet.create({
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },

  sectionTitle: {
    fontSize: 20,
    fontFamily: 'serif',
    fontWeight: '700',
    color: COLORS.cream,
  },

  link: {
    minHeight: 30,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },

  linkText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.goldLight,
  },

  deleteText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.dangerLight,
  },

  message: {
    fontSize: 12,
    color: COLORS.dangerLight,
  },

  empty: {
    fontSize: 14,
    color: COLORS.cream,
    paddingVertical: 10,
  },

  chapterCard: {
    borderRadius: 14,
    borderWidth: 1.2,
    borderColor: COLORS.gold,
    backgroundColor: COLORS.cream,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },

  chapterMain: {
    gap: 3,
  },

  chapterName: {
    fontSize: 16,
    fontFamily: 'serif',
    fontWeight: '700',
    color: COLORS.darkText,
  },

  chapterText: {
    fontSize: 12,
    color: COLORS.secondaryText,
  },

  chapterActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 14,
  },

  pressed: {
    opacity: 0.7,
  },
});
