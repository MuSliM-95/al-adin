// Сущности контракта REST API (ТЗ 6.2).
export type ContentStatus = 'draft' | 'published' | 'in_development';

export type Section = {
  id: string;
  parentId: string | null;
  order: number;
  title: string;
  subtitle: string | null;
  description: string | null;
  // Имя значка MaterialCommunityIcons; у пунктов без значка null.
  icon: string | null;
  status: ContentStatus;
};

export type Article = {
  id: string;
  sectionId: string;
  title: string;
  body: string[];
  videoIds: string[];
};

export type Video = {
  id: string;
  sectionId: string;
  title: string;
  // Ссылка на YouTube.
  url: string;
  order: number;
};

export type Question = {
  id: string;
  text: string;
  email: string | null;
  status: 'pending' | 'answered';
  answer: string | null;
};

export type QuestionInput = {
  text: string;
  email?: string;
};

export type Faq = {
  id: string;
  question: string;
  answer: string;
  order: number;
};
