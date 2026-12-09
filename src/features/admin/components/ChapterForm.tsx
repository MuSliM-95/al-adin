import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import {
  isNotImplemented,
  type AdminApi,
  type AdminChapter,
  type ChapterInput,
} from '@/shared/admin';
import { useT } from '@/shared/i18n';
import { COLORS } from '@/shared/styles/style';

import AdminField from './AdminField';
import { hasErrors, validateChapter, type FieldErrors } from '../validation';

type Props = {
  api: AdminApi;
  categoryId: string;
  // Заданная глава — форма редактирования, undefined — создание.
  chapter?: AdminChapter;
  onSaved: (chapter: AdminChapter) => void;
  onCancel?: () => void;
};

// Форма главы: name и text по ChapterModel. При создании отправляется categoryId,
// text может быть пустым — в модели это поле допускает null.
export default function ChapterForm({ api, categoryId, chapter, onSaved, onCancel }: Props) {
  const t = useT();

  const [name, setName] = useState(chapter?.name ?? '');
  const [text, setText] = useState(chapter?.text ?? '');
  const [errors, setErrors] = useState<FieldErrors<ChapterInput>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = useCallback(async () => {
    if (busy) return;
    const input: ChapterInput = { categoryId, name, text };
    const nextErrors = validateChapter(input);
    setErrors(nextErrors);
    setMessage(null);
    if (hasErrors(nextErrors)) {
      return;
    }

    setBusy(true);
    try {
      const saved = chapter
        ? await api.updateChapter(chapter.id, input)
        : await api.createChapter(input);
      onSaved(saved);
    } catch (error) {
      setMessage(isNotImplemented(error) ? t('admin.notImplemented') : t('admin.saveFailed'));
    } finally {
      setBusy(false);
    }
  }, [api, busy, categoryId, chapter, name, onSaved, t, text]);

  return (
    <View style={styles.card}>
      <Text style={styles.heading}>
        {chapter ? t('admin.edit') : t('admin.newChapterTitle')}
      </Text>

      <AdminField
        label="admin.field.name"
        value={name}
        onChangeText={setName}
        error={errors.name}
      />

      <AdminField
        label="admin.field.text"
        value={text}
        onChangeText={setText}
        multiline
      />

      {message ? <Text style={styles.message}>{message}</Text> : null}

      <View style={styles.actions}>
        <Pressable
          onPress={submit}
          disabled={busy}
          accessibilityRole="button"
          style={({ pressed }) => [styles.primary, (pressed || busy) && styles.pressed]}
        >
          {busy ? (
            <ActivityIndicator color={COLORS.cream} />
          ) : (
            <Text style={styles.primaryText}>
              {chapter ? t('admin.save') : t('admin.add')}
            </Text>
          )}
        </Pressable>

        {onCancel ? (
          <Pressable
            onPress={onCancel}
            accessibilityRole="button"
            style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}
          >
            <Text style={styles.secondaryText}>{t('admin.cancel')}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1.4,
    borderColor: COLORS.gold,
    backgroundColor: COLORS.cream,
    padding: 14,
    gap: 11,
  },

  heading: {
    fontSize: 15,
    fontFamily: 'serif',
    fontWeight: '700',
    color: COLORS.darkText,
  },

  message: {
    fontSize: 12,
    color: COLORS.danger,
  },

  actions: {
    flexDirection: 'row',
    gap: 10,
  },

  primary: {
    flex: 1,
    minHeight: 42,
    borderRadius: 13,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },

  primaryText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.cream,
  },

  secondary: {
    minHeight: 42,
    paddingHorizontal: 16,
    borderRadius: 13,
    borderWidth: 1.2,
    borderColor: COLORS.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },

  secondaryText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.goldDark,
  },

  pressed: {
    opacity: 0.75,
  },
});
