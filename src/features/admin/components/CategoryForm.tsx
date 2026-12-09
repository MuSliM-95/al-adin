import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { isNotImplemented, type AdminApi, type AdminCategory, type CategoryInput } from '@/shared/admin';
import { useT } from '@/shared/i18n';
import { COLORS } from '@/shared/styles/style';

import AdminField from './AdminField';
import { hasErrors, validateCategory, type FieldErrors } from '../validation';

type Props = {
  api: AdminApi;
  // Заданная категория — форма редактирования, undefined — создание.
  category?: AdminCategory;
  onSaved: (category: AdminCategory) => void;
  onCancel?: () => void;
};

function toInput(category?: AdminCategory): CategoryInput {
  return {
    name: category?.name ?? '',
    title: category?.title ?? '',
    subtitle: category?.subtitle ?? '',
    description: category?.description ?? '',
    imageUrl: category?.imageUrl ?? '',
    position: category?.position ?? 0,
  };
}

// Форма категории: поля по CategoryModel, проверка до отправки.
// При 501/404 список на экране не меняется, а введённые значения остаются.
export default function CategoryForm({ api, category, onSaved, onCancel }: Props) {
  const t = useT();

  const [form, setForm] = useState<CategoryInput>(() => toInput(category));
  // position держим строкой, чтобы поле можно было очистить и набрать число.
  const [positionText, setPositionText] = useState(String(category?.position ?? 0));
  const [errors, setErrors] = useState<FieldErrors<CategoryInput>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const update = useCallback(<K extends keyof CategoryInput>(key: K, value: CategoryInput[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  }, []);

  const changePosition = useCallback((value: string) => {
    setPositionText(value);
    const trimmed = value.trim();
    // Пустое или дробное значение отправлять нельзя — валидация это поймает.
    update('position', trimmed === '' ? Number.NaN : Number(trimmed));
  }, [update]);

  const submit = useCallback(async () => {
    if (busy) return;
    const nextErrors = validateCategory(form);
    setErrors(nextErrors);
    setMessage(null);
    if (hasErrors(nextErrors)) {
      return;
    }

    setBusy(true);
    try {
      const saved = category
        ? await api.updateCategory(category.id, form)
        : await api.createCategory(form);
      onSaved(saved);
    } catch (error) {
      setMessage(isNotImplemented(error) ? t('admin.notImplemented') : t('admin.saveFailed'));
    } finally {
      setBusy(false);
    }
  }, [api, busy, category, form, onSaved, t]);

  return (
    <View style={styles.card}>
      <AdminField
        label="admin.field.name"
        value={form.name}
        onChangeText={(value) => update('name', value)}
        error={errors.name}
      />

      <AdminField
        label="admin.field.title"
        value={form.title}
        onChangeText={(value) => update('title', value)}
        error={errors.title}
      />

      <AdminField
        label="admin.field.subtitle"
        value={form.subtitle}
        onChangeText={(value) => update('subtitle', value)}
        error={errors.subtitle}
      />

      <AdminField
        label="admin.field.description"
        value={form.description}
        onChangeText={(value) => update('description', value)}
        error={errors.description}
        multiline
      />

      <AdminField
        label="admin.field.imageUrl"
        value={form.imageUrl}
        onChangeText={(value) => update('imageUrl', value)}
        error={errors.imageUrl}
      />

      <AdminField
        label="admin.field.position"
        value={positionText}
        onChangeText={changePosition}
        error={errors.position}
        keyboardType="number-pad"
      />

      {message ? <Text style={styles.message}>{message}</Text> : null}

      <View style={styles.actions}>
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
            <Text style={styles.primaryText}>{t('admin.save')}</Text>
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

  message: {
    fontSize: 12,
    color: COLORS.danger,
  },

  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 2,
  },

  primary: {
    flex: 1,
    minHeight: 44,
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
    minHeight: 44,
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
