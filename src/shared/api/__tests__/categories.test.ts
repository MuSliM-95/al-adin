import { createHttpApi } from '../http';
import { mockApi } from '../mock';
import { loadHomeSections, toHomeSections } from '../categories';

const mockFetch = jest.fn();

beforeEach(() => {
  mockFetch.mockReset();
  global.fetch = mockFetch as unknown as typeof fetch;
  delete process.env.EXPO_PUBLIC_API_URL;
});

function respond(status: number, body: unknown) {
  mockFetch.mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  });
}

describe('home categories', () => {
  it('без EXPO_PUBLIC_API_URL отдаёт три плитки из заглушки и не ходит в сеть', async () => {
    const sections = await loadHomeSections(mockApi, 'ru');
    expect(mockFetch).not.toHaveBeenCalled();
    expect(sections.map((item) => item.id)).toEqual(['iman', 'islam', 'ihsan']);
    expect(sections[0]).toEqual({
      id: 'iman',
      title: 'Иман',
      subtitle: 'Основы веры',
    });
  });

  it('строит плитки из ответа сервера по position', async () => {
    process.env.EXPO_PUBLIC_API_URL = 'https://api.example';
    respond(200, [
      { name: 'islam', title: 'Ислам', subtitle: 'Столпы', position: 1 },
      { name: 'iman', title: 'Иман', subtitle: 'Вера', position: 2 },
      { name: 'ihsan', title: 'Ихсан', subtitle: 'Искренность', position: 3 },
    ]);

    const sections = await loadHomeSections(mockApi, 'ru');
    expect(mockFetch.mock.calls[0][0]).toBe('https://api.example/categories');
    expect(sections.map((item) => item.id)).toEqual(['islam', 'iman', 'ihsan']);
    expect(sections[0].title).toBe('Ислам');
    expect(sections[0].subtitle).toBe('Столпы');
  });

  it('отбрасывает незнакомые категории и берёт плитки из заглушки, если не осталось ни одной', async () => {
    process.env.EXPO_PUBLIC_API_URL = 'https://api.example';
    respond(200, [{ name: 'sira', title: 'Сира', subtitle: 'Жизнь пророка', position: 1 }]);

    const sections = await loadHomeSections(mockApi, 'ru');
    expect(sections.map((item) => item.id)).toEqual(['iman', 'islam', 'ihsan']);
  });

  it('берёт из ответа только знакомые имена', () => {
    const sections = toHomeSections([
      { name: 'sira', title: 'Сира', subtitle: 'Жизнь пророка', position: 4 },
      { name: 'iman', title: 'Иман', subtitle: 'Вера', position: 2 },
    ]);
    expect(sections.map((item) => item.id)).toEqual(['iman']);
  });

  it('пустой ответ сервера даёт три плитки из заглушки', async () => {
    process.env.EXPO_PUBLIC_API_URL = 'https://api.example';
    respond(200, []);

    const sections = await loadHomeSections(mockApi, 'ru');
    expect(sections.map((item) => item.id)).toEqual(['iman', 'islam', 'ihsan']);
  });

  it('ошибка сервера даёт три плитки из заглушки', async () => {
    process.env.EXPO_PUBLIC_API_URL = 'https://api.example';
    respond(500, {});

    const sections = await loadHomeSections(mockApi, 'ru');
    expect(sections).toHaveLength(3);
    expect(sections.map((item) => item.title)).toEqual(['Иман', 'Ислам', 'Ихсан']);
  });

  it('запасные плитки берутся из заглушки, а не из /sections', async () => {
    process.env.EXPO_PUBLIC_API_URL = 'https://api.example';
    respond(500, {});

    // HTTP-клиент контента: если бы запасной набор шёл через api.getSections,
    // он сделал бы запрос на /sections и мог зависнуть или подменить подписи.
    const httpApi = createHttpApi('https://api.example');
    const sections = await loadHomeSections(httpApi, 'ru');

    expect(mockFetch.mock.calls.map((call) => call[0])).toEqual([
      'https://api.example/categories',
    ]);
    expect(sections.map((item) => item.title)).toEqual(['Иман', 'Ислам', 'Ихсан']);
    expect(sections.map((item) => item.subtitle)).toEqual([
      'Основы веры',
      'Поклонение и обязанности',
      'Искренность и духовность',
    ]);
  });

  it('зависшая сеть не оставляет главный экран без плиток', async () => {
    process.env.EXPO_PUBLIC_API_URL = 'https://api.example';
    mockFetch.mockRejectedValue(new TypeError('offline'));

    const httpApi = createHttpApi('https://api.example');
    const sections = await loadHomeSections(httpApi, 'ru');
    expect(sections).toHaveLength(3);
  });

  it('сетевая ошибка даёт три плитки из заглушки', async () => {
    process.env.EXPO_PUBLIC_API_URL = 'https://api.example';
    mockFetch.mockRejectedValue(new TypeError('offline'));

    const sections = await loadHomeSections(mockApi, 'ru');
    expect(sections).toHaveLength(3);
  });

  it('ответ не-массив считается пустым', async () => {
    process.env.EXPO_PUBLIC_API_URL = 'https://api.example';
    respond(200, { error: 'nope' });

    const sections = await loadHomeSections(mockApi, 'ru');
    expect(sections.map((item) => item.id)).toEqual(['iman', 'islam', 'ihsan']);
  });
});
