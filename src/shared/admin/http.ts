import { buildUrl } from '../api/url';
import type { AdminApi } from './client';
import {
  AdminApiError,
  type AdminCategory,
  type AdminChapter,
  type AdminSession,
  type CategoryInput,
  type ChapterInput,
} from './types';
import { notifyAdminUnauthorized } from './unauthorized';

type Init = {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  // 401 — это «сессии нет» (GET /auth/me, POST /auth/logout), а не ошибка.
  allowUnauthorized?: boolean;
};

// Серверные id — INTEGER, а маршруты панели работают со строкой,
// поэтому все id из ответов приводятся к строке.
function idOf(value: unknown): string {
  return value === null || value === undefined ? '' : String(value);
}

function toSession(raw: AdminSession | null): AdminSession | null {
  if (!raw) return null;
  return {
    id: idOf(raw.id),
    login: String(raw.login ?? ''),
    role: String(raw.role ?? ''),
  };
}

function toCategory(raw: AdminCategory): AdminCategory {
  return { ...raw, id: idOf(raw.id) };
}

function toChapter(raw: AdminChapter): AdminChapter {
  return { ...raw, id: idOf(raw.id), categoryId: idOf(raw.categoryId) };
}

function toList<T, R>(raw: unknown, map: (item: T) => R): R[] {
  return Array.isArray(raw) ? (raw as T[]).map(map) : [];
}

// Реализация AdminApi поверх fetch. Сессия живёт в httpOnly-cookie сервера,
// поэтому каждый запрос идёт с credentials: 'include' — ни пароль, ни cookie
// приложение не хранит.
export function createAdminHttpApi(baseUrl: string): AdminApi {
  async function request<T>(path: string, init: Init = {}): Promise<T | null> {
    const headers: Record<string, string> =
      init.body === undefined ? {} : { 'Content-Type': 'application/json' };

    let response: Response;
    try {
      response = await fetch(buildUrl(baseUrl, path, {}), {
        method: init.method ?? 'GET',
        credentials: 'include',
        headers,
        body: init.body === undefined ? undefined : JSON.stringify(init.body),
      });
    } catch {
      throw new AdminApiError('Network error');
    }

    if (response.status === 401) {
      // На /auth/me и /auth/logout 401 — обычный ответ «сессии нет».
      if (init.allowUnauthorized) {
        return null;
      }
      // На остальных запросах сессия истекла: провайдер сессии уводит на вход,
      // а запрос панели остаётся ошибкой.
      notifyAdminUnauthorized();
      throw new AdminApiError('Unauthorized', 401);
    }
    if (!response.ok) {
      throw new AdminApiError(`Request failed: ${response.status}`, response.status);
    }
    // 204 и пустое тело ошибкой не считаются.
    if (response.status === 204) {
      return null;
    }
    try {
      return (await response.json()) as T;
    } catch {
      return null;
    }
  }

  const categoryPath = (id: string) => `/categories/${encodeURIComponent(id)}`;
  const chapterPath = (id: string) => `/chapters/${encodeURIComponent(id)}`;

  // Пустое тело у метода, который обязан вернуть сущность, — ошибка.
  async function required<T>(result: T | null): Promise<T> {
    if (result === null) {
      throw new AdminApiError('Empty response');
    }
    return result;
  }

  return {
    async login(input) {
      const session = toSession(
        // 401 при входе — неверные учётные данные, а не истёкшая сессия.
        await request<AdminSession>('/auth/login', {
          method: 'POST',
          body: input,
          allowUnauthorized: true,
        })
      );
      try {
        return await required(session);
      } catch {
        // Сервер принял запрос, но не отдал сессию — считаем вход неудачным.
        throw new AdminApiError('Unauthorized', 401);
      }
    },

    async logout() {
      await request<null>('/auth/logout', { method: 'POST', allowUnauthorized: true });
    },

    // 401 здесь означает «сессии нет» и не сбрасывает состояние провайдера.
    async getSession() {
      return toSession(await request<AdminSession>('/auth/me', { allowUnauthorized: true }));
    },

    async getCategories() {
      const raw = await required(await request<AdminCategory[]>('/categories'));
      return toList(raw, toCategory).sort((a, b) => a.position - b.position);
    },

    async createCategory(input: CategoryInput) {
      return toCategory(
        await required(await request<AdminCategory>('/categories', { method: 'POST', body: input }))
      );
    },

    async updateCategory(id: string, input: CategoryInput) {
      return toCategory(
        await required(
          await request<AdminCategory>(categoryPath(id), { method: 'PATCH', body: input })
        )
      );
    },

    async deleteCategory(id: string) {
      await request<null>(categoryPath(id), { method: 'DELETE' });
    },

    async getChapters(categoryId: string) {
      const raw = await required(
        await request<AdminChapter[]>(`/chapters?categoryId=${encodeURIComponent(categoryId)}`)
      );
      return toList(raw, toChapter);
    },

    async createChapter(input: ChapterInput) {
      return toChapter(
        await required(await request<AdminChapter>('/chapters', { method: 'POST', body: input }))
      );
    },

    async updateChapter(id: string, input: ChapterInput) {
      return toChapter(
        await required(
          await request<AdminChapter>(chapterPath(id), { method: 'PATCH', body: input })
        )
      );
    },

    async deleteChapter(id: string) {
      await request<null>(chapterPath(id), { method: 'DELETE' });
    },
  };
}
