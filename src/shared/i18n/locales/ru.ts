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

  // Панель администратора
  'admin.title': 'Панель администратора',
  'admin.loginTitle': 'Вход в панель',
  'admin.loginSubtitle': 'Панель доступна только администратору.',
  'admin.login': 'Логин',
  'admin.password': 'Пароль',
  'admin.signIn': 'Войти',
  'admin.signOut': 'Выйти',
  'admin.back': 'Назад',
  'admin.loginFailed': 'Не удалось войти. Проверьте логин и пароль.',
  'admin.loginEmpty': 'Введите логин и пароль',
  'admin.accessDenied': 'Доступа нет: панель доступна только администратору.',
  'admin.demoMode': 'Демо-режим: сервер не подключён',
  'admin.webOnly': 'Панель доступна только в браузере',
  'admin.categoriesTitle': 'Категории',
  'admin.categoriesEmpty': 'Категорий пока нет',
  'admin.addCategory': 'Добавить категорию',
  'admin.newCategoryTitle': 'Новая категория',
  'admin.editCategoryTitle': 'Редактирование категории',
  'admin.chaptersTitle': 'Главы',
  'admin.chaptersEmpty': 'Глав пока нет',
  'admin.addChapter': 'Добавить главу',
  'admin.newChapterTitle': 'Новая глава',
  'admin.chaptersCount': 'Глав: {count}',
  'admin.categoryNotFound': 'Категория не найдена',
  'admin.save': 'Сохранить',
  'admin.add': 'Добавить',
  'admin.edit': 'Изменить',
  'admin.delete': 'Удалить',
  'admin.cancel': 'Отмена',
  'admin.saveFailed': 'Не удалось сохранить',
  'admin.deleteFailed': 'Не удалось удалить',
  'admin.notImplemented': 'Сохранение недоступно: эндпоинт ещё не реализован',
  'admin.confirmDeleteCategory': 'Удалить категорию «{title}»?',
  'admin.confirmDeleteChapter': 'Удалить главу «{name}»?',

  // Панель администратора: поля формы
  'admin.field.name': 'Имя',
  'admin.field.title': 'Заголовок',
  'admin.field.subtitle': 'Подзаголовок',
  'admin.field.description': 'Описание',
  'admin.field.imageUrl': 'Ссылка на картинку',
  'admin.field.position': 'Позиция',
  'admin.field.text': 'Текст',

  // Панель администратора: ошибки полей
  'admin.error.required': 'Заполните поле',
  'admin.error.name': 'Только латиница, цифры и дефис',
  'admin.error.imageUrl': 'Ссылка должна начинаться с http:// или https://',
  'admin.error.position': 'Целое число не меньше нуля',
} as const;

export type MessageKey = keyof typeof ru;
export type Messages = Record<MessageKey, string>;
