import type { MessageKey } from '@/shared/i18n';
import type { CategoryInput, ChapterInput } from '@/shared/admin/types';

// Ошибки по полям формы. Значение — ключ словаря, текст подставляет экран.
export type FieldErrors<T> = Partial<Record<keyof T, MessageKey>>;

const NAME_PATTERN = /^[a-zA-Z0-9-]+$/;

function required(value: string): boolean {
  return value.trim().length > 0;
}

// Обязательные поля категории по CategoryModel, плюс проверка name и imageUrl.
export function validateCategory(input: CategoryInput): FieldErrors<CategoryInput> {
  const errors: FieldErrors<CategoryInput> = {};

  if (!required(input.name)) {
    errors.name = 'admin.error.required';
  } else if (!NAME_PATTERN.test(input.name)) {
    errors.name = 'admin.error.name';
  }

  if (!required(input.title)) errors.title = 'admin.error.required';
  if (!required(input.subtitle)) errors.subtitle = 'admin.error.required';
  if (!required(input.description)) errors.description = 'admin.error.required';

  if (!required(input.imageUrl)) {
    errors.imageUrl = 'admin.error.required';
  } else if (!/^https?:\/\//.test(input.imageUrl)) {
    errors.imageUrl = 'admin.error.imageUrl';
  }

  if (!Number.isInteger(input.position) || input.position < 0) {
    errors.position = 'admin.error.position';
  }

  return errors;
}

// У главы обязателен только name: в ChapterModel text допускает null.
export function validateChapter(input: ChapterInput): FieldErrors<ChapterInput> {
  const errors: FieldErrors<ChapterInput> = {};

  if (!required(input.name)) errors.name = 'admin.error.required';
  if (!required(input.categoryId)) errors.categoryId = 'admin.error.required';

  return errors;
}

export function hasErrors(errors: object): boolean {
  return Object.values(errors).some((value) => value !== undefined);
}
