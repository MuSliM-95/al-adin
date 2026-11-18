import { ApiError } from '../client';
import { createHttpApi } from '../http';

const mockFetch = jest.fn();

beforeEach(() => {
  mockFetch.mockReset();
  global.fetch = mockFetch as unknown as typeof fetch;
});

function respond(status: number, body: unknown) {
  mockFetch.mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  });
}

describe('http api', () => {
  const api = createHttpApi('https://api.example');

  it('запрашивает дочерние разделы с parent и lang', async () => {
    respond(200, [{ id: 'allah' }]);
    const result = await api.getSections('iman', 'ru');
    expect(mockFetch).toHaveBeenCalledWith('https://api.example/sections?parent=iman&lang=ru', undefined);
    expect(result).toEqual([{ id: 'allah' }]);
  });

  it('для верхнего уровня не передаёт parent', async () => {
    respond(200, []);
    await api.getSections(null, 'ru');
    expect(mockFetch.mock.calls[0][0]).toBe('https://api.example/sections?lang=ru');
  });

  it('строит адреса остальных методов', async () => {
    respond(200, {});
    await api.getSection('iman', 'ru');
    await api.getArticle('qadr', 'ru');
    respond(200, []);
    await api.getVideos('qadr', 'ru');
    await api.getFaq('ru');
    expect(mockFetch.mock.calls.map((c) => c[0])).toEqual([
      'https://api.example/sections/iman?lang=ru',
      'https://api.example/articles/qadr?lang=ru',
      'https://api.example/videos?section=qadr&lang=ru',
      'https://api.example/faq?lang=ru',
    ]);
  });

  it('отправляет вопрос через POST /questions', async () => {
    respond(201, { id: '1' });
    await api.submitQuestion({ text: 'Как?' }, 'ru');
    const [url, init] = mockFetch.mock.calls[0];
    expect(url).toBe('https://api.example/questions?lang=ru');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body)).toEqual({ text: 'Как?' });
  });

  it('выбрасывает ApiError при ответе 500', async () => {
    respond(500, {});
    await expect(api.getSections('iman', 'ru')).rejects.toBeInstanceOf(ApiError);
  });

  it('выбрасывает ApiError при сетевой ошибке', async () => {
    mockFetch.mockRejectedValue(new TypeError('offline'));
    await expect(api.getFaq('ru')).rejects.toBeInstanceOf(ApiError);
  });

  it('возвращает null для 404 у одиночных сущностей', async () => {
    respond(404, {});
    await expect(api.getSection('nope', 'ru')).resolves.toBeNull();
  });
});
