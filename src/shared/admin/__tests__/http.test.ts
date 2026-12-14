import { createAdminHttpApi } from '../http';
import { AdminApiError } from '../types';
import {
  onAdminUnauthorized,
  resetAdminUnauthorizedListeners,
} from '../unauthorized';

const mockFetch = jest.fn();

beforeEach(() => {
  mockFetch.mockReset();
  resetAdminUnauthorizedListeners();
  global.fetch = mockFetch as unknown as typeof fetch;
});

function respond(status: number, body: unknown) {
  mockFetch.mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  });
}

// Ответ с числовыми id, как их отдают серверные модели (INTEGER).
const SERVER_CATEGORY = {
  id: 1,
  name: 'iman',
  title: 'Иман',
  subtitle: 'Основы веры',
  description: 'Вера',
  imageUrl: 'https://example.com/iman.png',
  position: 1,
};

const CATEGORY = {
  name: 'iman',
  title: 'Иман',
  subtitle: 'Основы веры',
  description: 'Вера',
  imageUrl: 'https://example.com/iman.png',
  position: 1,
};

describe('admin http api', () => {
  const api = createAdminHttpApi('https://api.example');

  it('входит через POST /auth/login с cookie сессии', async () => {
    respond(200, { id: 1, login: 'admin', role: 'ADMIN' });
    const session = await api.login({ login: 'admin', password: 'secret' });

    const [url, init] = mockFetch.mock.calls[0];
    expect(url).toBe('https://api.example/auth/login');
    expect(init.method).toBe('POST');
    expect(init.credentials).toBe('include');
    expect(JSON.parse(init.body)).toEqual({ login: 'admin', password: 'secret' });
    expect(session.role).toBe('ADMIN');
  });

  it('отправляет credentials: include в каждом запросе панели', async () => {
    respond(200, []);
    await api.getCategories();
    await api.getChapters('iman');

    respond(201, SERVER_CATEGORY);
    await api.createCategory(CATEGORY);
    await api.updateCategory('1', CATEGORY);

    respond(201, { id: 5, categoryId: 1, name: 'Глава', text: '' });
    await api.createChapter({ categoryId: '1', name: 'Глава', text: '' });
    await api.updateChapter('5', { categoryId: '1', name: 'Глава', text: '' });

    respond(204, null);
    await api.deleteCategory('1');
    await api.deleteChapter('5');

    respond(200, { id: 1, login: 'admin', role: 'ADMIN' });
    await api.login({ login: 'admin', password: 'x' });
    await api.logout();
    await api.getSession();

    expect(mockFetch).toHaveBeenCalledTimes(11);
    for (const [, init] of mockFetch.mock.calls) {
      expect(init.credentials).toBe('include');
    }
  });

  it('приводит числовые id сервера к строке', async () => {
    respond(200, [
      { ...SERVER_CATEGORY, id: 2, name: 'ihsan', position: 3 },
      SERVER_CATEGORY,
    ]);
    const categories = await api.getCategories();
    expect(categories.map((item) => item.id)).toEqual(['1', '2']);
    expect(categories.every((item) => typeof item.id === 'string')).toBe(true);

    respond(200, [{ id: 7, categoryId: 1, name: 'Глава', text: null }]);
    const chapters = await api.getChapters('1');
    expect(chapters[0].id).toBe('7');
    expect(chapters[0].categoryId).toBe('1');

    respond(200, { id: 1, login: 'admin', role: 'ADMIN' });
    const session = await api.getSession();
    expect(session?.id).toBe('1');
  });

  it('getSession возвращает null при 401, а не ошибку', async () => {
    respond(401, {});
    await expect(api.getSession()).resolves.toBeNull();
  });

  it('401 на чтении и записи уведомляет об истёкшей сессии', async () => {
    const listener = jest.fn();
    onAdminUnauthorized(listener);

    respond(401, {});
    await expect(api.getCategories()).rejects.toBeInstanceOf(AdminApiError);
    expect(listener).toHaveBeenCalledTimes(1);

    await expect(api.deleteCategory('1')).rejects.toBeInstanceOf(AdminApiError);
    await expect(api.createChapter({ categoryId: '1', name: 'Глава', text: '' })).rejects.toBeInstanceOf(
      AdminApiError
    );
    expect(listener).toHaveBeenCalledTimes(3);
  });

  it('401 на входе не считается истечением сессии', async () => {
    const listener = jest.fn();
    onAdminUnauthorized(listener);

    respond(401, {});
    await expect(api.login({ login: 'admin', password: 'bad' })).rejects.toBeInstanceOf(
      AdminApiError
    );
    expect(listener).not.toHaveBeenCalled();
  });

  it('401 на /auth/me и /auth/logout сессию не сбрасывает', async () => {
    const listener = jest.fn();
    onAdminUnauthorized(listener);

    respond(401, {});
    await api.getSession();
    await api.logout();
    expect(listener).not.toHaveBeenCalled();
  });

  it('строит адреса методов и сортирует категории по position', async () => {
    respond(200, [
      { ...SERVER_CATEGORY, id: 2, name: 'ihsan', position: 3 },
      SERVER_CATEGORY,
    ]);
    const categories = await api.getCategories();
    expect(mockFetch.mock.calls[0][0]).toBe('https://api.example/categories');
    expect(categories.map((item) => item.position)).toEqual([1, 3]);

    respond(200, []);
    await api.getChapters('iman');
    expect(mockFetch.mock.calls[1][0]).toBe('https://api.example/chapters?categoryId=iman');
  });

  it('отправляет POST и PATCH категории с телом', async () => {
    respond(201, SERVER_CATEGORY);
    await api.createCategory(CATEGORY);
    const [createUrl, createInit] = mockFetch.mock.calls[0];
    expect(createUrl).toBe('https://api.example/categories');
    expect(createInit.method).toBe('POST');
    expect(JSON.parse(createInit.body)).toEqual(CATEGORY);

    respond(200, { ...SERVER_CATEGORY, title: 'Новый' });
    const updated = await api.updateCategory('1', { ...CATEGORY, title: 'Новый' });
    const [updateUrl, updateInit] = mockFetch.mock.calls[1];
    expect(updateUrl).toBe('https://api.example/categories/1');
    expect(updateInit.method).toBe('PATCH');
    expect(JSON.parse(updateInit.body).title).toBe('Новый');
    expect(updated.id).toBe('1');
  });

  it('удаляет главу через DELETE /chapters/:id', async () => {
    respond(204, null);
    await api.deleteChapter('7');
    const [url, init] = mockFetch.mock.calls[0];
    expect(url).toBe('https://api.example/chapters/7');
    expect(init.method).toBe('DELETE');
  });

  it('выбрасывает AdminApiError при ответе 500', async () => {
    respond(500, {});
    const error = await api.getCategories().catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(AdminApiError);
    expect((error as AdminApiError).status).toBe(500);
    expect((error as AdminApiError).notImplemented).toBe(false);
  });

  it('помечает notImplemented при 501', async () => {
    respond(501, {});
    const error = await api.createCategory(CATEGORY).catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(AdminApiError);
    expect((error as AdminApiError).status).toBe(501);
    expect((error as AdminApiError).notImplemented).toBe(true);
  });

  it('выбрасывает AdminApiError при сетевой ошибке', async () => {
    mockFetch.mockRejectedValue(new TypeError('offline'));
    const error = await api.getCategories().catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(AdminApiError);
    expect((error as AdminApiError).status).toBeNull();
  });
});
