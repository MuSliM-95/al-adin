import { useCallback, useEffect, useState } from 'react';

export type ResourceResult<T> = {
  key: string;
  data: T | null;
  error: Error | null;
};

// Локальная правка загруженных данных. Принимает updater, а не готовый список:
// React применяет такие поправки по очереди к текущему состоянию, поэтому
// два подряд удаления не вернут в список уже удалённую строку.
export function applyResourceUpdate<T>(
  prev: ResourceResult<T> | null,
  requestKey: string,
  updater: (current: T) => T
): ResourceResult<T> | null {
  const current = prev?.key === requestKey ? prev.data : null;
  if (current === null) {
    return prev;
  }
  return { key: requestKey, data: updater(current), error: null };
}

// Загружает данные панели по ключу. Повтор — reload(),
// после изменений — reload() или updateData() без сетевого запроса.
export function useAdminResource<T>(key: string, load: () => Promise<T>) {
  const [result, setResult] = useState<ResourceResult<T> | null>(null);
  const [attempt, setAttempt] = useState(0);

  // Ответ относится к конкретному запросу; пока ключ не совпал, идёт загрузка.
  const requestKey = `${attempt}:${key}`;

  useEffect(() => {
    let active = true;

    load().then(
      (data) => {
        if (active) setResult({ key: requestKey, data, error: null });
      },
      (error: unknown) => {
        if (active) {
          setResult({
            key: requestKey,
            data: null,
            error: error instanceof Error ? error : new Error(String(error)),
          });
        }
      }
    );

    return () => {
      active = false;
    };
    // load намеренно не в зависимостях: её заменяет requestKey.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestKey]);

  const reload = useCallback(() => setAttempt((value) => value + 1), []);

  const updateData = useCallback(
    (updater: (current: T) => T) => {
      setResult((prev) => applyResourceUpdate(prev, requestKey, updater));
    },
    [requestKey]
  );

  const current = result?.key === requestKey ? result : null;

  return {
    data: current?.data ?? null,
    error: current?.error ?? null,
    loading: current === null,
    reload,
    updateData,
  };
}
