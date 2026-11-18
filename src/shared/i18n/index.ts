import { useCallback } from 'react';

import { ru, type MessageKey, type Messages } from './locales/ru';

export type { MessageKey, Messages };

// Чтобы добавить язык: создать src/shared/i18n/locales/<код>.ts типа
// Partial<Messages>, добавить код в SUPPORTED_LOCALES и словарь в DICTIONARIES.
export const SUPPORTED_LOCALES = ['ru'] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'ru';

const DICTIONARIES: Record<Locale, Partial<Messages>> = {
  ru,
};

let currentLocale: Locale = DEFAULT_LOCALE;

export function getLocale(): Locale {
  return currentLocale;
}

export function setLocale(locale: string): void {
  if ((SUPPORTED_LOCALES as readonly string[]).includes(locale)) {
    currentLocale = locale as Locale;
  }
}

export type MessageParams = Record<string, string | number>;

// Берёт строку из словаря; если ключа нет, берёт русскую. Подставляет {name}.
export function translate(
  messages: Partial<Messages>,
  key: MessageKey,
  params?: MessageParams
): string {
  const template = messages[key] ?? ru[key];
  if (!params) {
    return template;
  }
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match
  );
}

export function t(key: MessageKey, params?: MessageParams): string {
  return translate(DICTIONARIES[currentLocale], key, params);
}

export function useT() {
  return useCallback(
    (key: MessageKey, params?: MessageParams) => t(key, params),
    []
  );
}
