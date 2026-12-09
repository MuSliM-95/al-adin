import { hasErrors, validateCategory, validateChapter } from '../validation';

const VALID_CATEGORY = {
  name: 'iman',
  title: 'Иман',
  subtitle: 'Основы веры',
  description: 'Вера в сердце',
  imageUrl: 'https://example.com/iman.png',
  position: 1,
};

describe('validateCategory', () => {
  it('пропускает корректную категорию без ошибок', () => {
    expect(validateCategory(VALID_CATEGORY)).toEqual({});
  });

  it('требует заполнить обязательные поля', () => {
    const errors = validateCategory({
      name: '',
      title: '',
      subtitle: '',
      description: '',
      imageUrl: '',
      position: Number.NaN,
    });

    expect(errors.name).toBe('admin.error.required');
    expect(errors.title).toBe('admin.error.required');
    expect(errors.subtitle).toBe('admin.error.required');
    expect(errors.description).toBe('admin.error.required');
    expect(errors.imageUrl).toBe('admin.error.required');
    expect(errors.position).toBe('admin.error.position');
    expect(hasErrors(errors)).toBe(true);
  });

  it('отклоняет name с пробелом и кириллицей', () => {
    expect(validateCategory({ ...VALID_CATEGORY, name: 'my iman' }).name).toBe(
      'admin.error.name'
    );
    expect(validateCategory({ ...VALID_CATEGORY, name: 'иман' }).name).toBe(
      'admin.error.name'
    );
  });

  it('отклоняет imageUrl без схемы', () => {
    expect(validateCategory({ ...VALID_CATEGORY, imageUrl: 'example.com/iman.png' }).imageUrl).toBe(
      'admin.error.imageUrl'
    );
    expect(validateCategory({ ...VALID_CATEGORY, imageUrl: 'ftp://example.com/a.png' }).imageUrl).toBe(
      'admin.error.imageUrl'
    );
  });

  it('отклоняет отрицательную и дробную position', () => {
    expect(validateCategory({ ...VALID_CATEGORY, position: -1 }).position).toBe(
      'admin.error.position'
    );
    expect(validateCategory({ ...VALID_CATEGORY, position: 1.5 }).position).toBe(
      'admin.error.position'
    );
    expect(validateCategory({ ...VALID_CATEGORY, position: 0 }).position).toBeUndefined();
  });
});

describe('validateChapter', () => {
  it('пропускает главу с пустым text', () => {
    expect(validateChapter({ categoryId: 'iman', name: 'Глава', text: '' })).toEqual({});
  });

  it('требует название главы', () => {
    const errors = validateChapter({ categoryId: 'iman', name: '  ', text: '' });
    expect(errors.name).toBe('admin.error.required');
    expect(hasErrors(errors)).toBe(true);
  });
});
