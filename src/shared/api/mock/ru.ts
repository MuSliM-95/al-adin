import type { Article, Section, Video } from '../types';

// Заглушка вместо сервера: те же данные, что показывали экраны до подключения API.
export type MockData = {
  sections: Section[];
  articles: Article[];
  videos: Video[];
};

type SectionInit = Pick<Section, 'id' | 'order' | 'title'> &
  Partial<Omit<Section, 'id' | 'order' | 'title'>>;

function section(parentId: string | null, init: SectionInit): Section {
  return {
    parentId,
    subtitle: null,
    description: null,
    icon: null,
    status: 'published',
    ...init,
  };
}

const DEVELOPMENT = 'in_development' as const;

const sections: Section[] = [
  // Верхний уровень
  section(null, {
    id: 'iman',
    order: 1,
    title: 'Иман',
    subtitle: 'Основы веры',
    description:
      'Иман — это вера в Аллаха, Его ангелов, Писания, посланников, Судный день и предопределение. Это основа всей жизни мусульманина.',
    icon: 'mosque',
  }),
  section(null, {
    id: 'islam',
    order: 2,
    title: 'Ислам',
    subtitle: 'Поклонение и обязанности',
    description:
      'Ислам основан на пяти столпах, которые являются основой религии и пути мусульманина.',
    icon: 'cube',
  }),
  section(null, {
    id: 'ihsan',
    order: 3,
    title: 'Ихсан',
    subtitle: 'Искренность и духовность',
    description:
      'Ихсан — это поклоняться Аллаху так, как будто ты видишь Его. Это наивысшая степень веры, когда все дела совершаются искренне и с любовью к Нему.',
    icon: 'heart',
  }),

  // Основы имана
  section('iman', { id: 'allah', order: 1, title: 'Вера в Аллаха' }),
  section('iman', { id: 'angels', order: 2, title: 'Вера в ангелов' }),
  section('iman', { id: 'books', order: 3, title: 'Вера в Писания' }),
  section('iman', { id: 'messengers', order: 4, title: 'Вера в посланников' }),
  section('iman', { id: 'judgment', order: 5, title: 'Вера в Судный день' }),
  section('iman', { id: 'qadr', order: 6, title: 'Вера в предопределение' }),

  // Пять столпов ислама
  section('islam', {
    id: 'shahada',
    order: 1,
    title: 'Шахада',
    subtitle: 'Свидетельство веры',
    status: DEVELOPMENT,
  }),
  section('islam', {
    id: 'namaz',
    order: 2,
    title: 'Намаз',
    subtitle: 'Молитва',
    status: DEVELOPMENT,
  }),
  section('islam', {
    id: 'zakat',
    order: 3,
    title: 'Закят',
    subtitle: 'Обязательная милостыня',
    status: DEVELOPMENT,
  }),
  section('islam', {
    id: 'fasting',
    order: 4,
    title: 'Пост в Рамадан',
    subtitle: 'Пост',
    status: DEVELOPMENT,
  }),
  section('islam', {
    id: 'hajj',
    order: 5,
    title: 'Хадж',
    subtitle: 'Паломничество',
    status: DEVELOPMENT,
  }),

  // Темы ихсана
  section('ihsan', {
    id: 'meaning',
    order: 1,
    title: 'Понятие ихсана',
    icon: 'heart',
    status: DEVELOPMENT,
  }),
  section('ihsan', {
    id: 'practice',
    order: 2,
    title: 'Практика ихсана\nв повседневной жизни',
    icon: 'sprout',
    status: DEVELOPMENT,
  }),
  section('ihsan', {
    id: 'sincerity',
    order: 3,
    title: 'Сердце и искренность',
    icon: 'check-decagram',
    status: DEVELOPMENT,
  }),
  section('ihsan', {
    id: 'tasawwuf',
    order: 4,
    title: 'Тасаввуф (Суфизм)',
    icon: 'mosque',
    status: DEVELOPMENT,
  }),
];

// Тексты про каждую основу имана. Перед публикацией сверить с проверенным источником.
const IMAN_BODY: Record<string, string[]> = {
  allah: [
    'Вера в Аллаха означает признание, что Он — единственный Творец, Господь и Бог, достойный поклонения.',
    'Мусульманин верит в единство Аллаха, в Его имена и качества, которые описаны в Коране и Сунне, без искажения и без уподобления Его творениям.',
  ],

  angels: [
    'Ангелы созданы Аллахом из света. Они покорны Ему и не совершают греха.',
    'Джибриль передаёт откровение пророкам, Микаил отвечает за дождь и пропитание, Исрафил будет трубить в Судный день, Азраил забирает души. Два ангела записывают деяния каждого человека.',
  ],

  books: [
    'Аллах ниспослал Писания пророкам: Таврат (Тору) Мусе, Забур Дауду, Инджиль Исе и Коран пророку Мухаммаду.',
    'Коран — последнее Писание. Он сохранён в том виде, в каком был ниспослан, и остаётся руководством для всех людей.',
  ],

  messengers: [
    'Аллах посылал посланников к каждому народу, чтобы призывать людей к поклонению одному Аллаху.',
    'Все посланники были людьми, которых Аллах избрал и поддержал знамениями. Последним из них был Мухаммад, после которого пророков больше не будет. Мусульманин верит во всех посланников и не делает различий между ними.',
  ],

  judgment: [
    'Вера в Судный день включает воскрешение после смерти, Суд, отчёт за все деяния, Весы, Мост над Адом и вечное пребывание в Раю или Аду.',
    'Эта вера побуждает человека относиться к жизни ответственно, потому что каждое дело будет вынесено на суд Аллаха.',
  ],

  qadr: [
    'Предопределение (кадар) означает, что Аллах знает всё прошлое и будущее, записал это до сотворения мира и всё происходит по Его воле.',
    'При этом человек обладает выбором и несёт ответственность за свои поступки. Вера в кадар включает четыре ступени: знание Аллаха, запись, Его воля и творение.',
  ],
};

const IMAN_SECTIONS = sections.filter((item) => item.parentId === 'iman');

// Ссылка на видео, которую раньше страница основы брала по умолчанию.
const DEFAULT_VIDEO_URL = 'https://youtu.be/HsPK3KfHyKM?si=p4b8BSgHez8gRcNI';

// id статьи совпадает с id её основы.
const articles: Article[] = IMAN_SECTIONS.map((item) => ({
  id: item.id,
  sectionId: item.id,
  title: item.title,
  body: IMAN_BODY[item.id] ?? [],
  videoIds: [`video-${item.id}`],
}));

const videos: Video[] = IMAN_SECTIONS.map((item, index) => ({
  id: `video-${item.id}`,
  sectionId: item.id,
  title: item.title,
  url: DEFAULT_VIDEO_URL,
  order: index + 1,
}));

export const mockRu: MockData = { sections, articles, videos };
