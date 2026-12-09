import type { AdminApi } from './client';
import { createAdminHttpApi } from './http';
import { createMockAdminApi } from './mock';

export * from './client';
export * from './types';

// Демо-режим: сервер не подключён, панель работает на мок-хранилище.
export function isDemoMode(): boolean {
  return !process.env.EXPO_PUBLIC_API_URL;
}

// Клиенты создаются один раз: мок хранит изменения в памяти до перезагрузки
// страницы, а HTTP-клиент не пересоздаётся на каждый рендер экрана.
let mockApi: AdminApi | null = null;
let httpApi: AdminApi | null = null;

export function getAdminApi(): AdminApi {
  const baseUrl = process.env.EXPO_PUBLIC_API_URL;
  if (baseUrl) {
    if (!httpApi) {
      httpApi = createAdminHttpApi(baseUrl);
    }
    return httpApi;
  }
  if (!mockApi) {
    mockApi = createMockAdminApi();
  }
  return mockApi;
}

// Только для тестов: сбрасывает встроенные клиенты.
export function resetMockAdminApi(): void {
  mockApi = null;
  httpApi = null;
}
