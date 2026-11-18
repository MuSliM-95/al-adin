import { getYouTubeId } from '../youtube';

describe('getYouTubeId', () => {
  const id = 'HsPK3KfHyKM';

  it.each([
    `https://www.youtube.com/watch?v=${id}`,
    `https://youtu.be/${id}?si=abc`,
    `https://www.youtube.com/embed/${id}`,
    `https://www.youtube.com/shorts/${id}`,
  ])('возвращает id для %s', (url) => {
    expect(getYouTubeId(url)).toBe(id);
  });

  it('возвращает null для чужого домена', () => {
    expect(getYouTubeId('https://example.com/watch?v=HsPK3KfHyKM')).toBeNull();
  });
});
