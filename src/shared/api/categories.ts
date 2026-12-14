import { DEFAULT_LOCALE, type Locale } from '../i18n';
import { ApiError, type ContentApi } from './client';
import { MOCK_DATA } from './mock';
import { buildUrl } from './url';

// Плитки главного экрана. Показываются только эти три раздела,
// остальные имена категорий с сервера отбрасываются.
export const HOME_SECTION_IDS = ['iman', 'islam', 'ihsan'] as const;

export type HomeSectionId = (typeof HOME_SECTION_IDS)[number];

export type HomeSection = {
  id: HomeSectionId;
  title: string;
  subtitle: string;
};

// Отзыв GET /categories: нужны только поля плитки и position.
export type RemoteCategory = {
  name: string;
  title: string;
  subtitle?: string | null;
  position?: number | null;
};

const FALLBACK_SUBTITLES: Record<HomeSectionId, string> = {
  iman: 'Основы веры',
  islam: 'Поклонение и обязанности',
  ihsan: 'Искренность и духовность',
};

const FALLBACK_TITLES: Record<HomeSectionId, string> = {
  iman: 'Иман',
  islam: 'Ислам',
  ihsan: 'Ихсан',
};

function isHomeSectionId(name: string): name is HomeSectionId {
  return (HOME_SECTION_IDS as readonly string[]).includes(name);
}

// Запрос категорий главного экрана. Без параметра lang: категории общие для всех языков.
export async function fetchHomeCategories(baseUrl: string): Promise<RemoteCategory[]> {
  let response: Response;
  try {
    response = await fetch(buildUrl(baseUrl, '/categories', {}));
  } catch {
    throw new ApiError('Network error');
  }
  if (!response.ok) {
    throw new ApiError(`Request failed: ${response.status}`, response.status);
  }
  try {
    const data = (await response.json()) as unknown;
    return Array.isArray(data) ? (data as RemoteCategory[]) : [];
  } catch {
    throw new ApiError('Invalid response', response.status);
  }
}

// Оставляет знакомые категории, сортирует по position и превращает их в плитки.
export function toHomeSections(categories: RemoteCategory[]): HomeSection[] {
  return categories
    .filter((category) => isHomeSectionId(category.name))
    .slice()
    .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
    .map((category) => {
      const id = category.name as HomeSectionId;
      return {
        id,
        title: category.title?.trim() ? category.title : FALLBACK_TITLES[id],
        subtitle: category.subtitle?.trim() ? category.subtitle : FALLBACK_SUBTITLES[id],
      };
    });
}

// Плитки из встроенной заглушки: те же три раздела с прежними подписями,
// порядком и без единого сетевого запроса — даже когда сервер подключён,
// но /categories пуст или ответил ошибкой.
export function fallbackHomeSections(lang: Locale): HomeSection[] {
  const sections = (MOCK_DATA[lang] ?? MOCK_DATA[DEFAULT_LOCALE]).sections;
  return HOME_SECTION_IDS.map((id) => {
    const section = sections.find((item) => item.id === id);
    return {
      id,
      title: section?.title?.trim() ? section.title : FALLBACK_TITLES[id],
      subtitle: section?.subtitle?.trim() ? section.subtitle : FALLBACK_SUBTITLES[id],
    };
  });
}

// Категории главного экрана: с сервера при заданном EXPO_PUBLIC_API_URL,
// иначе из заглушки. Любая ошибка или пустой ответ дают плитки из заглушки
// без дополнительных запросов, поэтому экран не остаётся в загрузке.
// ContentApi при этом не расширяется и не используется: запасной набор берётся
// прямо из встроенных мок-данных, поэтому зависший /sections плитки не задержит.
export async function loadHomeSections(
  _api: ContentApi,
  lang: Locale
): Promise<HomeSection[]> {
  const baseUrl = process.env.EXPO_PUBLIC_API_URL;
  if (baseUrl) {
    try {
      const sections = toHomeSections(await fetchHomeCategories(baseUrl));
      if (sections.length > 0) {
        return sections;
      }
    } catch {
      // Пустой ответ, 4xx/5xx или сеть — ниже берём плитки из заглушки.
    }
  }
  return fallbackHomeSections(lang);
}
