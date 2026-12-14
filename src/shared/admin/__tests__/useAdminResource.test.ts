import { applyResourceUpdate } from '../useAdminResource';

type Row = { id: string };

describe('applyResourceUpdate', () => {
  it('последовательно применяет поправки и не возвращает удалённую строку', () => {
    const key = '0:categories';
    const initial = {
      key,
      data: [{ id: '1' }, { id: '2' }, { id: '3' }] as Row[],
      error: null,
    };

    // Два удаления подряд: каждая поправка считается от текущего состояния,
    // а не от списка, захваченного обработчиком до ответа сервера.
    const first = applyResourceUpdate(initial, key, (current) =>
      current.filter((item) => item.id !== '1')
    );
    const second = applyResourceUpdate(first, key, (current) =>
      current.filter((item) => item.id !== '2')
    );

    expect(second?.data?.map((item) => item.id)).toEqual(['3']);
  });

  it('не меняет состояние, если данные ещё не загружены', () => {
    expect(applyResourceUpdate<Row[]>(null, '0:x', (current) => current)).toBeNull();
  });

  it('не трогает данные другой загрузки', () => {
    const stale = { key: '0:old', data: [{ id: '1' }] as Row[], error: null };
    expect(applyResourceUpdate(stale, '0:new', (current) => current.concat({ id: '2' }))).toBe(
      stale
    );
  });
});
