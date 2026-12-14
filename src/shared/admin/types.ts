// Сущности панели администратора. Совпадают с полями CategoryModel и ChapterModel
// на сервере; id приходят числом, но по панели ходят строкой (slug в демо-режиме).

export type AdminCategory = {
  id: string;
  name: string;
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  position: number;
  chaptersCount?: number;
};

export type AdminChapter = {
  id: string;
  categoryId: string;
  name: string;
  text: string;
};

export type AdminSession = {
  id: string;
  login: string;
  role: string;
};

export type AdminUserInput = {
  login: string;
  password: string;
};

export type CategoryInput = {
  name: string;
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  position: number;
};

export type ChapterInput = {
  categoryId: string;
  name: string;
  text: string;
};

// Ошибка панели: статус ответа и признак «эндпоинт ещё не реализован».
export class AdminApiError extends Error {
  status: number | null;
  notImplemented: boolean;

  constructor(message: string, status: number | null = null) {
    super(message);
    this.name = 'AdminApiError';
    this.status = status;
    this.notImplemented = status === 501;
  }
}

// Сервер ответил 501 или 404 на запись — сохранение недоступно.
export function isNotImplemented(error: unknown): boolean {
  return (
    error instanceof AdminApiError &&
    (error.notImplemented || error.status === 404)
  );
}
