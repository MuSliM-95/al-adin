import { DEFAULT_LOCALE, getLocale, t, translate } from '..';

describe('i18n', () => {
  it('возвращает русскую строку по умолчанию', () => {
    expect(getLocale()).toBe(DEFAULT_LOCALE);
    expect(t('common.comingSoon')).toBe('Раздел скоро появится');
  });

  it('подставляет параметры', () => {
    expect(t('pillar.eyebrow', { number: 3 })).toBe('ОСНОВА ИМАНА № 3');
    expect(t('pillar.progressCount', { number: 2, total: 6 })).toBe('2 / 6');
  });

  it('берёт значение из ru, если ключа нет в другом языке', () => {
    expect(translate({}, 'common.retry')).toBe('Повторить');
    expect(translate({ 'common.retry': 'Retry' }, 'common.retry')).toBe('Retry');
  });
});
