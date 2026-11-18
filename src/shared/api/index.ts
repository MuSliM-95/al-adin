import type { ContentApi } from './client';
import { createHttpApi } from './http';
import { mockApi } from './mock';

export * from './client';
export * from './types';

// Без EXPO_PUBLIC_API_URL приложение работает на заглушке и не ходит в сеть.
export function getContentApi(): ContentApi {
  const baseUrl = process.env.EXPO_PUBLIC_API_URL;
  return baseUrl ? createHttpApi(baseUrl) : mockApi;
}
