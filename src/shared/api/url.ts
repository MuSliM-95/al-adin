// Сборка адреса запроса. Общая для клиента контента и клиента панели администратора.
export type Query = Record<string, string | undefined>;

export function buildUrl(baseUrl: string, path: string, query: Query): string {
  const params = Object.entries(query)
    .filter((entry): entry is [string, string] => entry[1] !== undefined)
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join('&');
  const base = baseUrl.replace(/\/+$/, '');
  return params ? `${base}${path}?${params}` : `${base}${path}`;
}
