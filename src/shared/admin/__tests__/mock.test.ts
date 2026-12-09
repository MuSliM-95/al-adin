import { getAdminApi, isDemoMode, resetMockAdminApi } from '..';
import { createMockAdminApi } from '../mock';
import { AdminApiError } from '../types';

const CATEGORY = {
  name: 'sira',
  title: 'Сира',
  subtitle: 'Жизнь пророка',
  description: 'Биография',
  imageUrl: 'https://example.com/sira.png',
  position: 4,
};

beforeEach(() => {
  delete process.env.EXPO_PUBLIC_API_URL;
  resetMockAdminApi();
});

describe('mock admin api', () => {
  it('отдаёт категории в порядке position и считает главы', async () => {
    const api = createMockAdminApi();
    const categories = await api.getCategories();

    expect(categories.map((item) => item.name)).toEqual(['iman', 'islam', 'ihsan']);
    expect(categories.map((item) => item.position)).toEqual([1, 2, 3]);
    expect(categories[0].chaptersCount).toBe(6);
  });

  it('создаёт, меняет и удаляет категорию', async () => {
    const api = createMockAdminApi();

    const created = await api.createCategory(CATEGORY);
    const afterCreate = await api.getCategories();
    expect(afterCreate.map((item) => item.name)).toContain('sira');
    expect(afterCreate[afterCreate.length - 1].id).toBe(created.id);

    await api.updateCategory(created.id, { ...CATEGORY, title: 'Жизнь пророка' });
    const afterUpdate = await api.getCategories();
    expect(afterUpdate.find((item) => item.id === created.id)?.title).toBe('Жизнь пророка');

    await api.deleteCategory(created.id);
    const afterDelete = await api.getCategories();
    expect(afterDelete.map((item) => item.id)).not.toContain(created.id);
    expect(afterDelete.map((item) => item.name)).toEqual(['iman', 'islam', 'ihsan']);
  });

  it('не удаляет другие категории и не даёт повторно удалить ту же', async () => {
    const api = createMockAdminApi();
    const categories = await api.getCategories();
    await api.deleteCategory(categories[0].id);

    const rest = await api.getCategories();
    expect(rest.map((item) => item.name)).toEqual(['islam', 'ihsan']);
    await expect(api.deleteCategory(categories[0].id)).rejects.toBeInstanceOf(AdminApiError);
  });

  it('фильтрует главы по categoryId', async () => {
    const api = createMockAdminApi();
    const chapters = await api.getChapters('iman');
    expect(chapters.length).toBeGreaterThan(0);
    expect(chapters.every((item) => item.categoryId === 'iman')).toBe(true);
  });

  it('добавляет, меняет и удаляет главу', async () => {
    const api = createMockAdminApi();

    const created = await api.createChapter({ categoryId: 'iman', name: 'Новая глава', text: '' });
    expect((await api.getChapters('iman')).map((item) => item.id)).toContain(created.id);

    await api.updateChapter(created.id, { categoryId: 'iman', name: 'Глава', text: 'Текст' });
    const updated = (await api.getChapters('iman')).find((item) => item.id === created.id);
    expect(updated?.name).toBe('Глава');
    expect(updated?.text).toBe('Текст');

    await api.deleteChapter(created.id);
    expect((await api.getChapters('iman')).map((item) => item.id)).not.toContain(created.id);
  });

  it('вход принимает любой непустой логин и пароль с ролью ADMIN', async () => {
    const api = createMockAdminApi();
    await expect(api.login({ login: 'admin', password: '123' })).resolves.toMatchObject({
      role: 'ADMIN',
    });
    await expect(api.login({ login: ' ', password: '123' })).rejects.toBeInstanceOf(AdminApiError);
  });

  it('getSession возвращает null после logout', async () => {
    const api = createMockAdminApi();
    expect(await api.getSession()).toBeNull();
    await api.login({ login: 'admin', password: '123' });
    expect(await api.getSession()).not.toBeNull();
    await api.logout();
    expect(await api.getSession()).toBeNull();
  });

  it('getAdminApi без EXPO_PUBLIC_API_URL возвращает мок без сети', async () => {
    const fetchSpy = jest.fn();
    global.fetch = fetchSpy as unknown as typeof fetch;

    expect(isDemoMode()).toBe(true);
    const api = getAdminApi();
    await api.getCategories();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('getAdminApi с EXPO_PUBLIC_API_URL не использует мок', async () => {
    process.env.EXPO_PUBLIC_API_URL = 'https://api.example';
    const fetchSpy = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => [],
    });
    global.fetch = fetchSpy as unknown as typeof fetch;

    expect(isDemoMode()).toBe(false);
    await getAdminApi().getCategories();
    expect(fetchSpy).toHaveBeenCalled();
  });
});
