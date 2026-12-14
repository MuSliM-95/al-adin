import { mockRu } from '../api/mock/ru';
import type { AdminApi } from './client';
import {
  AdminApiError,
  type AdminCategory,
  type AdminChapter,
  type AdminSession,
  type CategoryInput,
  type ChapterInput,
} from './types';

const MOCK_ROLE = 'ADMIN';

// Картинки для исходных категорий. В заглушке контента поля imageUrl нет,
// у CategoryModel оно обязательное, поэтому держим локальные заглушки.
const CATEGORY_IMAGES: Record<string, string> = {
  iman: 'https://placehold.co/600x400/0B3D3A/F8F0DF?text=Iman',
  islam: 'https://placehold.co/600x400/0B3D3A/F8F0DF?text=Islam',
  ihsan: 'https://placehold.co/600x400/0B3D3A/F8F0DF?text=Ihsan',
};

const FAILED = 'Request failed';

// Начальное содержимое мок-хранилища: категории — разделы верхнего уровня
// из заглушки контента, главы — их дочерние разделы.
function initialCategories(): AdminCategory[] {
  return mockRu.sections
    .filter((section) => section.parentId === null)
    .slice()
    .sort((a, b) => a.order - b.order)
    .map((section) => ({
      id: section.id,
      name: section.id,
      title: section.title,
      subtitle: section.subtitle ?? '',
      description: section.description ?? '',
      imageUrl: CATEGORY_IMAGES[section.id] ?? 'https://placehold.co/600x400',
      position: section.order,
    }));
}

function initialChapters(): AdminChapter[] {
  return mockRu.sections
    .filter((section) => section.parentId !== null)
    .map((section) => ({
      id: `chapter-${section.id}`,
      categoryId: section.parentId as string,
      name: section.title,
      text: section.description ?? '',
    }));
}

function withCounts(
  categories: AdminCategory[],
  chapters: AdminChapter[]
): AdminCategory[] {
  return categories
    .slice()
    .sort((a, b) => a.position - b.position)
    .map((category) => ({
      ...category,
      chaptersCount: chapters.filter((item) => item.categoryId === category.id).length,
    }));
}

// Заглушка панели: изменения живут в памяти до перезагрузки страницы,
// сетевых запросов нет, вход принимает любой непустой логин и пароль.
export function createMockAdminApi(): AdminApi {
  let categories = initialCategories();
  const chapters = initialChapters();
  let session: AdminSession | null = null;
  let counter = 0;

  const nextId = (prefix: string) => {
    counter += 1;
    return `${prefix}-${counter}`;
  };

  const findCategory = (id: string) => categories.find((item) => item.id === id);

  return {
    async login(input) {
      if (!input.login.trim() || !input.password.trim()) {
        throw new AdminApiError(FAILED, 401);
      }
      session = { id: 'mock-admin', login: input.login.trim(), role: MOCK_ROLE };
      return session;
    },

    async logout() {
      session = null;
    },

    async getSession() {
      return session;
    },

    async getCategories() {
      return withCounts(categories, chapters);
    },

    async createCategory(input: CategoryInput) {
      if (categories.some((item) => item.name === input.name)) {
        throw new AdminApiError(FAILED, 409);
      }
      const category: AdminCategory = { id: nextId('category'), ...input };
      categories = [...categories, category];
      return category;
    },

    async updateCategory(id, input) {
      const current = findCategory(id);
      if (!current) {
        throw new AdminApiError(FAILED, 404);
      }
      const updated: AdminCategory = { ...current, ...input };
      categories = categories.map((item) => (item.id === id ? updated : item));
      return updated;
    },

    async deleteCategory(id) {
      if (!findCategory(id)) {
        throw new AdminApiError(FAILED, 404);
      }
      categories = categories.filter((item) => item.id !== id);
      for (let index = chapters.length - 1; index >= 0; index -= 1) {
        if (chapters[index].categoryId === id) chapters.splice(index, 1);
      }
    },

    async getChapters(categoryId) {
      return chapters.filter((item) => item.categoryId === categoryId);
    },

    async createChapter(input: ChapterInput) {
      if (!findCategory(input.categoryId)) {
        throw new AdminApiError(FAILED, 404);
      }
      const chapter: AdminChapter = { id: nextId('chapter'), ...input };
      chapters.push(chapter);
      return chapter;
    },

    async updateChapter(id, input) {
      const chapter = chapters.find((item) => item.id === id);
      if (!chapter) {
        throw new AdminApiError(FAILED, 404);
      }
      chapter.name = input.name;
      chapter.text = input.text;
      return chapter;
    },

    async deleteChapter(id) {
      const index = chapters.findIndex((item) => item.id === id);
      if (index < 0) {
        throw new AdminApiError(FAILED, 404);
      }
      chapters.splice(index, 1);
    },
  };
}
