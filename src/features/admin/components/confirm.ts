import { Alert, Platform } from 'react-native';

type Options = {
  message: string;
  confirmLabel: string;
  cancelLabel: string;
};

// Подтверждение опасного действия. На веб-панели используется window.confirm,
// в приложении — Alert. Возвращает true, если пользователь подтвердил.
export function confirmDestructive({
  message,
  confirmLabel,
  cancelLabel,
}: Options): Promise<boolean> {
  if (Platform.OS === 'web') {
    return Promise.resolve(window.confirm(message));
  }
  return new Promise((resolve) => {
    Alert.alert('', message, [
      { text: cancelLabel, style: 'cancel', onPress: () => resolve(false) },
      { text: confirmLabel, style: 'destructive', onPress: () => resolve(true) },
    ]);
  });
}
