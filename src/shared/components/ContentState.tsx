import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { useT } from '../i18n';

type Props = {
  loading: boolean;
  error: Error | null;
  onRetry: () => void;
  // Цвет зависит от фона экрана.
  color: string;
};

// Индикатор загрузки или сообщение об ошибке вместо содержимого.
export default function ContentState({ loading, error, onRetry, color }: Props) {
  const t = useT();

  if (loading) {
    return (
      <View style={styles.box}>
        <ActivityIndicator color={color} />
        <Text style={[styles.text, { color }]}>{t('common.loading')}</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.box}>
        <Text style={[styles.text, { color }]}>{t('common.error')}</Text>
        <Pressable onPress={onRetry} accessibilityRole="button" hitSlop={8}>
          <Text style={[styles.retry, { color }]}>{t('common.retry')}</Text>
        </Pressable>
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    gap: 10,
    paddingVertical: 24,
  },

  text: {
    fontSize: 14,
  },

  retry: {
    fontSize: 14,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
});
