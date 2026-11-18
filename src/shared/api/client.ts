import type { Locale } from '../i18n';
import type { Article, Faq, Question, QuestionInput, Section, Video } from './types';

export class ApiError extends Error {
  status: number | null;

  constructor(message: string, status: number | null = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

// Контракт клиента. Каждый метод принимает язык, на котором нужен контент.
export interface ContentApi {
  // parentId = null или undefined: разделы верхнего уровня.
  getSections(parentId: string | null | undefined, lang: Locale): Promise<Section[]>;
  // Неизвестный id: null.
  getSection(id: string, lang: Locale): Promise<Section | null>;
  // id статьи совпадает с id её раздела. Неизвестный id: null.
  getArticle(id: string, lang: Locale): Promise<Article | null>;
  getVideos(sectionId: string, lang: Locale): Promise<Video[]>;
  getFaq(lang: Locale): Promise<Faq[]>;
  submitQuestion(input: QuestionInput, lang: Locale): Promise<Question>;
}
