import type { Locale } from '../i18n';
import { ApiError, type ContentApi } from './client';
import type { Faq, Question, Section, Video } from './types';

type Query = Record<string, string | undefined>;

function buildUrl(baseUrl: string, path: string, query: Query): string {
  const params = Object.entries(query)
    .filter((entry): entry is [string, string] => entry[1] !== undefined)
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join('&');
  const base = baseUrl.replace(/\/+$/, '');
  return params ? `${base}${path}?${params}` : `${base}${path}`;
}

// Реализация ContentApi поверх fetch. Любая ошибка сети или ответ не 2xx — ApiError.
export function createHttpApi(baseUrl: string): ContentApi {
  async function request<T>(
    path: string,
    query: Query,
    init?: RequestInit,
    allowNotFound = false
  ): Promise<T | null> {
    let response: Response;
    try {
      response = await fetch(buildUrl(baseUrl, path, query), init);
    } catch {
      throw new ApiError('Network error');
    }
    if (allowNotFound && response.status === 404) {
      return null;
    }
    if (!response.ok) {
      throw new ApiError(`Request failed: ${response.status}`, response.status);
    }
    try {
      return (await response.json()) as T;
    } catch {
      throw new ApiError('Invalid response', response.status);
    }
  }

  const get = async <T>(path: string, query: Query, allowNotFound = false) =>
    request<T>(path, query, undefined, allowNotFound);

  return {
    async getSections(parentId, lang: Locale) {
      return (await get<Section[]>('/sections', { parent: parentId ?? undefined, lang })) ?? [];
    },
    getSection(id, lang) {
      return get('/sections/' + encodeURIComponent(id), { lang }, true);
    },
    getArticle(id, lang) {
      return get('/articles/' + encodeURIComponent(id), { lang }, true);
    },
    async getVideos(sectionId, lang) {
      return (await get<Video[]>('/videos', { section: sectionId, lang })) ?? [];
    },
    async getFaq(lang) {
      return (await get<Faq[]>('/faq', { lang })) ?? [];
    },
    async submitQuestion(input, lang) {
      const result = await request<Question>(
        '/questions',
        { lang },
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        }
      );
      if (!result) {
        throw new ApiError('Empty response');
      }
      return result;
    },
  };
}
