import type {
  AdminCategory,
  AdminChapter,
  AdminSession,
  AdminUserInput,
  CategoryInput,
  ChapterInput,
} from './types';

// Контракт клиента панели администратора.
// Серверные методы записи категорий пока отвечают 501 — ошибку отдаёт AdminApiError.
export interface AdminApi {
  // Неверные учётные данные — AdminApiError со статусом 401.
  login(input: AdminUserInput): Promise<AdminSession>;
  logout(): Promise<void>;
  // 401 означает «сессии нет» и даёт null, а не ошибку.
  getSession(): Promise<AdminSession | null>;
  getCategories(): Promise<AdminCategory[]>;
  createCategory(input: CategoryInput): Promise<AdminCategory>;
  updateCategory(id: string, input: CategoryInput): Promise<AdminCategory>;
  deleteCategory(id: string): Promise<void>;
  // Список глав конкретной категории (GET /chapters?categoryId=).
  getChapters(categoryId: string): Promise<AdminChapter[]>;
  createChapter(input: ChapterInput): Promise<AdminChapter>;
  updateChapter(id: string, input: ChapterInput): Promise<AdminChapter>;
  deleteChapter(id: string): Promise<void>;
}
