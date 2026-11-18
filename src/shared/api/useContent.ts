import { useCallback, useEffect, useState } from 'react';

import { getLocale, type Locale } from '../i18n';
import { getContentApi } from './index';
import type { ContentApi } from './client';

type Result<T> = {
  key: string;
  data: T | null;
  error: Error | null;
};

// Загружает данные через ContentApi на текущем языке.
// Запрос повторяется, когда меняется что-то из deps или вызван reload().
export function useContent<T>(
  load: (api: ContentApi, lang: Locale) => Promise<T>,
  deps: readonly unknown[]
) {
  const [result, setResult] = useState<Result<T> | null>(null);
  const [attempt, setAttempt] = useState(0);

  // Ответ относится к конкретному запросу; пока ключ не совпал, идёт загрузка.
  const key = `${attempt}:${JSON.stringify(deps)}`;

  useEffect(() => {
    // После размонтирования (или смены ключа) старый ответ состояние не меняет.
    let active = true;

    load(getContentApi(), getLocale()).then(
      (data) => {
        if (active) setResult({ key, data, error: null });
      },
      (error: unknown) => {
        if (active) {
          setResult({
            key,
            data: null,
            error: error instanceof Error ? error : new Error(String(error)),
          });
        }
      }
    );

    return () => {
      active = false;
    };
    // load намеренно не в зависимостях: её заменяет key.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const reload = useCallback(() => setAttempt((value) => value + 1), []);

  const current = result?.key === key ? result : null;
  return {
    data: current?.data ?? null,
    error: current?.error ?? null,
    loading: current === null,
    reload,
  };
}
