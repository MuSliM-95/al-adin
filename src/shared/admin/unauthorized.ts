type UnauthorizedListener = () => void;

const listeners = new Set<UnauthorizedListener>();

// Подписка на истечение сессии: HTTP-клиент сообщает, что сервер ответил 401
// на обычный запрос, а провайдер сессии сбрасывает состояние в anonymous.
// Возвращает функцию отписки.
export function onAdminUnauthorized(listener: UnauthorizedListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function notifyAdminUnauthorized(): void {
  for (const listener of listeners) {
    listener();
  }
}

// Только для тестов: убирает подписки между проверками.
export function resetAdminUnauthorizedListeners(): void {
  listeners.clear();
}
