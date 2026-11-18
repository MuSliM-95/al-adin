// Эталонный словарь. Его ключи задают тип Messages: словарь нового языка
// должен иметь те же ключи (недостающие берутся отсюда).
export const ru = {
  // Общие
  'common.loading': 'Загрузка…',
  'common.error': 'Не удалось загрузить данные',
  'common.retry': 'Повторить',
  'common.comingSoon': 'Раздел скоро появится',

  // Главная
  'home.appTitle': 'Ильм Ад-Дин',
  'home.shahada': 'لَا إِلَٰهَ إِلَّا اللَّهُ\nمُحَمَّدٌ رَسُولُ اللَّهِ',
  'home.introTitle': 'Что такое ислам?',
  'home.introSubtitle': 'Знакомство с основами ислама',
  'home.askTitle': 'Задать вопрос',
  'home.askSubtitle': 'Получить ответ от специалиста',

  // Что такое ислам?
  'intro.title': 'Что такое ислам?',
  'intro.description':
    'Ислам — это религия, которая призывает к поклонению Единому Аллаху, следованию Его посланнику Мухаммаду ﷺ и стремлению к благому в этом мире и в Вечной жизни. Ислам охватывает веру, поклонение, нравственность и образ жизни.',
  'intro.sectionsHeading': 'Основные разделы ислама:',

  // Иман
  'iman.title': 'Иман',
  'iman.headerSubtitle': 'Вера в сердце, в словах\nи в делах.',
  'iman.sectionTitle': 'Основные аспекты имана',
  'iman.videoTitle': 'Видео-уроки',
  'iman.videoSubtitle': 'Краткие объяснения по каждой теме',

  // Основа имана
  'pillar.navTitle': 'Основы имана',
  'pillar.eyebrow': 'ОСНОВА ИМАНА № {number}',
  'pillar.progressLabel': 'Изучение основ имана',
  'pillar.progressCount': '{number} / {total}',
  'pillar.video': 'Видео-урок',
  'pillar.videoHide': 'Скрыть видео',
  'pillar.videoSoon': 'Видео скоро появится',
  'pillar.prev': '← Предыдущая',
  'pillar.next': 'Следующая →',
  'pillar.prevA11y': 'Предыдущая основа',
  'pillar.nextA11y': 'Следующая основа',
  'pillar.notFound': 'Такой основы нет',
  'pillar.notFoundTitle': 'Не найдено',
  'video.fallback': 'Видео не открывается здесь. Открыть в YouTube',

  // Ислам
  'islam.title': 'Ислам',
  'islam.headerSubtitle': 'Пять столпов ислама.',
  'islam.sectionTitle': 'Пять столпов ислама',

  // Ихсан
  'ihsan.title': 'Ихсан',
  'ihsan.headerSubtitle': 'Искреннее поклонение\nАллаху.',
  'ihsan.sectionTitle': 'Темы',
  'ihsan.videoTitle': 'Видео-уроки',
  'ihsan.videoSubtitle': 'Краткие и подробные уроки по теме',
} as const;

export type MessageKey = keyof typeof ru;
export type Messages = Record<MessageKey, string>;
