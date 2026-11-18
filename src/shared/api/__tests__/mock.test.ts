import { getContentApi } from '..';
import { mockApi } from '../mock';

describe('mock api', () => {
  it('отдаёт шесть основ имана в порядке 1–6 со статьями', async () => {
    const pillars = await mockApi.getSections('iman', 'ru');
    expect(pillars.map((p) => p.id)).toEqual(['allah', 'angels', 'books', 'messengers', 'judgment', 'qadr']);
    expect(pillars.map((p) => p.order)).toEqual([1, 2, 3, 4, 5, 6]);
    for (const pillar of pillars) {
      const article = await mockApi.getArticle(pillar.id, 'ru');
      expect(article?.body.length).toBeGreaterThan(0);
      expect(pillar.status).toBe('published');
    }
  });

  it('отдаёт пять столпов ислама и четыре темы ихсана', async () => {
    expect(await mockApi.getSections('islam', 'ru')).toHaveLength(5);
    const topics = await mockApi.getSections('ihsan', 'ru');
    expect(topics).toHaveLength(4);
    expect(topics.find((t) => t.id === 'tasawwuf')?.status).toBe('in_development');
  });

  it('отдаёт три раздела верхнего уровня', async () => {
    const root = await mockApi.getSections(null, 'ru');
    expect(root.map((s) => s.id)).toEqual(['iman', 'islam', 'ihsan']);
  });

  it('getContentApi без EXPO_PUBLIC_API_URL возвращает заглушку без сети', async () => {
    delete process.env.EXPO_PUBLIC_API_URL;
    const fetchSpy = jest.fn();
    global.fetch = fetchSpy as unknown as typeof fetch;
    const api = getContentApi();
    expect(api).toBe(mockApi);
    await api.getSections('iman', 'ru');
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
