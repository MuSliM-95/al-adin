import { DEFAULT_LOCALE, type Locale } from '../../i18n';
import type { ContentApi } from '../client';
import type { Question } from '../types';
import { mockRu, type MockData } from './ru';

// Данные заглушки по языкам. Для нового языка добавить файл рядом с ru.ts.
export const MOCK_DATA: Record<Locale, MockData> = {
  ru: mockRu,
};

function dataFor(lang: Locale): MockData {
  return MOCK_DATA[lang] ?? MOCK_DATA[DEFAULT_LOCALE];
}

let questionCounter = 0;

// Заглушка не делает сетевых запросов.
export const mockApi: ContentApi = {
  async getSections(parentId, lang) {
    const parent = parentId ?? null;
    return dataFor(lang)
      .sections.filter((item) => item.parentId === parent)
      .sort((a, b) => a.order - b.order);
  },

  async getSection(id, lang) {
    return dataFor(lang).sections.find((item) => item.id === id) ?? null;
  },

  async getArticle(id, lang) {
    return dataFor(lang).articles.find((item) => item.id === id) ?? null;
  },

  async getVideos(sectionId, lang) {
    return dataFor(lang)
      .videos.filter((item) => item.sectionId === sectionId)
      .sort((a, b) => a.order - b.order);
  },

  async getFaq() {
    return [];
  },

  // В заглушке вопрос только принимается, никуда не отправляется.
  async submitQuestion(input) {
    questionCounter += 1;
    const question: Question = {
      id: `mock-question-${questionCounter}`,
      text: input.text,
      email: input.email ?? null,
      status: 'pending',
      answer: null,
    };
    return question;
  },
};
