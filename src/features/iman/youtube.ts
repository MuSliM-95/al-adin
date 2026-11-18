// Достаём 11-символьный ID видео из ссылок youtube.com и youtu.be.
// Любой другой адрес возвращает null: плеер не откроет произвольный сайт.
export function getYouTubeId(url: string): string | null {
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  return match ? match[1] : null;
}
