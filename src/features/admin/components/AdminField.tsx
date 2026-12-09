import { StyleSheet, Text, TextInput, View } from 'react-native';

import { useT, type MessageKey } from '@/shared/i18n';
import { COLORS } from '@/shared/styles/style';

type Props = {
  label: MessageKey;
  value: string;
  onChangeText: (value: string) => void;
  // Ключ ошибки из validation.ts; текст подставляет useT().
  error?: MessageKey;
  placeholder?: string;
  multiline?: boolean;
  // Числовые поля (position) — клавиатура с цифрами.
  keyboardType?: 'default' | 'number-pad';
  secureTextEntry?: boolean;
  autoCapitalize?: 'none' | 'sentences';
};

// Поле формы панели: подпись, ввод и текст ошибки под полем.
export default function AdminField({
  label,
  value,
  onChangeText,
  error,
  placeholder,
  multiline,
  keyboardType,
  secureTextEntry,
  autoCapitalize,
}: Props) {
  const t = useT();

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{t(label)}</Text>

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={COLORS.secondaryText}
        multiline={multiline}
        keyboardType={keyboardType}
        secureTextEntry={secureTextEntry}
        autoCapitalize={autoCapitalize ?? 'sentences'}
        autoCorrect={false}
        style={[
          styles.input,
          multiline && styles.inputMultiline,
          error ? styles.inputError : null,
        ]}
      />

      {error ? <Text style={styles.error}>{t(error)}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: 5,
  },

  label: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.darkText,
  },

  input: {
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 1.2,
    borderColor: COLORS.gold,
    backgroundColor: COLORS.creamLight,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.darkText,
  },

  inputMultiline: {
    minHeight: 110,
    textAlignVertical: 'top',
  },

  inputError: {
    borderColor: COLORS.danger,
  },

  error: {
    fontSize: 11,
    color: COLORS.danger,
  },
});
